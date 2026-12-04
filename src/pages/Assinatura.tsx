import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import type { SubscriptionPlan } from "@/types/nutriflow";

export default function Assinatura() {
  const { db, updateTenantPlan } = useAppState();
  const currentTenant = db.tenants[0];

  const plans: {
    id: SubscriptionPlan;
    name: string;
    price: string;
    desc: string;
    features: string[];
    recommended?: boolean;
  }[] = [
    {
      id: "iniciante",
      name: "Iniciante",
      price: "R$ 29,90",
      desc: "Para quem está começando a atender",
      features: ["Até 15 pacientes", "Portal do Paciente", "Tabela TACO/TBCA", "100 requisições IA/mês"],
    },
    {
      id: "profissional",
      name: "Profissional",
      price: "R$ 59,90",
      desc: "O mais escolhido por nutricionistas",
      recommended: true,
      features: ["Até 50 pacientes", "WhatsApp + Anti-Ban 7 Camadas", "300 requisições IA/mês", "Agenda & Anamnese"],
    },
    {
      id: "premium",
      name: "Premium",
      price: "R$ 129,90",
      desc: "Para clínicas e alta demanda",
      features: ["Pacientes ilimitados", "2.000 requisições IA/mês", "Exportação PDF/CSV", "Suporte Prioritário"],
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-primary" />
            Planos & Assinatura SaaS
          </h1>
          <p className="text-sm text-muted-foreground">
            Plano atual da {currentTenant.name}: <strong className="uppercase">{currentTenant.plan}</strong> (sincronizado com o Super Admin)
          </p>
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
                  <p className="text-3xl font-bold pt-2">
                    {p.price}
                    <span className="text-xs font-normal text-muted-foreground">/mês</span>
                  </p>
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
                    {isCurrent ? "Assinatura Ativa" : `Mudar para ${p.name}`}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
