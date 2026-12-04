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
import { CalendarDays, Check, MessageSquare, Plus, Video, MapPin, X } from "lucide-react";
import { toast } from "sonner";

export default function Agenda() {
  const { db, isClinicMode, activeProfessional, addAppointment, updateAppointmentStatus } = useAppState();
  const [patientId, setPatientId] = useState(db.patients[0]?.id || "");
  const [memberId, setMemberId] = useState(activeProfessional.id);
  const [filterMemberId, setFilterMemberId] = useState("all");
  const [title, setTitle] = useState("Consulta de Retorno");
  const [dateTime, setDateTime] = useState("2026-12-10T14:00");
  const [modality, setModality] = useState<"online" | "presencial">("online");
  const [notes, setNotes] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = db.patients.find((p) => p.id === patientId);
    if (!patient) return;
    const assignedMember = db.members.find((m) => m.id === memberId) ?? activeProfessional;
    addAppointment({
      patientId: patient.id,
      patientName: patient.fullName,
      memberId: isClinicMode ? assignedMember.id : undefined,
      memberName: isClinicMode ? `${assignedMember.fullName} (${assignedMember.councilNumber})` : undefined,
      title,
      dateTime,
      durationMin: 45,
      modality,
      status: "scheduled",
      notes,
    });
    setNotes("");
    toast.success("Consulta agendada! Gatilho automático de WhatsApp disparado conforme configuração.");
  };

  const visibleAppointments =
    isClinicMode && filterMemberId !== "all"
      ? db.appointments.filter((a) => !a.memberId || a.memberId === filterMemberId)
      : db.appointments;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <CalendarDays className="h-6 w-6 text-primary" />
              Agenda de Consultas
            </h1>
            <p className="text-sm text-muted-foreground">
              Agendamentos presenciais e online integrados ao gatilho automático do WhatsApp
            </p>
          </div>
          {isClinicMode && (
            <Select value={filterMemberId} onValueChange={setFilterMemberId}>
              <SelectTrigger className="w-60">
                <SelectValue placeholder="Filtrar profissional" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os profissionais</SelectItem>
                {db.members.filter((m) => m.active).map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.fullName} ({m.councilType})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-3">
            {visibleAppointments.map((apt) => (
              <Card key={apt.id}>
                <CardContent className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{apt.patientName}</span>
                      <Badge variant={apt.status === "confirmed" ? "default" : apt.status === "canceled" ? "destructive" : "secondary"}>
                        {apt.status === "confirmed"
                          ? "Confirmada"
                          : apt.status === "completed"
                          ? "Concluída"
                          : apt.status === "canceled"
                          ? "Cancelada"
                          : "Agendada"}
                      </Badge>
                      <Badge variant="outline" className="gap-1 text-xs">
                        {apt.modality === "online" ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                        {apt.modality}
                      </Badge>
                      {apt.whatsappNotified && (
                        <Badge variant="outline" className="text-emerald-600 border-emerald-500/40 gap-1 text-xs">
                          <MessageSquare className="h-3 w-3" /> WhatsApp enviado
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm">{apt.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {apt.dateTime.replace("T", " às ")} · {apt.durationMin} min
                      {isClinicMode && apt.memberName ? ` · ${apt.memberName}` : ""}
                      {apt.notes ? ` · ${apt.notes}` : ""}
                    </p>
                  </div>

                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateAppointmentStatus(apt.id, "confirmed");
                        toast.success("Consulta confirmada!");
                      }}
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Confirmar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => updateAppointmentStatus(apt.id, "canceled")}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Agendar Nova Consulta</CardTitle>
              <CardDescription>Notifica automaticamente via WhatsApp se o gatilho estiver ativo</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-3">
                <div>
                  <Label>Paciente</Label>
                  <Select value={patientId} onValueChange={setPatientId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {db.patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {isClinicMode && (
                  <div>
                    <Label>Profissional Responsável</Label>
                    <Select value={memberId} onValueChange={setMemberId}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {db.members.filter((m) => m.active).map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.fullName} ({m.councilNumber})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label>Tipo / Título</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div>
                  <Label>Data e Horário</Label>
                  <Input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} required />
                </div>
                <div>
                  <Label>Modalidade</Label>
                  <Select value={modality} onValueChange={(v) => setModality(v as "online" | "presencial")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online (Teleconsulta)</SelectItem>
                      <SelectItem value="presencial">Presencial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Observações</Label>
                  <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bioimpedância / exames" />
                </div>
                <Button type="submit" className="w-full gap-1.5">
                  <Plus className="h-4 w-4" />
                  Agendar Consulta
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
