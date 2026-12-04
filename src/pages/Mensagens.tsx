import { useEffect, useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageCircle, Send, Stethoscope, User } from "lucide-react";
import { toast } from "sonner";

export default function Mensagens() {
  const {
    role,
    isClinicMode,
    visiblePatients,
    activePatient,
    activeProfessional,
    db,
    sendClinicalMessage,
    markPatientMessagesRead,
  } = useAppState();

  const isPatient = role === "paciente";
  const [selectedPatientId, setSelectedPatientId] = useState(
    isPatient ? activePatient.id : visiblePatients[0]?.id || db.patients[0]?.id || ""
  );
  const [targetMemberId, setTargetMemberId] = useState(
    activePatient.primaryMemberId || db.members[0]?.id || ""
  );
  const [messageText, setMessageText] = useState("");

  useEffect(() => {
    if (!isPatient && visiblePatients.length > 0 && !visiblePatients.some((p) => p.id === selectedPatientId)) {
      setSelectedPatientId(visiblePatients[0].id);
    }
  }, [isPatient, visiblePatients, selectedPatientId]);

  const currentPatientId = isPatient ? activePatient.id : selectedPatientId;
  const currentPatient = db.patients.find((p) => p.id === currentPatientId) ?? activePatient;

  useEffect(() => {
    markPatientMessagesRead(currentPatientId, isPatient ? "patient" : "professional");
  }, [currentPatientId, isPatient]);

  const thread = db.messages.filter((m) => m.patientId === currentPatientId);

  const availableTeam = db.members.filter(
    (m) =>
      m.active &&
      (!isClinicMode
        ? m.id === db.activeMemberId
        : !currentPatient.careTeamIds?.length || currentPatient.careTeamIds.includes(m.id))
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendClinicalMessage({
      patientId: currentPatientId,
      senderType: isPatient ? "patient" : "professional",
      memberId: isPatient ? targetMemberId : activeProfessional.id,
      body: messageText,
    });
    setMessageText("");
    toast.success("Mensagem enviada!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <MessageCircle className="h-6 w-6 text-primary" />
              Mensagens Clínicas
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPatient
                ? `Canal direto com ${isClinicMode ? "sua equipe clínica" : `${db.nutritionistName} (${db.nutritionistCrn})`}`
                : `Comunicação direta e segura com pacientes · Respondendo como ${activeProfessional.fullName} (${activeProfessional.councilNumber})`}
            </p>
          </div>
        </div>

        <div className={`grid gap-6 ${isPatient ? "max-w-3xl" : "lg:grid-cols-3"}`}>
          {/* Lista de pacientes (apenas visão do profissional) */}
          {!isPatient && (
            <Card className="h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Pacientes</CardTitle>
                <CardDescription className="text-xs">Selecione uma conversa clínica</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {visiblePatients.map((p) => {
                  const unread = db.messages.filter(
                    (m) => m.patientId === p.id && m.senderType === "patient" && !m.read
                  ).length;
                  const lastMsg = db.messages.filter((m) => m.patientId === p.id).slice(-1)[0];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPatientId(p.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        currentPatientId === p.id
                          ? "bg-primary/10 border-primary/50"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{p.fullName}</span>
                        {unread > 0 && <Badge>{unread} nova(s)</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-1">
                        {lastMsg ? lastMsg.body : "Sem mensagens ainda"}
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Thread de conversa */}
          <Card className={isPatient ? "" : "lg:col-span-2"}>
            <CardHeader className="border-b pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    {isPatient
                      ? isClinicMode
                        ? "Equipe de Atendimento"
                        : db.nutritionistName
                      : currentPatient.fullName}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {isPatient
                      ? isClinicMode
                        ? "Escolha com qual profissional da clínica deseja falar"
                        : `${db.nutritionistProfession === "nutrologo" ? "Nutrólogo(a)" : "Nutricionista"} · ${db.nutritionistCrn}${db.nutritionistRqe ? ` · ${db.nutritionistRqe}` : ""}`
                      : currentPatient.goal}
                  </CardDescription>
                </div>

                {isPatient && isClinicMode && availableTeam.length > 0 && (
                  <Select value={targetMemberId} onValueChange={setTargetMemberId}>
                    <SelectTrigger className="w-full sm:w-64 h-8 text-xs">
                      <SelectValue placeholder="Escolha o profissional" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTeam.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.fullName} ({m.professionType === "nutrologo" ? "Nutrólogo" : "Nutri"} · {m.councilNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {thread.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Nenhuma mensagem nesta conversa. Envie a primeira orientação ou dúvida abaixo.
                  </p>
                ) : (
                  thread.map((msg) => {
                    const mine = isPatient
                      ? msg.senderType === "patient"
                      : msg.senderType === "professional";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm space-y-1 ${
                            mine
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted border"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-[11px] opacity-85">
                            {msg.senderType === "professional" ? (
                              <Stethoscope className="h-3 w-3" />
                            ) : (
                              <User className="h-3 w-3" />
                            )}
                            <span className="font-semibold">{msg.senderName}</span>
                            {msg.senderCouncil && <span>({msg.senderCouncil})</span>}
                          </div>
                          <p>{msg.body}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground mt-1 px-1">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t">
                <Input
                  placeholder={
                    isPatient
                      ? "Escreva sua dúvida sobre o plano, substituições ou exames..."
                      : `Responder para ${currentPatient.fullName}...`
                  }
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                />
                <Button type="submit" className="gap-1.5 shrink-0">
                  <Send className="h-4 w-4" />
                  Enviar
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
