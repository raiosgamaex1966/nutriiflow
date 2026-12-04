import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Bot, Leaf, ShieldCheck, Smartphone, UserCheck } from "lucide-react";

export default function Guia() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Guia Oficial — RCS Prime NutriFlow</h1>
              <p className="text-xs text-muted-foreground">Manual de operação multi-perfil, Anti-Ban e Fluxo IA</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserCheck className="h-5 w-5 text-primary" />
              1. Arquitetura de 3 Perfis (SaaS + Clínica + Paciente)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>
              <strong>Nutricionista:</strong> controla pacientes, anamnese, avaliação física, planos semanais com TACO/TBCA,
              lista de compras automática, agenda de consultas, Central WhatsApp e Fluxo IA.
            </p>
            <p>
              <strong>Portal do Paciente:</strong> acesso por login ou código mágico (<code>CAMILA-2026</code>), permitindo ver
              a dieta com substituições, checklist de compras no mercado, registrar hidratação (+200/300/500 ml), evolução de peso/IMC e exportar PDF.
            </p>
            <p>
              <strong>Super Admin:</strong> administra todos os workspaces/clínicas, planos (Iniciante, Profissional, Premium),
              MRR, limites de IA, saúde dos webhooks e suspensão/reativação de contas.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              2. Proteção Anti-Ban de 7 Camadas (WhatsApp)
            </CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-3 text-sm">
            {[
              "1. Chave geral de proteção Anti-Ban ativa",
              "2. Delay aleatório configurável (2–120s)",
              "3. Envio em lotes (3–50) com pausa programada",
              "4. Limites rígidos por hora e a cada 24h",
              "5. Horário de descanso automático (BRT)",
              "6. Janela anti-duplicidade (bloqueia reenvio precoce)",
              "7. Simulação de digitando... + variações Spintax + sanitização +55 DDD",
            ].map((item) => (
              <div key={item} className="p-2.5 rounded-lg border bg-muted/30">
                {item}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bot className="h-5 w-5 text-primary" />
              3. Fluxo WhatsApp IA (5 Nós) & Simulador ao Vivo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div className="flex flex-wrap gap-2 pb-2">
              {["1. Recepção & Filtro", "2. Identificação", "3. Mídia & Texto", "4. Agente OpenAI", "5. Registro & Envio"].map(
                (n) => (
                  <Badge key={n} variant="secondary">
                    {n}
                  </Badge>
                )
              )}
            </div>
            <p>
              O webhook ignora grupos (<code>@g.us</code>), status e mensagens próprias, sanitiza o telefone brasileiro para
              <code> 55 + DDD + número</code>, interpreta foto, áudio ou texto e grava a estimativa marcada como{" "}
              <strong>aproximada</strong> para revisão clínica da nutricionista.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Smartphone className="h-5 w-5 text-primary" />
              4. Conexão Supabase para Produção
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Configure o arquivo <code>.env</code> com base no <code>.env.example</code>, aplique as migrations da pasta{" "}
            <code>supabase/migrations/</code> no seu novo projeto Supabase e faça o deploy das Edge Functions em{" "}
            <code>supabase/functions/</code>.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
