import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Copy, Plus, Scale, ShieldCheck, Stethoscope, UserPlus } from "lucide-react";
import { calculateImc, sanitizeBrPhone } from "@/lib/phone";
import { toast } from "sonner";
import type { DiabetesType, PatientRecord } from "@/types/nutriflow";

export default function Pacientes() {
  const {
    db,
    visiblePatients,
    isClinicMode,
    addPatient,
    updatePatientDiabetes,
    updatePatientAnamnesis,
    updatePatientCareTeam,
    addProgressEntry,
    setDemoPatient,
    switchDemoRole,
  } = useAppState();
  const [newOpen, setNewOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);

  // Novo paciente
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("Emagrecimento saudável");
  const [currentWeight, setCurrentWeight] = useState("72");
  const [targetWeight, setTargetWeight] = useState("65");
  const [heightCm, setHeightCm] = useState("168");
  const [calorieGoal, setCalorieGoal] = useState("1850");
  const [waterGoalMl, setWaterGoalMl] = useState("2500");
  const [diabetesTracking, setDiabetesTracking] = useState(false);
  const [diabetesType, setDiabetesType] = useState<DiabetesType>("tipo_2");
  const [glucoseTargetMin, setGlucoseTargetMin] = useState("70");
  const [glucoseTargetMax, setGlucoseTargetMax] = useState("140");
  const [lastHba1c, setLastHba1c] = useState("6.5");

  // Avaliação física rápida
  const [evalWeight, setEvalWeight] = useState("");
  const [evalFat, setEvalFat] = useState("");
  const [evalWaist, setEvalWaist] = useState("");
  const [evalAbdomen, setEvalAbdomen] = useState("");
  const [evalNotes, setEvalNotes] = useState("");

  // Anamnese editável
  const [anamnesisDraft, setAnamnesisDraft] = useState<PatientRecord["anamnesis"] | null>(null);

  const phonePreview = sanitizeBrPhone(phone);

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addPatient({
      fullName,
      email,
      phone,
      goal,
      currentWeight: Number(currentWeight),
      targetWeight: Number(targetWeight),
      heightCm: Number(heightCm),
      calorieGoal: Number(calorieGoal),
      waterGoalMl: Number(waterGoalMl),
      diabetesTracking,
      diabetesType: diabetesTracking ? diabetesType : undefined,
      glucoseTargetMin: diabetesTracking ? Number(glucoseTargetMin) || 70 : undefined,
      glucoseTargetMax: diabetesTracking ? Number(glucoseTargetMax) || 140 : undefined,
      lastHba1c: diabetesTracking && lastHba1c ? Number(lastHba1c) : undefined,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Paciente ${fullName} cadastrado! Código do Portal: ${res.patient?.magicCode}`);
    setFullName("");
    setEmail("");
    setPhone("");
    setNewOpen(false);
  };

  const openClinicalModal = (p: PatientRecord) => {
    setSelectedPatient(p);
    setAnamnesisDraft({ ...p.anamnesis });
    setEvalWeight(String(p.currentWeight));
    setEvalFat("");
    setEvalWaist("");
    setEvalAbdomen("");
    setEvalNotes("");
  };

  const handleSaveAnamnesis = () => {
    if (!selectedPatient || !anamnesisDraft) return;
    updatePatientAnamnesis(selectedPatient.id, anamnesisDraft);
    toast.success("Anamnese clínica atualizada!");
  };

  const handleAddEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    addProgressEntry({
      patientId: selectedPatient.id,
      weightKg: Number(evalWeight) || selectedPatient.currentWeight,
      bodyFatPct: evalFat ? Number(evalFat) : undefined,
      waistCm: evalWaist ? Number(evalWaist) : undefined,
      abdomenCm: evalAbdomen ? Number(evalAbdomen) : undefined,
      notes: evalNotes || "Avaliação física em consulta",
    });
    toast.success("Avaliação física registrada na evolução do paciente!");
    setEvalNotes("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Pacientes, Anamnese & Avaliação</h1>
            <p className="text-sm text-muted-foreground">
              Sanitização automática BR (+55 DDD), código de acesso ao Portal do Paciente e status LGPD
            </p>
          </div>

          <Dialog open={newOpen} onOpenChange={setNewOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <UserPlus className="h-4 w-4" />
                Novo Paciente
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Cadastrar Paciente</DialogTitle>
                <DialogDescription>O telefone é sanitizado automaticamente para WhatsApp (55 + DDD + número)</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreatePatient} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Nome Completo</Label>
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div>
                    <Label>E-mail</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label>WhatsApp (com DDD)</Label>
                  <Input placeholder="(11) 99876-5432" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  {phone && (
                    <p className={`text-xs mt-1 ${phonePreview.valid ? "text-emerald-600" : "text-destructive"}`}>
                      {phonePreview.valid ? `Sanitizado: ${phonePreview.sanitized}` : phonePreview.label}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Objetivo</Label>
                  <Input value={goal} onChange={(e) => setGoal(e.target.value)} />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label>Peso Atual (kg)</Label>
                    <Input type="number" step="0.1" value={currentWeight} onChange={(e) => setCurrentWeight(e.target.value)} />
                  </div>
                  <div>
                    <Label>Meta (kg)</Label>
                    <Input type="number" step="0.1" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} />
                  </div>
                  <div>
                    <Label>Altura (cm)</Label>
                    <Input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Meta Calorias (kcal)</Label>
                    <Input type="number" value={calorieGoal} onChange={(e) => setCalorieGoal(e.target.value)} />
                  </div>
                  <div>
                    <Label>Meta Água (ml)</Label>
                    <Input type="number" value={waterGoalMl} onChange={(e) => setWaterGoalMl(e.target.value)} />
                  </div>
                </div>
                <div className="rounded-lg border p-3 space-y-2.5 bg-muted/20">
                  <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={diabetesTracking}
                      onChange={(e) => setDiabetesTracking(e.target.checked)}
                    />
                    <Activity className="h-4 w-4 text-primary" />
                    Acompanhamento Glicêmico (Diabetes / Resistência à Insulina)
                  </label>
                  {diabetesTracking && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      <div className="col-span-2 sm:col-span-4">
                        <Label className="text-xs">Condição</Label>
                        <select
                          className="w-full h-9 rounded-md border bg-background px-2 text-sm"
                          value={diabetesType}
                          onChange={(e) => setDiabetesType(e.target.value as DiabetesType)}
                        >
                          <option value="tipo_2">Diabetes Tipo 2</option>
                          <option value="tipo_1">Diabetes Tipo 1</option>
                          <option value="pre_diabetes">Pré-diabetes</option>
                          <option value="gestacional">Diabetes Gestacional</option>
                          <option value="resistencia_insulina">Resistência à Insulina</option>
                        </select>
                      </div>
                      <div>
                        <Label className="text-xs">Alvo Mín (mg/dL)</Label>
                        <Input type="number" value={glucoseTargetMin} onChange={(e) => setGlucoseTargetMin(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-xs">Alvo Máx (mg/dL)</Label>
                        <Input type="number" value={glucoseTargetMax} onChange={(e) => setGlucoseTargetMax(e.target.value)} />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs">Última HbA1c (%)</Label>
                        <Input type="number" step="0.1" value={lastHba1c} onChange={(e) => setLastHba1c(e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>
                <Button type="submit" className="w-full">
                  Salvar Paciente
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Lista de pacientes */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visiblePatients.map((p) => {
            const imc = calculateImc(p.currentWeight, p.heightCm);
            return (
              <Card key={p.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{p.fullName}</CardTitle>
                      <CardDescription className="text-xs">{p.goal}</CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={p.lgpdConsent ? "default" : "secondary"} className="text-[10px]">
                        {p.lgpdConsent ? "LGPD OK" : "LGPD Pendente"}
                      </Badge>
                      {p.diabetesTracking && (
                        <Badge className="text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                          Controle Glicêmico
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 p-2.5 rounded-lg">
                    <div>
                      <span className="text-muted-foreground">Peso / IMC</span>
                      <p className="font-semibold">
                        {p.currentWeight} kg ({imc})
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Metas/dia</span>
                      <p className="font-semibold">
                        {p.calorieGoal} kcal · {p.waterGoalMl} ml
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">WhatsApp Sanitizado: </span>
                      <code className="font-mono">{p.phoneSanitized}</code>
                    </div>
                    {isClinicMode && (
                      <div className="col-span-2 pt-1 border-t border-border/50">
                        <span className="text-muted-foreground">Equipe: </span>
                        <span className="font-medium">
                          {db.members
                            .filter((m) => p.careTeamIds?.includes(m.id))
                            .map((m) => `${m.fullName.split(" ").slice(0, 2).join(" ")} (${m.councilType})`)
                            .join(" + ") || db.nutritionistName}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs border rounded-lg px-2.5 py-1.5">
                    <span>
                      Código Portal: <strong>{p.magicCode}</strong>
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      onClick={() => {
                        navigator.clipboard?.writeText(p.magicCode);
                        toast.success(`Código ${p.magicCode} copiado!`);
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 text-xs gap-1" onClick={() => openClinicalModal(p)}>
                      <Stethoscope className="h-3.5 w-3.5" />
                      Anamnese & Medidas
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-xs"
                      onClick={() => {
                        setDemoPatient(p.id);
                        switchDemoRole("paciente");
                      }}
                    >
                      Ver Portal
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Modal Anamnese & Avaliação Física */}
        <Dialog open={Boolean(selectedPatient)} onOpenChange={(open) => !open && setSelectedPatient(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Prontuário: {selectedPatient?.fullName}</DialogTitle>
              <DialogDescription>Anamnese clínica, alergias e avaliação antropométrica completa</DialogDescription>
            </DialogHeader>

            {selectedPatient && anamnesisDraft && (
              <Tabs defaultValue="anamnese">
                <TabsList className="grid grid-cols-2 w-full mb-4">
                  <TabsTrigger value="anamnese">Anamnese Clínica</TabsTrigger>
                  <TabsTrigger value="medidas">Avaliação Física / Medidas</TabsTrigger>
                </TabsList>

                <TabsContent value="anamnese" className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <Label>Alergias</Label>
                      <Input
                        value={anamnesisDraft.allergies}
                        onChange={(e) => setAnamnesisDraft({ ...anamnesisDraft, allergies: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Intolerâncias</Label>
                      <Input
                        value={anamnesisDraft.intolerances}
                        onChange={(e) => setAnamnesisDraft({ ...anamnesisDraft, intolerances: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Patologias</Label>
                      <Input
                        value={anamnesisDraft.pathologies}
                        onChange={(e) => setAnamnesisDraft({ ...anamnesisDraft, pathologies: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Medicações / Suplementos</Label>
                      <Input
                        value={anamnesisDraft.medications}
                        onChange={(e) => setAnamnesisDraft({ ...anamnesisDraft, medications: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Preferências Alimentares & Rotina</Label>
                    <Textarea
                      rows={3}
                      value={anamnesisDraft.routineNotes}
                      onChange={(e) => setAnamnesisDraft({ ...anamnesisDraft, routineNotes: e.target.value })}
                    />
                  </div>
                  <div className="rounded-lg border p-3 bg-muted/20 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="font-semibold flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-primary" />
                        Módulo ControlGlic (Acompanhamento Glicêmico)
                      </span>
                      <p className="text-muted-foreground mt-0.5">
                        {selectedPatient.diabetesTracking
                          ? `Ativo · Alvo ${selectedPatient.glucoseTargetMin ?? 70}–${selectedPatient.glucoseTargetMax ?? 140} mg/dL`
                          : "Desativado para este paciente"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={selectedPatient.diabetesTracking ? "default" : "outline"}
                      onClick={() => {
                        const next = !selectedPatient.diabetesTracking;
                        updatePatientDiabetes(selectedPatient.id, {
                          diabetesTracking: next,
                          diabetesType: selectedPatient.diabetesType || "tipo_2",
                          glucoseTargetMin: selectedPatient.glucoseTargetMin ?? 70,
                          glucoseTargetMax: selectedPatient.glucoseTargetMax ?? 140,
                          lastHba1c: selectedPatient.lastHba1c ?? 6.5,
                        });
                        setSelectedPatient({ ...selectedPatient, diabetesTracking: next });
                        toast.success(next ? "Controle glicêmico ativado!" : "Controle glicêmico desativado.");
                      }}
                    >
                      {selectedPatient.diabetesTracking ? "Ativo (Desativar)" : "Ativar Controle Glicêmico"}
                    </Button>
                  </div>
                  {isClinicMode && (
                    <div className="p-3 rounded-lg border bg-muted/20 space-y-2">
                      <Label className="text-xs">Equipe de Cuidado (Nutricionista + Nutrólogo)</Label>
                      <div className="flex flex-wrap gap-2">
                        {db.members.filter((m) => m.active).map((m) => {
                          const linked = selectedPatient.careTeamIds?.includes(m.id) ?? false;
                          return (
                            <Button
                              key={m.id}
                              type="button"
                              size="sm"
                              variant={linked ? "default" : "outline"}
                              className="h-7 text-xs"
                              onClick={() => {
                                const current = selectedPatient.careTeamIds || [];
                                const next = linked
                                  ? current.filter((id) => id !== m.id)
                                  : [...current, m.id];
                                const primary = next[0] || m.id;
                                updatePatientCareTeam(selectedPatient.id, primary, next);
                                setSelectedPatient({ ...selectedPatient, primaryMemberId: primary, careTeamIds: next });
                                toast.success("Equipe do paciente atualizada!");
                              }}
                            >
                              {m.fullName} ({m.councilType})
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      {selectedPatient.lgpdConsent ? "Termo LGPD aceito pelo paciente" : "Aguardando aceite LGPD no portal"}
                    </span>
                    <Button onClick={handleSaveAnamnesis}>Salvar Anamnese</Button>
                  </div>
                </TabsContent>

                <TabsContent value="medidas" className="space-y-4">
                  <form onSubmit={handleAddEvaluation} className="grid sm:grid-cols-2 gap-3 border p-3 rounded-lg">
                    <div>
                      <Label>Peso (kg)</Label>
                      <Input type="number" step="0.1" value={evalWeight} onChange={(e) => setEvalWeight(e.target.value)} required />
                    </div>
                    <div>
                      <Label>% Gordura Corporal</Label>
                      <Input type="number" step="0.1" placeholder="Ex: 24.5" value={evalFat} onChange={(e) => setEvalFat(e.target.value)} />
                    </div>
                    <div>
                      <Label>Cintura (cm)</Label>
                      <Input type="number" step="0.5" placeholder="Ex: 74" value={evalWaist} onChange={(e) => setEvalWaist(e.target.value)} />
                    </div>
                    <div>
                      <Label>Abdômen (cm)</Label>
                      <Input type="number" step="0.5" placeholder="Ex: 81" value={evalAbdomen} onChange={(e) => setEvalAbdomen(e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                      <Label>Observações da Avaliação</Label>
                      <Input value={evalNotes} onChange={(e) => setEvalNotes(e.target.value)} placeholder="Bioimpedância / dobras cutâneas" />
                    </div>
                    <Button type="submit" className="sm:col-span-2 gap-1.5">
                      <Plus className="h-4 w-4" />
                      Registrar Nova Avaliação
                    </Button>
                  </form>

                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {db.progressEntries
                      .filter((pr) => pr.patientId === selectedPatient.id)
                      .slice()
                      .reverse()
                      .map((entry) => (
                        <div key={entry.id} className="text-xs p-2.5 border rounded-lg flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Scale className="h-3.5 w-3.5 text-primary" />
                            <span>
                              <strong>{entry.date}</strong> · {entry.weightKg} kg (IMC {entry.imc})
                              {entry.bodyFatPct ? ` · ${entry.bodyFatPct}% GC` : ""}
                              {entry.waistCm ? ` · Cintura ${entry.waistCm}cm` : ""}
                            </span>
                          </div>
                          <span className="text-muted-foreground">{entry.notes}</span>
                        </div>
                      ))}
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
