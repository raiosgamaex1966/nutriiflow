import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CheckCircle2,
  Droplets,
  Flame,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";

export function PatientDashboard() {
  const {
    activePatient,
    db,
    addHydration,
    addMealLog,
    addProgressEntry,
    acceptPatientLgpd,
  } = useAppState();
  const navigate = useNavigate();

  const [quickWeight, setQuickWeight] = useState(String(activePatient.currentWeight));
  const [mealDesc, setMealDesc] = useState("");
  const [mealKcal, setMealKcal] = useState("380");

  const patientHydrationLogs = db.hydrationLogs.filter((h) => h.patientId === activePatient.id);
  const totalWaterMl = patientHydrationLogs.reduce((acc, h) => acc + h.volumeMl, 0);
  const waterPct = Math.min(100, Math.round((totalWaterMl / activePatient.waterGoalMl) * 100));

  const patientMealLogs = db.mealLogs.filter((m) => m.patientId === activePatient.id);
  const consumedCalories = patientMealLogs.reduce((acc, m) => acc + m.calories, 0);
  const calPct = Math.min(100, Math.round((consumedCalories / activePatient.calorieGoal) * 100));

  const nextAppointment = db.appointments.find(
    (a) => a.patientId === activePatient.id && a.status !== "canceled"
  );

  const handleWater = (ml: number) => {
    addHydration(activePatient.id, ml, "portal_paciente");
    toast.success(`+${ml} ml registrados na sua hidratação!`);
  };

  const handleQuickMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealDesc.trim()) return;
    const kcal = Number(mealKcal) || 350;
    addMealLog({
      patientId: activePatient.id,
      patientName: activePatient.fullName,
      period: "Portal do Paciente",
      description: mealDesc.trim(),
      source: "portal_paciente",
      isApproximate: false,
      reviewedByNutritionist: false,
      calories: kcal,
      proteinG: Math.round((kcal * 0.28) / 4),
      carbsG: Math.round((kcal * 0.44) / 4),
      fatG: Math.round((kcal * 0.28) / 9),
    });
    setMealDesc("");
    toast.success("Refeição registrada no seu diário e visível para a nutricionista!");
  };

  const handleQuickWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(quickWeight);
    if (!w || w < 25) return;
    addProgressEntry({
      patientId: activePatient.id,
      weightKg: w,
      notes: "Atualizado pelo Portal do Paciente",
    });
    toast.success(`Peso ${w} kg atualizado com cálculo de IMC!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Olá, {activePatient.fullName}</h1>
            <Badge variant="outline">Código: {activePatient.magicCode}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Objetivo: {activePatient.goal} · Acompanhamento por {db.nutritionistName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/minha-dieta")} className="gap-1.5">
            <Utensils className="h-4 w-4" />
            Ver Cardápio & Trocas
          </Button>
          <Button size="sm" onClick={() => navigate("/compras-paciente")} className="gap-1.5">
            <ShoppingCart className="h-4 w-4" />
            Lista de Compras
          </Button>
        </div>
      </div>

      {/* Consentimento LGPD banner */}
      {!activePatient.lgpdConsent && (
        <Card className="border-amber-500/40 bg-amber-500/5">
          <CardContent className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                Termo de Consentimento LGPD Pendente
              </p>
              <p className="text-xs text-muted-foreground">{db.lgpdPolicyText}</p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                acceptPatientLgpd(activePatient.id);
                toast.success("Consentimento LGPD registrado!");
              }}
            >
              Aceitar Termo
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Resumo diário */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Calorias Hoje
              <Flame className="h-4 w-4 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-2xl font-bold">
              {consumedCalories} <span className="text-sm font-normal text-muted-foreground">/ {activePatient.calorieGoal} kcal</span>
            </div>
            <Progress value={calPct} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Metas: P {activePatient.proteinGoalG}g · C {activePatient.carbsGoalG}g · G {activePatient.fatGoalG}g
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Hidratação Diária
              <Droplets className="h-4 w-4 text-sky-500" />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-2xl font-bold">
              {totalWaterMl} <span className="text-sm font-normal text-muted-foreground">/ {activePatient.waterGoalMl} ml ({waterPct}%)</span>
            </div>
            <Progress value={waterPct} className="h-2" />
            <div className="flex flex-wrap gap-1.5">
              {[200, 300, 500].map((ml) => (
                <Button key={ml} size="sm" variant="secondary" className="h-7 text-xs" onClick={() => handleWater(ml)}>
                  +{ml} ml
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Peso & Próxima Consulta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-2xl font-bold">
              {activePatient.currentWeight} kg{" "}
              <span className="text-xs font-normal text-muted-foreground">→ Meta {activePatient.targetWeight} kg</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {nextAppointment
                ? `Próxima consulta: ${nextAppointment.dateTime.replace("T", " às ")} (${nextAppointment.modality})`
                : "Nenhuma consulta agendada"}
            </p>
            <form onSubmit={handleQuickWeight} className="flex gap-2 pt-1">
              <Input
                type="number"
                step="0.1"
                value={quickWeight}
                onChange={(e) => setQuickWeight(e.target.value)}
                className="h-8 text-xs"
              />
              <Button type="submit" size="sm" variant="outline" className="h-8 text-xs shrink-0">
                Atualizar Peso
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Registrar refeição rápida + histórico */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Registrar Refeição no Portal</CardTitle>
            <CardDescription>
              Você também pode enviar foto ou áudio pelo WhatsApp da clínica para registro automático
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleQuickMeal} className="space-y-3">
              <div>
                <Label>O que você comeu?</Label>
                <Input
                  placeholder="Ex: Omelete de 2 ovos com tapioca e mamão"
                  value={mealDesc}
                  onChange={(e) => setMealDesc(e.target.value)}
                />
              </div>
              <div>
                <Label>Calorias estimadas (kcal)</Label>
                <Input
                  type="number"
                  value={mealKcal}
                  onChange={(e) => setMealKcal(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full gap-1.5">
                <Plus className="h-4 w-4" />
                Registrar Refeição
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Seu Diário de Hoje</CardTitle>
            <CardDescription>Registros sincronizados com {db.nutritionistName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {patientMealLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma refeição registrada hoje.</p>
            ) : (
              patientMealLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-lg border flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-primary">{log.period}</span>
                      <span className="text-xs text-muted-foreground">{log.consumedAt}</span>
                    </div>
                    <p className="text-sm mt-0.5">{log.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {log.calories} kcal {log.isApproximate ? "(estimativa aproximada)" : ""}
                    </p>
                  </div>
                  {log.reviewedByNutritionist && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-1" />}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
