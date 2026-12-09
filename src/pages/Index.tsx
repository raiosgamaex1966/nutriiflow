import { useNavigate } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  Leaf,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";

export default function Index() {
  const { enterDemoMode } = useAppState();
  const navigate = useNavigate();

  const startDemo = (role: "nutricionista" | "paciente" | "super_admin") => {
    enterDemoMode(role);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="container max-w-7xl flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">RCS Prime NutriFlow</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/guia")} className="gap-1.5">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Guia de Uso</span>
            </Button>
            <ModeToggle />
            <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>
              Entrar
            </Button>
            <Button size="sm" onClick={() => startDemo("nutricionista")}>
              Explorar Demo
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-emerald-500/5" />
        <div className="container max-w-6xl relative px-4 text-center space-y-6">
          <Badge variant="outline" className="px-4 py-1.5 border-primary/40 bg-primary/10 text-primary">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            SaaS Multi-Tenant · Portal do Paciente · WhatsApp IA Anti-Ban 7 Camadas
          </Badge>

          <h1 className="text-4xl lg:text-6xl font-bold tracking-tight max-w-4xl mx-auto leading-tight">
            Gestão nutricional completa para{" "}
            <span className="text-primary">clínicas, pacientes e SaaS</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Unifique o controle clínico do nutricionista, o Portal do Paciente com cardápio e substituições,
            WhatsApp IA com proteção Anti-Ban de 7 camadas e administração Super Admin.
          </p>

          {/* 3-Role Instant Demo Bar */}
          <Card className="max-w-3xl mx-auto border-primary/30 bg-card/80 backdrop-blur shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Teste agora em Modo Demonstração Unificado (sem login)</CardTitle>
              <CardDescription>
                As alterações feitas como Nutricionista aparecem em tempo real no Portal do Paciente e no Super Admin
              </CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-3 gap-3">
              <Button size="lg" className="gap-2 h-12" onClick={() => startDemo("nutricionista")}>
                <Stethoscope className="h-4 w-4" />
                Demo Nutricionista
              </Button>
              <Button size="lg" variant="secondary" className="gap-2 h-12" onClick={() => startDemo("paciente")}>
                <UserCheck className="h-4 w-4" />
                Portal do Paciente
              </Button>
              <Button size="lg" variant="outline" className="gap-2 h-12" onClick={() => startDemo("super_admin")}>
                <ShieldCheck className="h-4 w-4" />
                Demo Super Admin
              </Button>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="link" onClick={() => navigate("/auth")} className="gap-1">
              Acessar conta real ou código de paciente <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-16 bg-muted/30 border-y">
        <div className="container max-w-6xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Os 4 pilares do RCS Prime NutriFlow</h2>
            <p className="text-muted-foreground">Tudo integrado em uma única plataforma clínica e comercial</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: UserCheck,
                title: "Portal do Paciente",
                desc: "Acesso com código mágico, cardápio com substituições TACO, hidratação, checklist de compras, gráficos e PDF.",
              },
              {
                icon: MessageSquare,
                title: "Anti-Ban 7 Camadas",
                desc: "Delays aleatórios, lotes, limites hora/24h, descanso BRT, anti-duplicidade, spintax e digitação simulada.",
              },
              {
                icon: Bot,
                title: "Fluxo WhatsApp IA (5 Nós)",
                desc: "Recebe fotos, áudios e textos, identifica o paciente (+55 DDD), estima macros aproximados e responde.",
              },
              {
                icon: CalendarDays,
                title: "Clínica & Super Admin",
                desc: "Agenda, anamnese completa, consentimento LGPD e painel Super Admin para gerenciar assinantes e consumo IA.",
              },
            ].map((item) => (
              <Card key={item.title}>
                <CardContent className="pt-6 space-y-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary w-fit">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-base">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16">
        <div className="container max-w-5xl px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Planos SaaS para Nutricionistas & Clínicas</h2>
            <p className="text-muted-foreground">
              Compare os recursos de cada plano · Valores sob consulta com o Agente de Vendas: <strong>(22) 99219-6411</strong>
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Iniciante",
                items: ["Até 15 pacientes", "Portal do Paciente", "Tabela TACO/TBCA", "Controle Glicêmico", "100 reqs IA/mês"],
              },
              {
                name: "Profissional",
                featured: true,
                items: ["Até 50 pacientes", "WhatsApp + Anti-Ban 7 Camadas", "300 reqs IA/mês", "Agenda & Anamnese", "Controle Glicêmico"],
              },
              {
                name: "Premium",
                items: ["Pacientes ilimitados", "2.000 reqs IA/mês", "Múltiplas instâncias WhatsApp", "Exportação PDF/CSV", "Suporte Prioritário"],
              },
            ].map((plan) => (
              <Card key={plan.name} className={plan.featured ? "border-primary shadow-md" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    {plan.featured && <Badge>Recomendado</Badge>}
                  </div>
                  <div className="pt-2 space-y-0.5">
                    <p className="text-sm font-semibold text-primary">Consultar o Agente de Vendas</p>
                    <a
                      href="https://wa.me/5522992196411"
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-bold hover:underline block"
                    >
                      (22) 99219-6411
                    </a>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {plan.items.map((feat) => (
                    <div key={feat} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  <Button
                    className="w-full mt-4"
                    variant={plan.featured ? "default" : "outline"}
                    onClick={() => startDemo("nutricionista")}
                  >
                    Testar no Demo
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
