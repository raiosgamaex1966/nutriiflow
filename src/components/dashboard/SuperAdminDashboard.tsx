import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Activity, Bot, Building2, CheckCircle2, DollarSign, MessageSquare, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import type { SubscriptionPlan, SubscriptionStatus } from "@/types/nutriflow";

export function SuperAdminDashboard() {
  const { db, toggleTenantStatus, toggleTenantClinicMode, updateTenantPlan, updateTenantMrr } = useAppState();
  const [planDefaults, setPlanDefaults] = useState<Record<SubscriptionPlan, string>>({
    iniciante: "29.90",
    profissional: "59.90",
    premium: "129.90",
  });
  const [overageUnitPrice, setOverageUnitPrice] = useState<string>("0.25");
  const [extraSimulatedReqs, setExtraSimulatedReqs] = useState<Record<string, number>>({});

  const parsedOveragePrice = Math.max(0, parseFloat(overageUnitPrice) || 0);
  const activeTenants = db.tenants.filter((t) => t.status === "active" || t.status === "trialing");
  const totalOverageAll = db.tenants.reduce((acc, t) => {
    const used = t.aiUsedMonth + (extraSimulatedReqs[t.id] || 0);
    return acc + Math.max(0, used - t.aiMonthlyLimit) * parsedOveragePrice;
  }, 0);
  const totalMrr = db.tenants
    .filter((t) => t.status === "active")
    .reduce((acc, t) => acc + t.mrr, 0);
  const totalPatients = db.tenants.reduce((acc, t) => acc + t.patientsCount, 0);
  const totalAiRequests = db.tenants.reduce((acc, t) => acc + t.aiUsedMonth, 0);
  const totalWhatsappMsgs = db.tenants.reduce((acc, t) => acc + t.whatsappMessagesMonth, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Painel Super Admin SaaS</h1>
          <p className="text-sm text-muted-foreground">
            Administração global de clínicas, cobranças, consumo de OpenAI e saúde dos webhooks WhatsApp
          </p>
        </div>
        <Badge variant="outline" className="w-fit border-primary/40 text-primary">
          Infraestrutura Multi-Tenant Ativa
        </Badge>
      </div>

      {/* KPIs Globais SaaS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">MRR (Receita Mensal)</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {(totalMrr + totalOverageAll).toFixed(2).replace(".", ",")}</div>
            <p className="text-xs text-muted-foreground">
              {activeTenants.length} workspaces ativos
              {totalOverageAll > 0 ? ` · +R$ ${totalOverageAll.toFixed(2).replace(".", ",")} excedente` : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Clínicas / Tenants</CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{db.tenants.length}</div>
            <p className="text-xs text-muted-foreground">{totalPatients} pacientes na plataforma</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Consumo IA (Mês)</CardTitle>
            <Bot className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAiRequests} reqs</div>
            <p className="text-xs text-muted-foreground">Custo est. OpenAI: US$ {(totalAiRequests * 0.0022).toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Mensagens WhatsApp</CardTitle>
            <MessageSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWhatsappMsgs}</div>
            <p className="text-xs text-muted-foreground">Protegidas por Anti-Ban 7 camadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabela Base de Valores (Uso Interno Super Admin) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Definir Valores de Referência por Plano (Uso Interno Super Admin)</CardTitle>
          <CardDescription>
            Estes valores ficam visíveis apenas aqui no Super Admin. Na tela pública e de assinatura aparece &quot;Consultar Agente de Vendas (22) 99219-6411&quot;.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-4">
          {(
            [
              { key: "iniciante", label: "Iniciante (R$/mês)" },
              { key: "profissional", label: "Profissional (R$/mês)" },
              { key: "premium", label: "Premium (R$/mês)" },
            ] as { key: SubscriptionPlan; label: string }[]
          ).map((item) => (
            <div key={item.key} className="flex items-end gap-2">
              <div className="flex-1">
                <Label className="text-xs">{item.label}</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={planDefaults[item.key]}
                  onChange={(e) => setPlanDefaults((prev) => ({ ...prev, [item.key]: e.target.value }))}
                  className="h-9"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-9"
                onClick={() => {
                  const val = parseFloat(planDefaults[item.key]) || 0;
                  db.tenants
                    .filter((t) => t.plan === item.key)
                    .forEach((t) => updateTenantMrr(t.id, val));
                  toast.success(`Valor do plano ${item.key} atualizado para R$ ${val.toFixed(2).replace(".", ",")}!`);
                }}
              >
                Aplicar
              </Button>
            </div>
          ))}
          <div>
            <Label className="text-xs">Valor por req excedente (R$)</Label>
            <Input
              type="number"
              step="0.01"
              value={overageUnitPrice}
              onChange={(e) => setOverageUnitPrice(e.target.value)}
              className="h-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Gestão de Tenants */}
      <Card>
        <CardHeader>
          <CardTitle>Gestão de Assinantes (Workspaces)</CardTitle>
          <CardDescription>
            Controle planos, limites de pacientes/IA, inadimplência e bloqueio de acesso
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {db.tenants.map((tenant) => {
            const usedReqs = tenant.aiUsedMonth + (extraSimulatedReqs[tenant.id] || 0);
            const aiPct = Math.min(100, Math.round((usedReqs / tenant.aiMonthlyLimit) * 100));
            const overageReqs = Math.max(0, usedReqs - tenant.aiMonthlyLimit);
            const overageCost = overageReqs * parsedOveragePrice;
            const totalToCharge = tenant.mrr + overageCost;
            return (
              <div key={tenant.id} className="p-4 rounded-xl border space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{tenant.name}</h3>
                      <Badge
                        variant={
                          tenant.status === "active"
                            ? "default"
                            : tenant.status === "past_due"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {tenant.status === "active"
                          ? "Ativo"
                          : tenant.status === "past_due"
                          ? "Inadimplente"
                          : tenant.status === "suspended"
                          ? "Suspenso"
                          : tenant.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {tenant.isClinic ? "Clínica Multi-Profissional" : "Profissional Solo"}
                      </Badge>
                      {tenant.webhookHealthy ? (
                        <Badge variant="outline" className="text-emerald-600 border-emerald-500/40 gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Webhook OK
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-600 border-amber-500/40 gap-1">
                          <ShieldAlert className="h-3 w-3" /> Webhook Alerta
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {tenant.ownerName} ({tenant.crn}) · {tenant.ownerEmail} · Plano: <strong className="uppercase">{tenant.plan}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={tenant.isClinic ? "default" : "outline"}
                      className="h-8 text-xs gap-1"
                      onClick={() => {
                        toggleTenantClinicMode(tenant.id);
                        toast.success(
                          !tenant.isClinic
                            ? `Modo Clínica ativado para ${tenant.name}! Equipe multi-profissional liberada.`
                            : `${tenant.name} voltou para Modo Profissional Solo (menus de equipe ocultos).`
                        );
                      }}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      {tenant.isClinic ? "Modo Clínica: ON" : "Ativar Modo Clínica"}
                    </Button>

                    <Select
                      value={tenant.plan}
                      onValueChange={(val) => {
                        const nextPlan = val as SubscriptionPlan;
                        updateTenantPlan(tenant.id, nextPlan);
                        const baseVal = parseFloat(planDefaults[nextPlan]);
                        if (!isNaN(baseVal)) updateTenantMrr(tenant.id, baseVal);
                        toast.success(`Plano de ${tenant.name} alterado para ${nextPlan}.`);
                      }}
                    >
                      <SelectTrigger className="w-[140px] h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="iniciante">Iniciante</SelectItem>
                        <SelectItem value="profissional">Profissional</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">R$</span>
                      <Input
                        type="number"
                        step="0.01"
                        className="w-24 h-8 text-xs"
                        value={tenant.mrr}
                        onChange={(e) => updateTenantMrr(tenant.id, parseFloat(e.target.value) || 0)}
                        title="Valor mensal personalizado para este assinante"
                      />
                    </div>

                    <Button
                      size="sm"
                      variant={tenant.status === "active" ? "destructive" : "default"}
                      className="h-8 text-xs"
                      onClick={() => {
                        const next: SubscriptionStatus = tenant.status === "active" ? "suspended" : "active";
                        toggleTenantStatus(tenant.id, next);
                        toast.info(`Status atualizado para ${next === "active" ? "Ativo" : "Suspenso"}.`);
                      }}
                    >
                      {tenant.status === "active" ? "Suspender" : "Ativar Conta"}
                    </Button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 pt-1">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Pacientes: {tenant.patientsCount} / {tenant.maxPatients}
                    </p>
                    <Progress value={Math.min(100, (tenant.patientsCount / tenant.maxPatients) * 100)} className="h-1.5" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs text-muted-foreground">
                        Uso de IA: {usedReqs} / {tenant.aiMonthlyLimit} reqs ({aiPct}%)
                      </p>
                      <button
                        type="button"
                        className="text-[11px] text-primary hover:underline font-medium"
                        onClick={() =>
                          setExtraSimulatedReqs((prev) => ({
                            ...prev,
                            [tenant.id]: (prev[tenant.id] || 0) + 20,
                          }))
                        }
                      >
                        +20 reqs
                      </button>
                    </div>
                    <Progress value={aiPct} className="h-1.5" />
                    <p className="text-[11px] mt-1 font-medium">
                      {overageReqs > 0 ? (
                        <span className="text-amber-500">
                          Excedente: +{overageReqs} reqs (+R$ {overageCost.toFixed(2).replace(".", ",")}) · Total: R${" "}
                          {totalToCharge.toFixed(2).replace(".", ",")}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          Dentro da franquia · Total: R$ {totalToCharge.toFixed(2).replace(".", ",")}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Activity className="h-3.5 w-3.5 text-primary" />
                    WhatsApp mês: <strong className="text-foreground">{tenant.whatsappMessagesMonth}</strong> msgs
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
