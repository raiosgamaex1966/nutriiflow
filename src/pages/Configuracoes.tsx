import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RotateCcw, Settings, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { ProfessionType } from "@/types/nutriflow";

export default function Configuracoes() {
  const { db, isClinicMode, updateWorkspaceSettings, resetDemoData } = useAppState();
  const [workspaceName, setWorkspaceName] = useState(db.workspaceName);
  const [nutritionistName, setNutritionistName] = useState(db.nutritionistName);
  const [professionType, setProfessionType] = useState<ProfessionType>(db.nutritionistProfession);
  const [councilNumber, setCouncilNumber] = useState(db.nutritionistCrn);
  const [rqe, setRqe] = useState(db.nutritionistRqe || "");
  const [lgpdPolicyText, setLgpdPolicyText] = useState(db.lgpdPolicyText);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWorkspaceSettings({
      workspaceName,
      nutritionistName,
      nutritionistProfession: professionType,
      nutritionistCouncilType: professionType === "nutrologo" ? "CRM" : "CRN",
      nutritionistCrn: councilNumber,
      nutritionistRqe: professionType === "nutrologo" ? rqe : "",
      lgpdPolicyText,
    });
    toast.success("Configurações da clínica e conselho profissional atualizados!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Settings className="h-6 w-6 text-primary" />
              Configurações do Workspace & LGPD
            </h1>
            <p className="text-sm text-muted-foreground">
              Dados profissionais (CRN / CRM) exibidos no Portal do Paciente, PDFs e consentimento LGPD
            </p>
          </div>
          <Badge variant={isClinicMode ? "default" : "secondary"}>
            {isClinicMode ? "Modo Clínica Multi-Profissional Ativo" : "Modo Profissional Solo"}
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Identidade Clínica & Conselho Profissional</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label>Nome da Clínica / Consultório</Label>
                <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Profissional Responsável</Label>
                  <Input value={nutritionistName} onChange={(e) => setNutritionistName(e.target.value)} />
                </div>
                <div>
                  <Label>Atuação</Label>
                  <Select value={professionType} onValueChange={(v) => setProfessionType(v as ProfessionType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nutricionista">Nutricionista (CRN)</SelectItem>
                      <SelectItem value="nutrologo">Nutrólogo(a) (CRM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Registro no Conselho ({professionType === "nutrologo" ? "CRM" : "CRN"})</Label>
                  <Input
                    placeholder={professionType === "nutrologo" ? "CRM-SP 145820" : "CRN-3 48291"}
                    value={councilNumber}
                    onChange={(e) => setCouncilNumber(e.target.value)}
                  />
                </div>
                {professionType === "nutrologo" && (
                  <div>
                    <Label>RQE (Opcional)</Label>
                    <Input placeholder="Ex: RQE 62910" value={rqe} onChange={(e) => setRqe(e.target.value)} />
                  </div>
                )}
              </div>
              <div>
                <Label className="flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Texto de Consentimento LGPD exibido ao Paciente
                </Label>
                <Textarea rows={4} value={lgpdPolicyText} onChange={(e) => setLgpdPolicyText(e.target.value)} />
              </div>
              <div className="flex flex-wrap gap-3 justify-between pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetDemoData();
                    toast.info("Dados de demonstração restaurados!");
                  }}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restaurar Dados Demo
                </Button>
                <Button type="submit">Salvar Alterações</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
