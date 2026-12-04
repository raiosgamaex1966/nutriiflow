import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ success: false, error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user) return jsonResponse({ success: false, error: "Unauthorized" }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: profile } = await adminClient
      .from("profiles")
      .select("workspace_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const workspaceId = profile?.workspace_id;
    if (!workspaceId) return jsonResponse({ success: false, error: "Workspace não encontrado" }, 400);

    const evoUrl = (Deno.env.get("EVOLUTION_API_URL") || "").trim().replace(/\/+$/, "");
    const evoKey = (Deno.env.get("EVOLUTION_API_KEY") || "").trim();

    const body = req.method === "POST" ? await req.json() : {};
    const action = body._action || "list";

    if (action === "list") {
      const { data, error } = await adminClient
        .from("whatsapp_instances")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });
      if (error) return jsonResponse({ success: false, error: error.message }, 500);
      return jsonResponse({ success: true, data });
    }

    if (!evoUrl || !evoKey) {
      return jsonResponse(
        { success: false, error: "Servidor WhatsApp (EVOLUTION_API_URL/KEY) não configurado nos Secrets do Supabase." },
        500
      );
    }

    if (action === "create") {
      const instanceName = String(body.instance_name || "").trim();
      if (!instanceName) return jsonResponse({ success: false, error: "Nome obrigatório" }, 400);

      const evoInstanceId = `rcs_${workspaceId.slice(0, 8)}_${Date.now()}`;
      const evoRes = await fetch(`${evoUrl}/instance/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: evoKey },
        body: JSON.stringify({
          instanceName: evoInstanceId,
          integration: "WHATSAPP-BAILEYS",
          qrcode: true,
        }),
      });
      if (!evoRes.ok) {
        return jsonResponse({ success: false, error: await evoRes.text() }, 500);
      }
      const evoData = await evoRes.json();

      // Configura webhook automático do NutriFlow sem o nutricionista precisar colar URL
      const webhookUrl = `${supabaseUrl}/functions/v1/nf-webhook-evolution?tenant=${workspaceId}`;
      await fetch(`${evoUrl}/webhook/set/${evoInstanceId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: evoKey },
        body: JSON.stringify({
          webhook: {
            enabled: true,
            url: webhookUrl,
            events: ["MESSAGES_UPSERT", "CONNECTION_UPDATE", "QRCODE_UPDATED"],
            byEvents: false,
            base64: false,
          },
        }),
      }).catch(() => {});

      const { data, error } = await adminClient
        .from("whatsapp_instances")
        .insert({
          workspace_id: workspaceId,
          user_id: user.id,
          instance_name: instanceName,
          evolution_instance_id: evoInstanceId,
          status: "connecting",
          qr_code: evoData.qrcode?.base64 || null,
        })
        .select()
        .single();

      if (error) return jsonResponse({ success: false, error: error.message }, 500);
      return jsonResponse({ success: true, data });
    }

    if (action === "connect") {
      const { data: inst } = await adminClient
        .from("whatsapp_instances")
        .select("*")
        .eq("id", body.instance_id)
        .eq("workspace_id", workspaceId)
        .single();
      if (!inst) return jsonResponse({ success: false, error: "Instância não encontrada" }, 404);

      const qrRes = await fetch(`${evoUrl}/instance/connect/${inst.evolution_instance_id}`, {
        headers: { apikey: evoKey },
      });
      const qrData = await qrRes.json();
      const qrCode = qrData.base64 || qrData.qrcode?.base64 || null;

      await adminClient
        .from("whatsapp_instances")
        .update({ qr_code: qrCode, status: "connecting" })
        .eq("id", inst.id);

      return jsonResponse({ success: true, qr_code: qrCode });
    }

    if (action === "status") {
      const { data: inst } = await adminClient
        .from("whatsapp_instances")
        .select("*")
        .eq("id", body.instance_id)
        .eq("workspace_id", workspaceId)
        .single();
      if (!inst) return jsonResponse({ success: false, error: "Instância não encontrada" }, 404);

      const stRes = await fetch(`${evoUrl}/instance/connectionState/${inst.evolution_instance_id}`, {
        headers: { apikey: evoKey },
      });
      const stData = await stRes.json();
      const state = stData.instance?.state || stData.state;
      const status = state === "open" ? "connected" : state === "connecting" ? "connecting" : "disconnected";

      await adminClient.from("whatsapp_instances").update({ status }).eq("id", inst.id);
      return jsonResponse({ success: true, status });
    }

    if (action === "disconnect" || action === "delete") {
      const { data: inst } = await adminClient
        .from("whatsapp_instances")
        .select("*")
        .eq("id", body.instance_id)
        .eq("workspace_id", workspaceId)
        .single();
      if (!inst) return jsonResponse({ success: false, error: "Instância não encontrada" }, 404);

      await fetch(`${evoUrl}/instance/${action === "delete" ? "delete" : "logout"}/${inst.evolution_instance_id}`, {
        method: "DELETE",
        headers: { apikey: evoKey },
      }).catch(() => {});

      if (action === "delete") {
        await adminClient.from("whatsapp_instances").delete().eq("id", inst.id);
      } else {
        await adminClient.from("whatsapp_instances").update({ status: "disconnected", qr_code: null }).eq("id", inst.id);
      }
      return jsonResponse({ success: true });
    }

    return jsonResponse({ success: false, error: "Ação inválida" }, 400);
  } catch (err) {
    return jsonResponse({ success: false, error: err instanceof Error ? err.message : "Erro" }, 500);
  }
});
