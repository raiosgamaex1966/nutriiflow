import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, CreditCard, MessageCircle, Minus } from "lucide-react";
import { toast } from "sonner";
import type { SubscriptionPlan } from "@/types/nutriflow";

const SALES_PHONE_DISPLAY = "(22) 99219-6411";
const SALES_WHATSAPP_URL = "https://wa.me/5522992196411";

const COMPARISON_ROWS: {
  feature: string;
  iniciante: string | boolean;
  profissional: string | boolean;
  premium: string | boolean;
}[] = [
  { feature: "Pacientes ativos", iniciante: "Até 15", profissional: "Até 50", premium: "Ilimitados" },
  { feature: "Requisições IA / mês", iniciante: "100 reqs", profissional: "300 reqs", premium: "2.000 reqs" },
  { feature: "Portal do Paciente & Tabela TACO", iniciante: true, profissional: true, premium: true },
  { feature: "Controle Glicêmico (ControlGlic)", iniciante: true, profissional: true, premium: true },
  { feature: "Agenda & Anamnese Clínica", iniciante: false, profissional: true, premium: true },
  { feature: "WhatsApp + Anti-Ban 7 Camadas", iniciante: false, profissional: true, premium: true },
  { feature: "Múltiplas instâncias WhatsApp", iniciante: false, profissional: false, premium: true },
  { feature: "Exportação PDF/CSV & Suporte Prioritário", iniciante: false, profissional: false, premium: true },
];

export default function Assinatura() {
  const { db, updateTenantPlan } = useAppState();
  const currentTenant = db.tenants[0];

  const plans: {
    id: SubscriptionPlan;
    name: string;
    desc: string;
    features: string[];
    recommended?: boolean;
  }[] = [
    {
      id: "iniciante",
      name: "Iniciante",
      desc: "Para quem está começando a atender",
      features: ["Até 15 pacientes", "Portal do Paciente", "Tabela TACO/TBCA", "Controle Glicêmico", "100 requisições IA/mês"],
    },
    {
      id: "profissional",
      name: "Profissional",
      desc: "O mais escolhido por nutricionistas",
      recommended: true,
      features: ["Até 50 pacientes", "WhatsApp + Anti-Ban 7 Camadas", "300 requisições IA/mês", "Agenda & Anamnese", "Controle Glicêmico"],
    },
    {
      id: "premium",
      name: "Premium",
      desc: "Para clínicas e alta demanda",
      features: ["Pacientes ilimitados", "2.000 requisições IA/mês", "Múltiplas instâncias WhatsApp", "Exportação PDF/CSV", "Suporte Prioritário"],
    },
  ];

  const renderCell = (val: string | boolean) => {
    if (typeof val === "string") return <span className="font-semibold text-xs">{val}</span>;
    return val ? (
      <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
    ) : (
      <Minus className="h-4 w-4 text-muted-foreground/50 mx-auto" />
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary" />
              Planos & Assinatura SaaS
            </h1>
            <p className="text-sm text-muted-foreground">
              Plano atual da {currentTenant.name}: <strong className="uppercase">{currentTenant.plan}</strong> (sincronizado com o Super Admin)
            </p>
          </div>
          <a href={SALES_WHATSAPP_URL} target="_blank" rel="noreferrer">
            <Button variant="outline" className="gap-2">
              <MessageCircle className="h-4 w-4 text-emerald-500" />
              Consultar Agente de Vendas: {SALES_PHONE_DISPLAY}
            </Button>
          </a>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p) => {
            const isCurrent = currentTenant.plan === p.id;
            return (
              <Card key={p.id} className={p.recommended ? "border-primary shadow-md" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{p.name}</CardTitle>
                    {isCurrent ? <Badge>Plano Atual</Badge> : p.recommended ? <Badge variant="secondary">Recomendado</Badge> : null}
                  </div>
                  <CardDescription>{p.desc}</CardDescription>
                  <div className="pt-2 space-y-1">
                    <p className="text-sm font-semibold text-primary">Consultar o Agente de Vendas</p>
                    <a
                      href={SALES_WHATSAPP_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-500" />
                      {SALES_PHONE_DISPLAY}
                    </a>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {p.features.map((feat) => (
                    <div key={feat} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  <Button
                    className="w-full mt-3"
                    variant={isCurrent ? "outline" : "default"}
                    disabled={isCurrent}
                    onClick={() => {
                      updateTenantPlan(currentTenant.id, p.id);
                      toast.success(`Plano atualizado para ${p.name}! Confira o reflexo no Painel Super Admin.`);
                    }}
                  >
                    {isCurrent ? "Assinatura Ativa" : `Selecionar ${p.name}`}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quadro comparativo de diferenças entre planos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Diferenças entre os Planos</CardTitle>
            <CardDescription>
              Para valores e condições comerciais, consulte o Agente de Vendas pelo WhatsApp{" "}
              <strong>{SALES_PHONE_DISPLAY}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b text-muted-foreground text-xs">
                  <th className="text-left py-2.5 px-2">Recurso</th>
                  <th className="text-center py-2.5 px-2">Iniciante</th>
                  <th className="text-center py-2.5 px-2 text-primary font-bold">Profissional</th>
                  <th className="text-center py-2.5 px-2">Premium</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="border-b last:border-0">
                    <td className="py-2.5 px-2 font-medium">{row.feature}</td>
                    <td className="py-2.5 px-2 text-center">{renderCell(row.iniciante)}</td>
                    <td className="py-2.5 px-2 text-center">{renderCell(row.profissional)}</td>
                    <td className="py-2.5 px-2 text-center">{renderCell(row.premium)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
