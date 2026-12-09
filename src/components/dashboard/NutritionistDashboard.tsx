import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  Bot,
  CalendarDays,
  CheckCircle2,
  Download,
  Droplets,
  Flame,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

const CHART_DATA = {
  calorias: [
    { dia: "Seg", valor: 1820, meta: 1850 },
    { dia: "Ter", valor: 1740, meta: 1850 },
    { dia: "Qua", valor: 1910, meta: 1850 },
    { dia: "Qui", valor: 1790, meta: 1850 },
    { dia: "Sex", valor: 1860, meta: 1850 },
    { dia: "Sáb", valor: 2040, meta: 1850 },
    { dia: "Dom", valor: 1760, meta: 1850 },
  ],
  hidratacao: [
    { dia: "Seg", valor: 2400, meta: 2500 },
    { dia: "Ter", valor: 2600, meta: 2500 },
    { dia: "Qua", valor: 2150, meta: 2500 },
    { dia: "Qui", valor: 2700, meta: 2500 },
    { dia: "Sex", valor: 2550, meta: 2500 },
    { dia: "Sáb", valor: 2300, meta: 2500 },
    { dia: "Dom", valor: 2500, meta: 2500 },
  ],
  peso: [
    { dia: "Sem 1", valor: 70.5, meta: 62 },
    { dia: "Sem 2", valor: 69.8, meta: 62 },
    { dia: "Sem 3", valor: 69.1, meta: 62 },
    { dia: "Sem 4", valor: 68.4, meta: 62 },
    { dia: "Sem 5", valor: 67.9, meta: 62 },
    { dia: "Sem 6", valor: 67.4, meta: 62 },
  ],
};

