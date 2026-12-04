import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { KeyRound, Leaf, ShieldCheck, Stethoscope, UserCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import type { ProfessionType } from "@/types/nutriflow";

export default function Auth() {
  const { signIn, signUp, enterDemoMode, loginWithMagicCode } = useAppState();
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [professionType, setProfessionType] = useState<ProfessionType>("nutricionista");
  const [councilNumber, setCouncilNumber] = useState("");
  const [rqe, setRqe] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [magicCode, setMagicCode] = useState("CAMILA-2026");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await signIn(loginEmail, loginPassword);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Login realizado!");
    navigate("/dashboard");
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const councilType = professionType === "nutrologo" ? "CRM" : "CRN";
    const { error } = await signUp(
      signupEmail,
      signupPassword,
      signupName,
      workspaceName,
      professionType,
      councilType,
      councilNumber,
      rqe
    );
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Workspace criado! Verifique seu e-mail.");
  };

  const handlePatientMagic = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginWithMagicCode(magicCode)) {
      toast.success("Bem-vindo(a) ao Portal do Paciente!");
      navigate("/dashboard");
    } else {
      toast.error("Código inválido. Tente CAMILA-2026, RAFAEL-2026 ou JULIANA-2026.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-center gap-2.5 cursor-pointer" onClick={() => navigate("/")}>
          <div className="p-2 rounded-xl bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">RCS Prime NutriFlow</span>
        </div>

        {!isSupabaseConfigured && (
          <Alert>
            <AlertDescription className="text-xs">
              Ambiente sem chaves <code>.env</code> do Supabase conectadas. Use o acesso rápido ao{" "}
              <strong>Portal do Paciente por código</strong> ou o <strong>Modo Demonstração</strong> abaixo.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Acessar Plataforma</CardTitle>
            <CardDescription>Entre como clínica/nutricionista ou use seu código de paciente</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="paciente">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="paciente">Paciente</TabsTrigger>
                <TabsTrigger value="login">Nutri Login</TabsTrigger>
                <TabsTrigger value="signup">Criar Conta</TabsTrigger>
              </TabsList>

              <TabsContent value="paciente">
                <form onSubmit={handlePatientMagic} className="space-y-3">
                  <div>
                    <Label>Código de Acesso (recebido no WhatsApp)</Label>
                    <Input
                      placeholder="Ex: CAMILA-2026"
                      value={magicCode}
                      onChange={(e) => setMagicCode(e.target.value)}
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Códigos demo disponíveis: <code>CAMILA-2026</code>, <code>RAFAEL-2026</code>,{" "}
                      <code>JULIANA-2026</code>
                    </p>
                  </div>
                  <Button type="submit" className="w-full gap-1.5">
                    <KeyRound className="h-4 w-4" />
                    Entrar no Portal do Paciente
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <Label>E-mail</Label>
                    <Input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Senha</Label>
                    <Input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" className="w-full">
                    Entrar
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-3">
                  <div>
                    <Label>Seu Nome</Label>
                    <Input value={signupName} onChange={(e) => setSignupName(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Nome da Clínica / Consultório</Label>
                    <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} required />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Perfil Profissional</Label>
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
                    <div>
                      <Label>{professionType === "nutrologo" ? "CRM" : "CRN"}</Label>
                      <Input
                        placeholder={professionType === "nutrologo" ? "CRM-SP 145820" : "CRN-3 48291"}
                        value={councilNumber}
                        onChange={(e) => setCouncilNumber(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  {professionType === "nutrologo" && (
                    <div>
                      <Label>RQE (Opcional)</Label>
                      <Input placeholder="Ex: RQE 62910" value={rqe} onChange={(e) => setRqe(e.target.value)} />
                    </div>
                  )}
                  <div>
                    <Label>E-mail</Label>
                    <Input type="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Senha (mín. 6 caracteres)</Label>
                    <Input type="password" minLength={6} value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" className="w-full">
                    Criar meu Workspace
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Demo buttons */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Acesso Instantâneo ao Modo Demonstração</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1"
              onClick={() => {
                enterDemoMode("nutricionista");
                navigate("/dashboard");
              }}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              Nutri
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1"
              onClick={() => {
                enterDemoMode("paciente");
                navigate("/dashboard");
              }}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Paciente
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1"
              onClick={() => {
                enterDemoMode("super_admin");
                navigate("/dashboard");
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
