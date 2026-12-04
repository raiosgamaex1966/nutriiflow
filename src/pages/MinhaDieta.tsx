import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Printer, RefreshCw, Utensils } from "lucide-react";
import { toast } from "sonner";
import type { DayOfWeek } from "@/types/nutriflow";

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: "seg", label: "Seg" },
  { key: "ter", label: "Ter" },
  { key: "qua", label: "Qua" },
  { key: "qui", label: "Qui" },
  { key: "sex", label: "Sex" },
  { key: "sab", label: "Sáb" },
  { key: "dom", label: "Dom" },
];

export default function MinhaDieta() {
  const { activePatient, db, addMealLog } = useAppState();
  const [day, setDay] = useState<DayOfWeek>("seg");

  const meals = db.mealPlan.filter((m) => m.patientId === activePatient.id && m.day === day);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Utensils className="h-6 w-6 text-primary" />
              Minha Dieta & Substituições
            </h1>
            <p className="text-sm text-muted-foreground">
              Prescrição de {db.nutritionistName} ({db.nutritionistCrn}) · Meta: {activePatient.calorieGoal} kcal/dia
            </p>
          </div>
          <Button size="sm" onClick={() => window.print()} className="gap-1.5 w-fit">
            <Printer className="h-4 w-4" />
            Exportar / Imprimir PDF
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5 no-print">
          {DAYS.map((d) => (
            <Button
              key={d.key}
              size="sm"
              variant={day === d.key ? "default" : "outline"}
              onClick={() => setDay(d.key)}
            >
              {d.label}
            </Button>
          ))}
        </div>

        <div className="space-y-4">
          {meals.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Nenhuma refeição específica cadastrada para este dia. Consulte Segunda-feira para o cardápio base.
              </CardContent>
            </Card>
          ) : (
            meals.map((meal) => {
              const mealKcal = meal.foods.reduce((acc, f) => acc + f.calories, 0);
              return (
                <Card key={meal.id}>
                  <CardHeader className="pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge>{meal.period}</Badge>
                        <span className="text-xs text-muted-foreground">{meal.time}</span>
                        <span className="text-xs font-medium text-primary">{mealKcal} kcal</span>
                      </div>
                      <CardTitle className="text-base mt-1">{meal.title}</CardTitle>
                      {meal.notes && <CardDescription className="text-xs">{meal.notes}</CardDescription>}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="no-print gap-1.5 w-fit"
                      onClick={() => {
                        addMealLog({
                          patientId: activePatient.id,
                          patientName: activePatient.fullName,
                          period: meal.period,
                          description: `Seguiu plano: ${meal.title}`,
                          source: "portal_paciente",
                          isApproximate: false,
                          reviewedByNutritionist: true,
                          calories: mealKcal,
                          proteinG: Math.round(meal.foods.reduce((a, f) => a + f.proteinG, 0)),
                          carbsG: Math.round(meal.foods.reduce((a, f) => a + f.carbsG, 0)),
                          fatG: Math.round(meal.foods.reduce((a, f) => a + f.fatG, 0)),
                        });
                        toast.success(`${meal.period} marcado como consumido!`);
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Marcar como Feita
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {meal.foods.map((food, idx) => (
                      <div key={idx} className="p-3 rounded-lg border bg-muted/20 space-y-1.5">
                        <div className="flex items-center justify-between text-sm font-medium">
                          <span>
                            {food.name} · <span className="text-muted-foreground font-normal">{food.quantity}</span>
                          </span>
                          <span className="text-xs">{food.calories} kcal</span>
                        </div>
                        {food.substitutions.length > 0 && (
                          <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <RefreshCw className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                            <span>
                              <strong>Pode substituir por:</strong> {food.substitutions.join(" ou ")}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
