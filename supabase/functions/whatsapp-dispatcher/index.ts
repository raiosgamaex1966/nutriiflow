import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function resolveSpintax(template: string): string {
  return template.replace(/\{([^{}]+)\}/g, (_, options) => {
    const parts = options.split("|");
    return parts[Math.floor(Math.random() * parts.length)];
  });
}

function sanitizeBrPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { workspaceId, patientId, phone, message } = await req.json();
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const sanitized = sanitizeBrPhone(phone || "");
    if (!sanitized) {
      return new Response(JSON.stringify({ blocked: true, reason: "Telefone BR sem DDD ou inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: antiBan } = await supabase
      .from("anti_ban_configs")
      .select("*")
      .eq("workspace_id", workspaceId)
      .maybeSingle();

    const { data: integration } = await supabase
      .from("whatsapp_integrations")
      .select("*")
      .eq("workspace_id", workspaceId)
      .maybeSingle();

    // Camada 5: Horário de descanso BRT (UTC-3)
    if (antiBan?.enabled && antiBan.quiet_hours_enabled) {
      const brtHour = (new Date().getUTCHours() + 21) % 24;
      const inQuiet =
        antiBan.quiet_start_hour > antiBan.quiet_end_hour
          ? brtHour >= antiBan.quiet_start_hour || brtHour < antiBan.quiet_end_hour
          : brtHour >= antiBan.quiet_start_hour && brtHour < antiBan.quiet_end_hour;

      if (inQuiet) {
        await supabase.from("whatsapp_queue_logs").insert({
          workspace_id: workspaceId,
          patient_id: patientId,
          phone_sanitized: sanitized,
          message_text: message,
          status: "blocked_antiban",
          reason: `Horário de descanso ativo (${antiBan.quiet_start_hour}h-${antiBan.quiet_end_hour}h BRT)`,
        });
        return new Response(JSON.stringify({ blocked: true, reason: "Horário de descanso" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Camada 6: Anti-duplicidade
    if (antiBan?.enabled && antiBan.anti_duplicity_hours > 0) {
      const since = new Date(Date.now() - antiBan.anti_duplicity_hours * 3600 * 1000).toISOString();
      const { count } = await supabase
        .from("whatsapp_queue_logs")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .eq("phone_sanitized", sanitized)
        .eq("status", "sent")
        .gte("sent_at", since);

      if ((count ?? 0) > 0) {
        await supabase.from("whatsapp_queue_logs").insert({
          workspace_id: workspaceId,
          patient_id: patientId,
          phone_sanitized: sanitized,
          message_text: message,
          status: "blocked_antiban",
          reason: `Contato já recebeu disparo nas últimas ${antiBan.anti_duplicity_hours}h`,
        });
        return new Response(JSON.stringify({ blocked: true, reason: "Anti-duplicidade" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const finalMessage = antiBan?.spintax_enabled ? resolveSpintax(message) : message;

    if (integration?.base_url && integration?.api_key_encrypted && integration?.instance_name) {
      await fetch(`${integration.base_url.replace(/\/$/, "")}/message/sendText/${integration.instance_name}`, {
        method: "POST",
        headers: { apikey: integration.api_key_encrypted, "Content-Type": "application/json" },
        body: JSON.stringify({
          number: sanitized,
          text: finalMessage,
          delay: antiBan?.simulate_typing ? 1800 : 0,
        }),
      });
    }

    await supabase.from("whatsapp_queue_logs").insert({
      workspace_id: workspaceId,
      patient_id: patientId,
      phone_sanitized: sanitized,
      message_text: finalMessage,
      status: "sent",
      attempts: 1,
      sent_at: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ ok: true, message: finalMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Erro" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
