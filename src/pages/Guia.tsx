import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  ArrowLeft,
  Bot,
  CreditCard,
  Leaf,
  Printer,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from "lucide-react";

export default function Guia() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Guia Fácil — RCS Prime NutriFlow</h1>
              <p className="text-xs text-muted-foreground">
                Manual completo para entender e apresentar o sistema para cada cliente
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
              <Printer className="h-4 w-4" />
              Imprimir / Salvar PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </div>
        </div>

        {/* 1. 3 Perfis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserCheck className="h-5 w-5 text-primary" />
              1. Como o sistema é dividido (3 Perfis)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-3">
            <p>
              <strong>• Nutricionista / Clínica:</strong> cadastra pacientes, preenche anamnese e medidas, monta o plano
              alimentar com a Tabela TACO/TBCA, gera lista de compras automática, agenda consultas, acompanha o{" "}
              <strong>Controle Glicêmico</strong> e gerencia o WhatsApp IA.
            </p>
            <p>
              <strong>• Portal do Paciente:</strong> o paciente entra sem complicação usando um código mágico (ex.:{" "}
              <code>CAMILA-2026</code>). Lá ele vê a dieta com opções de troca, marca a lista de compras no mercado,
              registra água (<code>+200/300/500 ml</code>), atualiza peso, lança medições de glicemia (se ativo) e exporta PDF.
            </p>
            <p>
              <strong>• Super Admin (Dono do SaaS):</strong> gerencia todas as clínicas e profissionais cadastrados, define
              quanto cobrar de cada plano ou cliente, acompanha o consumo de IA, calcula excedentes e suspende/ativa contas.
            </p>
          </CardContent>
        </Card>

        {/* 2. Controle Glicêmico */}
        <Card className="border-emerald-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-emerald-500" />
              2. Controle Glicêmico (Módulo ControlGlic integrado)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2.5">
            <p>
              Ideal para pacientes com <strong>Diabetes (Tipo 1, Tipo 2, Gestacional), Pré-diabetes ou Resistência à Insulina</strong>.
              Ele só aparece para os pacientes que você ativar — os demais continuam com a tela limpa!
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-foreground">
              <div className="p-3 rounded-lg border bg-muted/30">
                <p className="font-semibold text-xs mb-1">Onde ativar?</p>
                <p className="text-xs text-muted-foreground">
                  Na hora do cadastro (<strong>Pacientes → Novo Paciente</strong>) marcando a caixa{" "}
                  <em>Acompanhamento Glicêmico</em>, ou depois dentro de <strong>Anamnese &amp; Medidas</strong>.
                </p>
              </div>
              <div className="p-3 rounded-lg border bg-muted/30">
                <p className="font-semibold text-xs mb-1">O que libera?</p>
                <p className="text-xs text-muted-foreground">
                  Aba <strong>Glicemia</strong> no painel da Nutricionista e card de registro rápido (em{" "}
                  <code>mg/dL</code> com conversão para <code>mmol/L</code> e alerta <em>Na meta / Baixa / Elevada</em>) no
                  Portal do Paciente.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. WhatsApp IA + Anti-Ban */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              3. WhatsApp Inteligente &amp; Proteção Anti-Ban (7 Camadas)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex flex-wrap gap-2">
              {["1. Recepção & Filtro", "2. Identificação +55", "3. Foto / Áudio / Texto", "4. Agente OpenAI", "5. Registro & Resposta"].map(
                (n) => (
                  <Badge key={n} variant="secondary">
                    {n}
                  </Badge>
                )
              )}
            </div>
            <p>
              Quando o paciente manda foto do prato, áudio ou mensagem de texto no WhatsApp, o sistema identifica o número (
              <code>55 + DDD + número</code>), ignora grupos automaticamente, calcula as calorias/macros aproximados e envia
              para a nutricionista validar com 1 clique.
            </p>
            <div className="grid sm:grid-cols-2 gap-2 text-xs text-foreground">
              {[
                "1. Chave geral de proteção Anti-Ban",
                "2. Pausa aleatória entre mensagens (2–120s)",
                "3. Envio em lotes com intervalo programado",
                "4. Limites rígidos por hora e a cada 24h",
                "5. Horário de descanso automático (noite)",
                "6. Bloqueio de mensagens duplicadas",
                "7. Simulação de 'digitando...' + variações de texto",
              ].map((item) => (
                <div key={item} className="p-2 rounded-lg border bg-muted/30">
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 4. Requisições IA & Planos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bot className="h-5 w-5 text-primary" />
              4. O que são &quot;Requisições IA / mês&quot; e Planos
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2.5">
            <p>
              <strong>1 Requisição de IA = 1 vez que a Inteligência Artificial trabalha no mês</strong> (analisar foto de prato,
              transcrever áudio de refeição, interpretar medição de glicemia no WhatsApp ou sugerir cardápio). Registrar água
              ou olhar a dieta no portal <strong>não gasta requisição</strong>.
            </p>
            <div className="grid sm:grid-cols-3 gap-2.5 text-xs text-foreground">
              <div className="p-3 rounded-lg border bg-muted/30">
                <p className="font-bold">Iniciante</p>
                <p className="text-muted-foreground">Até 15 pacientes · 100 reqs/mês (~3/dia)</p>
              </div>
              <div className="p-3 rounded-lg border bg-muted/30 border-primary/40">
                <p className="font-bold text-primary">Profissional</p>
                <p className="text-muted-foreground">Até 50 pacientes · 300 reqs/mês (~10/dia) + WhatsApp</p>
              </div>
              <div className="p-3 rounded-lg border bg-muted/30">
                <p className="font-bold">Premium</p>
                <p className="text-muted-foreground">Ilimitados · 2.000 reqs/mês (~66/dia) + Multi-WhatsApp</p>
              </div>
            </div>
            <p className="text-xs flex items-center gap-1.5 pt-1">
              <CreditCard className="h-4 w-4 text-primary" />
              Valores comerciais sob consulta com o <strong>Agente de Vendas: (22) 99219-6411</strong>. No Painel Super
              Admin você define os preços de cada clínica e acompanha o cálculo automático de excedentes.
            </p>
          </CardContent>
        </Card>

        {/* 5. Produção Supabase */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Smartphone className="h-5 w-5 text-primary" />
              5. Modo Demonstração vs. Produção (Supabase)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>
              Atualmente o aplicativo roda em <strong>Modo Demonstração</strong> (dados salvos no navegador para você
              apresentar ao cliente sem precisar configurar servidor).
            </p>
            <p>
              Toda a estrutura de produção já está pronta no código (<code>supabase/migrations/</code> e{" "}
              <code>supabase/functions/</code>). Para ir para produção com dados reais na nuvem, basta conectar as chaves
              do seu projeto Supabase (<code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>) na Vercel.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
