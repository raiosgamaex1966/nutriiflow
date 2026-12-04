import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, ShieldCheck, Stethoscope, UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { CouncilType, ProfessionType } from "@/types/nutriflow";

export default function EquipeClinica() {
  const { db, isClinicMode, addClinicMember, toggleMemberActive, setActiveMember } = useAppState();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [professionType, setProfessionType] = useState<ProfessionType>("nutrologo");
  const [councilNumber, setCouncilNumber] = useState("");
  const [rqe, setRqe] = useState("");
  const [isClinicAdmin, setIsClinicAdmin] = useState(false);

  const councilType: CouncilType = professionType === "nutrologo" ? "CRM" : "CRN";

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !councilNumber.trim()) return;
    addClinicMember({
      fullName: fullName.trim(),
      email: email.trim() || "equipe@rcsprime.com.br",
      professionType,
      councilType,
      councilNumber: councilNumber.trim(),
      rqe: professionType === "nutrologo" ? rqe.trim() : undefined,
      isClinicAdmin,
    });
    setFullName("");
    setEmail("");
    setCouncilNumber("");
    setRqe("");
    toast.success("Profissional adicionado à equipe da clínica!");
  };

  if (!isClinicMode) {
    return (
      <DashboardLayout>
        <Card className="max-w-xl mx-auto mt-10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Modo Clínica não habilitado
            </CardTitle>
            <CardDescription>
              Este workspace está operando no <strong>Modo Profissional Solo</strong> (interface simplificada).
              Solicite ao Super Admin a ativação do botão <strong>Modo Clínica</strong> no Painel Super Admin para gerenciar múltiplos Nutricionistas e Nutrólogos.
            </CardDescription>
          </CardHeader>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            Equipe da Clínica (Nutricionistas & Nutrólogos)
          </h1>
          <p className="text-sm text-muted-foreground">
            Recurso habilitado pelo Super Admin · Cadastre profissionais com CRN ou CRM/RQE e atue de forma integrada
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-3">
            {db.members.map((m) => {
              const isCurrent = db.activeMemberId === m.id;
              const patientCount = db.patients.filter(
                (p) => p.primaryMemberId === m.id || p.careTeamIds?.includes(m.id)
              ).length;

              return (
                <Card key={m.id} className={isCurrent ? "border-primary/60" : ""}>
                  <CardContent className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-primary" />
                        <span className="font-semibold">{m.fullName}</span>
                        <Badge variant={m.professionType === "nutrologo" ? "default" : "secondary"}>
                          {m.professionType === "nutrologo" ? "Nutrólogo(a)" : "Nutricionista"}
                        </Badge>
                        {m.isClinicAdmin && (
                          <Badge variant="outline" className="gap-1 text-xs">
                            <ShieldCheck className="h-3 w-3" /> Gestor Clínica
                          </Badge>
                        )}
                        {isCurrent && <Badge variant="outline">Operando Agora</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Conselho: <strong>{m.councilNumber}</strong>
                        {m.rqe ? ` · ${m.rqe}` : ""} · {m.email} · {patientCount} paciente(s) vinculados
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isCurrent && m.active && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setActiveMember(m.id);
                            toast.success(`Agora operando como ${m.fullName} (${m.councilNumber})`);
                          }}
                        >
                          Assumir Sessão
                        </Button>
                      )}
                      <Switch checked={m.active} onCheckedChange={() => toggleMemberActive(m.id)} />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-primary" />
                Adicionar Profissional
              </CardTitle>
              <CardDescription>Selecione o conselho correspondente (CRN ou CRM)</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddMember} className="space-y-3">
                <div>
                  <Label>Nome Completo</Label>
                  <Input placeholder="Ex: Dr. Lucas Andrade" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input type="email" placeholder="lucas@clinica.com.br" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <Label>Especialidade / Perfil</Label>
                  <Select value={professionType} onValueChange={(v) => setProfessionType(v as ProfessionType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nutricionista">Nutricionista (Conselho CRN)</SelectItem>
                      <SelectItem value="nutrologo">Nutrólogo(a) Médico (Conselho CRM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Número do {councilType}</Label>
                  <Input
                    placeholder={councilType === "CRM" ? "Ex: CRM-SP 184220" : "Ex: CRN-3 55890"}
                    value={councilNumber}
                    onChange={(e) => setCouncilNumber(e.target.value)}
                    required
                  />
                </div>
                {professionType === "nutrologo" && (
                  <div>
                    <Label>RQE (Opcional)</Label>
                    <Input placeholder="Ex: RQE 74110" value={rqe} onChange={(e) => setRqe(e.target.value)} />
                  </div>
                )}
                <label className="flex items-center justify-between p-2.5 border rounded-lg text-xs">
                  <span>Permissão de Gestor da Clínica</span>
                  <Switch checked={isClinicAdmin} onCheckedChange={setIsClinicAdmin} />
                </label>
                <Button type="submit" className="w-full">
                  Adicionar à Clínica
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
