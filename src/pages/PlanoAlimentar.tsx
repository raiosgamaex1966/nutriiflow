import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Apple, Plus, Printer, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { DayOfWeek, FoodCategory, MealPlanItem } from "@/types/nutriflow";

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: "seg", label: "Seg" },
  { key: "ter", label: "Ter" },
  { key: "qua", label: "Qua" },
  { key: "qui", label: "Qui" },
  { key: "sex", label: "Sex" },
  { key: "sab", label: "Sáb" },
  { key: "dom", label: "Dom" },
];

export default function PlanoAlimentar() {
  const { db, visiblePatients, addMealToPlan, removeMealFromPlan, addFoodToCatalog, generateShoppingListFromPlan } = useAppState();
  const [selectedPatientId, setSelectedPatientId] = useState(visiblePatients[0]?.id || db.patients[0]?.id || "");
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>("seg");

  // Nova refeição no plano
  const [period, setPeriod] = useState<MealPlanItem["period"]>("Lanche Manhã");
  const [time, setTime] = useState("10:00");
  const [title, setTitle] = useState("");
  const [foodId, setFoodId] = useState(db.foods[0]?.id || "");

  // Novo alimento TACO
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodCat, setNewFoodCat] = useState<FoodCategory>("Proteínas");
  const [newFoodKcal, setNewFoodKcal] = useState("150");
  const [newFoodProt, setNewFoodProt] = useState("20");

  const patientMeals = db.mealPlan.filter((m) => m.patientId === selectedPatientId && m.day === selectedDay);
  const totalDayKcal = patientMeals.reduce(
    (sum, m) => sum + m.foods.reduce((fSum, f) => fSum + f.calories, 0),
    0
  );

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const food = db.foods.find((f) => f.id === foodId) ?? db.foods[0];
    if (!food) return;

    addMealToPlan({
      patientId: selectedPatientId,
      day: selectedDay,
      period,
      time,
      title: title.trim() || `${period} — ${food.name}`,
      foods: [
        {
          name: food.name,
          quantity: food.portionLabel,
          calories: food.calories,
          proteinG: food.proteinG,
          carbsG: food.carbsG,
          fatG: food.fatG,
          category: food.category,
          substitutions: food.substitutions,
        },
      ],
    });
    setTitle("");
    toast.success("Refeição adicionada ao plano semanal! Já visível no Portal do Paciente.");
  };

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFoodName.trim()) return;
    addFoodToCatalog({
      name: newFoodName.trim(),
      category: newFoodCat,
      sourceTable: "Personalizado",
      portionLabel: "100g",
      calories: Number(newFoodKcal) || 100,
      proteinG: Number(newFoodProt) || 10,
      carbsG: 12,
      fatG: 3,
      fiberG: 1,
      substitutions: ["Porção equivalente personalizada"],
    });
    setNewFoodName("");
    toast.success("Alimento salvo no catálogo TACO/Clínica!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Plano Alimentar Semanal & Tabela TACO</h1>
            <p className="text-sm text-muted-foreground">
              Cardápio de Segunda a Domingo com substituições automáticas, geração de lista de compras e PDF
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                const count = generateShoppingListFromPlan(selectedPatientId);
                toast.success(`Lista de compras atualizada com ${count} ingredientes do plano!`);
              }}
            >
              <RefreshCw className="h-4 w-4" />
              Gerar Lista de Compras
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Exportar PDF
            </Button>
          </div>
        </div>

        <Tabs defaultValue="plano">
          <TabsList className="no-print">
            <TabsTrigger value="plano">Cardápio Semanal</TabsTrigger>
            <TabsTrigger value="taco">Tabela TACO / TBCA ({db.foods.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="plano" className="space-y-5 mt-4">
            {/* Filtro paciente e dia */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
              <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                <SelectTrigger className="w-full md:w-64">
                  <SelectValue placeholder="Selecione o paciente" />
                </SelectTrigger>
                <SelectContent>
                  {visiblePatients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.fullName} ({p.calorieGoal} kcal/dia)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex flex-wrap gap-1.5">
                {DAYS.map((d) => (
                  <Button
                    key={d.key}
                    size="sm"
                    variant={selectedDay === d.key ? "default" : "outline"}
                    onClick={() => setSelectedDay(d.key)}
                  >
                    {d.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">
                    Refeições de {DAYS.find((d) => d.key === selectedDay)?.label}
                  </h2>
                  <Badge variant="secondary">Total planejado: {totalDayKcal} kcal</Badge>
                </div>

                {patientMeals.length === 0 ? (
                  <Card>
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                      Nenhuma refeição cadastrada para este dia. Adicione ao lado ou copie o modelo.
                    </CardContent>
                  </Card>
                ) : (
                  patientMeals.map((meal) => (
                    <Card key={meal.id}>
                      <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge>{meal.period}</Badge>
                            <span className="text-xs text-muted-foreground">{meal.time}</span>
                          </div>
                          <CardTitle className="text-base mt-1">{meal.title}</CardTitle>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="no-print text-destructive"
                          onClick={() => removeMealFromPlan(meal.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </CardHeader>
                      <CardContent className="space-y-2.5">
                        {meal.foods.map((f, idx) => (
                          <div key={idx} className="p-2.5 rounded-lg border bg-muted/20 text-sm space-y-1">
                            <div className="flex items-center justify-between font-medium">
                              <span>
                                {f.name} · <span className="text-muted-foreground font-normal">{f.quantity}</span>
                              </span>
                              <span className="text-xs">{f.calories} kcal</span>
                            </div>
                            {f.substitutions.length > 0 && (
                              <p className="text-xs text-muted-foreground">
                                <strong>Substituições:</strong> {f.substitutions.join(" ou ")}
                              </p>
                            )}
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <Card className="h-fit no-print">
                <CardHeader>
                  <CardTitle className="text-base">Adicionar Refeição ao Plano</CardTitle>
                  <CardDescription>Usa alimentos da base TACO/TBCA com trocas</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddMeal} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label>Período</Label>
                        <Select value={period} onValueChange={(v) => setPeriod(v as MealPlanItem["period"])}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["Café", "Lanche Manhã", "Almoço", "Lanche Tarde", "Jantar", "Ceia"].map((p) => (
                              <SelectItem key={p} value={p}>
                                {p}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Horário</Label>
                        <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <Label>Título da Refeição</Label>
                      <Input placeholder="Ex: Pré-treino proteico" value={title} onChange={(e) => setTitle(e.target.value)} />
                    </div>
                    <div>
                      <Label>Alimento Base (TACO/TBCA)</Label>
                      <Select value={foodId} onValueChange={setFoodId}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {db.foods.map((f) => (
                            <SelectItem key={f.id} value={f.id}>
                              {f.name} ({f.calories} kcal)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full gap-1.5">
                      <Plus className="h-4 w-4" />
                      Adicionar ao Dia
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="taco" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cadastrar Alimento Personalizado</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddFood} className="grid sm:grid-cols-5 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <Label>Nome do Alimento</Label>
                    <Input value={newFoodName} onChange={(e) => setNewFoodName(e.target.value)} placeholder="Ex: Tapioca com chia" />
                  </div>
                  <div>
                    <Label>Categoria</Label>
                    <Select value={newFoodCat} onValueChange={(v) => setNewFoodCat(v as FoodCategory)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {["Hortifrúti", "Proteínas", "Grãos", "Laticínios", "Outros"].map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Kcal / Proteína (g)</Label>
                    <div className="flex gap-1.5">
                      <Input type="number" value={newFoodKcal} onChange={(e) => setNewFoodKcal(e.target.value)} />
                      <Input type="number" value={newFoodProt} onChange={(e) => setNewFoodProt(e.target.value)} />
                    </div>
                  </div>
                  <Button type="submit">Salvar</Button>
                </form>
              </CardContent>
            </Card>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {db.foods.map((food) => (
                <Card key={food.id}>
                  <CardContent className="pt-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm flex items-center gap-1.5">
                        <Apple className="h-4 w-4 text-primary" />
                        {food.name}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {food.sourceTable}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {food.portionLabel} · {food.category}
                    </p>
                    <p className="text-xs font-medium">
                      {food.calories} kcal · P {food.proteinG}g · C {food.carbsG}g · G {food.fatG}g
                    </p>
                    <p className="text-[11px] text-muted-foreground">Trocas: {food.substitutions.join(", ")}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
