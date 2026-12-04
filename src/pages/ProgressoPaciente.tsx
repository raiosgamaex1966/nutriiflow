import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { calculateImc } from "@/lib/phone";
import { toast } from "sonner";

export default function ProgressoPaciente() {
  const { activePatient, db, addProgressEntry } = useAppState();
  const [weight, setWeight] = useState(String(activePatient.currentWeight));
  const [waist, setWaist] = useState("");
  const [notes, setNotes] = useState("");

  const entries = db.progressEntries.filter((e) => e.patientId === activePatient.id);
  const currentImc = calculateImc(activePatient.currentWeight, activePatient.heightCm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weight);
    if (!w) return;
    addProgressEntry({
      patientId: activePatient.id,
      weightKg: w,
      waistCm: waist ? Number(waist) : undefined,
      notes: notes || "Registro no Portal do Paciente",
    });
    setWaist("");
    setNotes("");
    toast.success("Evolução registrada com sucesso!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Minha Evolução Física
          </h1>
          <p className="text-sm text-muted-foreground">
            Peso atual: <strong>{activePatient.currentWeight} kg</strong> · Meta: <strong>{activePatient.targetWeight} kg</strong> · IMC atual: <strong>{currentImc}</strong>
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Curva de Peso (kg)</CardTitle>
              <CardDescription>Histórico sincronizado com avaliações da clínica</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={entries}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis domain={["auto", "auto"]} className="text-xs" />
                  <Tooltip />
                  <Line type="monotone" dataKey="weightKg" name="Peso (kg)" stroke="hsl(var(--primary))" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Registrar Pesagem</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <Label>Peso Atual (kg)</Label>
                  <Input type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} required />
                </div>
                <div>
                  <Label>Cintura (cm - opcional)</Label>
                  <Input type="number" step="0.5" value={waist} onChange={(e) => setWaist(e.target.value)} />
                </div>
                <div>
                  <Label>Observação</Label>
                  <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pesagem em jejum" />
                </div>
                <Button type="submit" className="w-full gap-1.5">
                  <Plus className="h-4 w-4" />
                  Salvar Medição
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
