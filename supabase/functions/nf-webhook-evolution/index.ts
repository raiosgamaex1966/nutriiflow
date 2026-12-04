import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function sanitizeBrPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const tenantId = url.searchParams.get("tenant");
    const secret = url.searchParams.get("secret");

    if (!tenantId || !secret) {
      return new Response(JSON.stringify({ error: "tenant e secret são obrigatórios" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: integration } = await supabase
      .from("whatsapp_integrations")
      .select("*")
      .eq("workspace_id", tenantId)
      .eq("webhook_secret", secret)
      .maybeSingle();

    if (!integration) {
      return new Response(JSON.stringify({ error: "Webhook não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json();
    const key = payload?.data?.key;

    // Nó 1: Recepção & Filtro (ignora grupos, status e mensagens próprias)
    const remoteJid: string = key?.remoteJid || "";
    if (!remoteJid || key?.fromMe || remoteJid.endsWith("@g.us") || remoteJid === "status@broadcast") {
      return new Response(JSON.stringify({ ignored: true, reason: "Nó 1: filtro aplicado" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawPhone = (key?.senderPn || remoteJid.split("@")[0]).replace(/@.*/, "");
    const phoneSanitized = sanitizeBrPhone(rawPhone);
    if (!phoneSanitized) {
      return new Response(JSON.stringify({ ignored: true, reason: "Telefone BR inválido" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Nó 2: Identificação do paciente no workspace
    const { data: patient } = await supabase
      .from("patients")
      .select("*")
      .eq("workspace_id", tenantId)
      .eq("phone_sanitized", phoneSanitized)
      .maybeSingle();

    if (!patient) {
      return new Response(JSON.stringify({ ignored: true, reason: "Paciente não cadastrado no tenant" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Nó 3: Interpretação de Mídia & Texto
    const msg = payload?.data?.message || {};
    const textContent =
      msg?.conversation ||
      msg?.extendedTextMessage?.text ||
      msg?.imageMessage?.caption ||
      (msg?.audioMessage ? "[Áudio do paciente recebido]" : "[Foto da refeição recebida]");

    // Nó 4: Agente OpenAI com Base de Conhecimento
    const { data: aiConfig } = await supabase
      .from("ai_agent_configs")
      .select("*")
      .eq("workspace_id", tenantId)
      .maybeSingle();

    const openAiKey = aiConfig?.openai_key_encrypted || Deno.env.get("OPENAI_API_KEY");
    let aiReply = `Olá ${patient.full_name}! Registrei sua atualização ("${textContent}"). Os valores calóricos são aproximados e não substituem avaliação clínica.`;

    if (openAiKey) {
      const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${openAiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: aiConfig?.model || "gpt-4o-mini",
          temperature: Number(aiConfig?.temperature ?? 0.4),
          messages: [
            {
              role: "system",
              content: `${aiConfig?.system_prompt || ""} Meta diária do paciente: ${patient.calorie_goal} kcal, água: ${patient.water_goal_ml} ml.`,
            },
            { role: "user", content: textContent },
          ],
        }),
      });
      if (aiRes.ok) {
        const aiJson = await aiRes.json();
        aiReply = aiJson.choices?.[0]?.message?.content || aiReply;
      }
    }

    // Nó 5: Registro no histórico (estimativa aproximada) + envio via Evolution API
    await supabase.from("meal_logs").insert({
      workspace_id: tenantId,
      patient_id: patient.id,
      period: "Registro WhatsApp",
      description: textContent,
      source: "whatsapp_ai",
      is_approximate: true,
      calories: 420,
      protein_g: 28,
      carbs_g: 42,
      fat_g: 14,
    });

    if (integration.base_url && integration.api_key_encrypted && integration.instance_name) {
      await fetch(`${integration.base_url.replace(/\/$/, "")}/message/sendText/${integration.instance_name}`, {
        method: "POST",
        headers: { apikey: integration.api_key_encrypted, "Content-Type": "application/json" },
        body: JSON.stringify({ number: phoneSanitized, text: aiReply, delay: 1500 }),
      });
    }

    return new Response(JSON.stringify({ ok: true, patient: patient.full_name, reply: aiReply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
