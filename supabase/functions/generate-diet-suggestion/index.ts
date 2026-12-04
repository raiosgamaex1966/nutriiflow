import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { patient, goals, restrictions } = await req.json();
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "OPENAI_API_KEY não configurada" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Você é um assistente clínico brasileiro para nutricionistas (RCS Prime NutriFlow). Use alimentos das tabelas TACO/TBCA, apresente 6 refeições e inclua equivalências de substituição.",
          },
          {
            role: "user",
            content: `Paciente: ${patient?.name || "Paciente"} | Peso: ${patient?.currentWeight || "-"}kg | Meta: ${patient?.targetWeight || "-"}kg | Objetivo: ${goals || "Saúde"} | Restrições: ${restrictions || "Nenhuma"}.`,
          },
        ],
      }),
    });

    const data = await res.json();
    return new Response(
      JSON.stringify({ suggestion: data.choices?.[0]?.message?.content || "" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Erro" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