export function NutritionistDashboard() {
  const { db, visiblePatients, isClinicMode, activeProfessional, reviewMealLog } = useAppState();
  const navigate = useNavigate();
  const [chartTab, setChartTab] = useState<"calorias" | "hidratacao" | "peso" | "glicemia">("calorias");
  const hasDiabetesPatients = visiblePatients.some((p) => p.diabetesTracking);
  const visibleGlucoseSeries = (db.glucoseLogs || [])
    .filter((g) => visibleIds.has(g.patientId))
    .slice(0, 7)
    .reverse()
    .map((g) => ({
      dia: g.recordedAt.split("·")[0].trim(),
      valor: g.measuredMgDl,
      meta: 140,
    }));

  const visibleIds = new Set(visiblePatients.map((p) => p.id));
  const avgAdherence = Math.round(
    visiblePatients.reduce((acc, p) => acc + p.adherenceScore, 0) / Math.max(1, visiblePatients.length)
  );
  const visibleMealLogs = db.mealLogs.filter((l) => visibleIds.has(l.patientId));
  const pendingReviewLogs = visibleMealLogs.filter((l) => l.isApproximate && !l.reviewedByNutritionist);
  const upcomingAppointments = db.appointments.filter((a) => a.status !== "canceled" && visibleIds.has(a.patientId));

  const handleExportCsv = () => {
    const rows = [
      ["Paciente", "Telefone", "Peso Atual (kg)", "Meta (kg)", "Meta Kcal", "Meta Água (ml)", "Adesão (%)", "LGPD"],
      ...visiblePatients.map((p) => [
        p.fullName,
        p.phoneSanitized,
        String(p.currentWeight),
        String(p.targetWeight),
        String(p.calorieGoal),
        String(p.waterGoalMl),
        String(p.adherenceScore),
        p.lgpdConsent ? "Aceito" : "Pendente",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rcs-prime-nutriflow-clientes.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Relatório CSV exportado com sucesso!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visão Geral da Clínica</h1>
          <p className="text-sm text-muted-foreground">
            {db.workspaceName} · {activeProfessional.fullName} ({activeProfessional.councilNumber})
            {isClinicMode ? " · Carteira filtrada" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5">
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button size="sm" onClick={() => navigate("/automacao-ia")} className="gap-1.5">
            <Bot className="h-4 w-4" />
            Simulador WhatsApp IA
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pacientes Ativos</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visiblePatients.length}</div>
            <p className="text-xs text-muted-foreground">Adesão média de {avgAdherence}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Anti-Ban 7 Camadas</CardTitle>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {db.antiBan.hourlyUsed}/{db.antiBan.hourlyLimit} <span className="text-xs font-normal text-muted-foreground">/h</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {db.antiBan.enabled ? "Proteção ativa · 24h: " + db.antiBan.dailyUsed + "/" + db.antiBan.dailyLimit : "Proteção pausada"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Registros IA Pendentes</CardTitle>
            <Flame className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReviewLogs.length}</div>
            <p className="text-xs text-muted-foreground">Estimativas aproximadas para revisar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Consultas Agendadas</CardTitle>
            <CalendarDays className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Online e presenciais confirmadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Chart & Active Clients */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Central Nutricional em Tempo Real</CardTitle>
              <CardDescription>Médias consolidadas dos pacientes monitorados</CardDescription>
            </div>
            <Tabs value={chartTab} onValueChange={(v) => setChartTab(v as typeof chartTab)}>
              <TabsList>
                <TabsTrigger value="calorias">Calorias</TabsTrigger>
                <TabsTrigger value="hidratacao">Hidratação</TabsTrigger>
                <TabsTrigger value="peso">Peso</TabsTrigger>
                {hasDiabetesPatients && <TabsTrigger value="glicemia">Glicemia</TabsTrigger>}
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartTab === "glicemia" ? visibleGlucoseSeries : CHART_DATA[chartTab]}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="dia" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="valor"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary) / 0.2)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" />
              Clientes Ativos (Adesão)
            </CardTitle>
            <CardDescription>Sincronizado com Portal do Paciente & WhatsApp</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {visiblePatients.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/30 hover:bg-muted/60 cursor-pointer transition-colors"
                onClick={() => navigate("/pacientes")}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium truncate">{p.fullName}</p>
                    {p.diabetesTracking && (
                      <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                        Glicemia
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {p.currentWeight} kg → Meta {p.targetWeight} kg
                  </p>
                </div>
                <Badge variant={p.adherenceScore >= 90 ? "default" : "secondary"}>
                  {p.adherenceScore}%
                </Badge>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full" onClick={() => navigate("/whatsapp")}>
              <MessageSquare className="h-4 w-4 mr-2" />
              Abrir Central WhatsApp
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Review Queue for WhatsApp AI Approximate Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Droplets className="h-4 w-4 text-primary" />
            Diário Alimentar Recebido (WhatsApp IA & Portal do Paciente)
          </CardTitle>
          <CardDescription>
            Registros via foto/áudio recebem estimativa aproximada até sua validação clínica
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {visibleMealLogs.slice(0, 6).map((log) => (
            <div
              key={log.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-sm">{log.patientName}</span>
                  <Badge variant="outline" className="text-xs">
                    {log.period}
                  </Badge>
                  <Badge variant={log.source === "whatsapp_ai" ? "secondary" : "default"} className="text-xs">
                    {log.source === "whatsapp_ai" ? "WhatsApp IA" : "Portal Paciente"}
                  </Badge>
                  {log.isApproximate && !log.reviewedByNutritionist && (
                    <Badge variant="destructive" className="text-xs">
                      Estimativa Aproximada · Revisar
                    </Badge>
                  )}
                  {log.reviewedByNutritionist && (
                    <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-500/40">
                      Validado
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{log.description}</p>
                <p className="text-xs text-muted-foreground">
                  {log.calories} kcal · P {log.proteinG}g · C {log.carbsG}g · G {log.fatG}g · {log.consumedAt}
                </p>
              </div>
              {!log.reviewedByNutritionist && (
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 gap-1.5"
                  onClick={() => {
                    reviewMealLog(log.id);
                    toast.success("Registro alimentar validado clinicamente!");
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Validar
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
