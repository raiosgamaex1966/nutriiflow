import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MessageSquare,
  Pause,
  Phone,
  Play,
  Plus,
  QrCode,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { calculateBulkEtaSeconds, formatDuration, resolveSpintax } from "@/lib/phone";
import { toast } from "sonner";

export default function CentralWhatsApp() {
  const {
    db,
    updateAntiBan,
    updateWhatsAppIntegration,
    createWhatsAppPhone,
    setWhatsAppPhoneStatus,
    deleteWhatsAppPhone,
    toggleTrigger,
    updateTriggerTemplate,
    enqueueWhatsAppDispatch,
    resendWhatsAppLog,
  } = useAppState();

  const [newPhoneModal, setNewPhoneModal] = useState(false);
  const [newPhoneName, setNewPhoneName] = useState("");
  const [qrModalId, setQrModalId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>(db.patients.map((p) => p.id));
  const [campaignText, setCampaignText] = useState(
    "{Oi|Olá|Tudo bem}, {{nome}}! Passando para lembrar da sua meta de {{meta_agua}} ml de água hoje na {{workspace}}."
  );

  const etaSec = calculateBulkEtaSeconds(
    selectedIds.length,
    db.antiBan.minDelaySec,
    db.antiBan.maxDelaySec,
    db.antiBan.batchSize,
    db.antiBan.batchPauseSec
  );

  const togglePatient = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSendCampaign = () => {
    if (selectedIds.length === 0) {
      toast.error("Selecione pelo menos 1 paciente.");
      return;
    }
    const { sent, blocked } = enqueueWhatsAppDispatch(selectedIds, campaignText);
    toast.success(`Fila processada: ${sent} enviados, ${blocked} bloqueados pela proteção Anti-Ban.`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              Central WhatsApp & Proteção Anti-Ban
            </h1>
            <p className="text-sm text-muted-foreground">
              Evolution API (somente leitura ou QR Code simplificado), Meta Cloud API, fila de disparos e 7 camadas Anti-Ban
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={db.whatsappIntegration.connectionStatus === "connected" ? "default" : "secondary"}>
              {db.whatsappIntegration.connectionStatus === "connected" ? "Instância Conectada" : "QR Code Pendente"}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateWhatsAppIntegration({ queuePaused: !db.whatsappIntegration.queuePaused })}
              className="gap-1.5"
            >
              {db.whatsappIntegration.queuePaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {db.whatsappIntegration.queuePaused ? "Retomar Fila" : "Pausar Fila"}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="conexao">
          <TabsList className="flex flex-wrap h-auto">
            <TabsTrigger value="conexao">Conectar Telefone (QR Code)</TabsTrigger>
            <TabsTrigger value="antiban">Anti-Ban 7 Camadas</TabsTrigger>
            <TabsTrigger value="disparos">Disparos & Fila</TabsTrigger>
            <TabsTrigger value="eventos">Eventos & Auditoria</TabsTrigger>
          </TabsList>

          {/* TAB 1: Anti-Ban 7 Camadas */}
          <TabsContent value="antiban" className="mt-4 space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    Motor Anti-Ban de 7 Camadas
                  </CardTitle>
                  <CardDescription>
                    Simula comportamento humano e protege sua instância contra bloqueios do WhatsApp
                  </CardDescription>
                </div>
                <Switch
                  checked={db.antiBan.enabled}
                  onCheckedChange={(checked) => updateAntiBan({ enabled: checked })}
                />
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label>2. Delay Mínimo (2–60s)</Label>
                  <Input
                    type="number"
                    min={2}
                    max={60}
                    value={db.antiBan.minDelaySec}
                    onChange={(e) => updateAntiBan({ minDelaySec: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>2. Delay Máximo (min–120s)</Label>
                  <Input
                    type="number"
                    min={db.antiBan.minDelaySec}
                    max={120}
                    value={db.antiBan.maxDelaySec}
                    onChange={(e) => updateAntiBan({ maxDelaySec: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>3. Tamanho do Lote (3–50)</Label>
                  <Input
                    type="number"
                    min={3}
                    max={50}
                    value={db.antiBan.batchSize}
                    onChange={(e) => updateAntiBan({ batchSize: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>3. Pausa entre Lotes (10–300s)</Label>
                  <Input
                    type="number"
                    min={10}
                    max={300}
                    value={db.antiBan.batchPauseSec}
                    onChange={(e) => updateAntiBan({ batchPauseSec: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>4. Limite por Hora (atual: {db.antiBan.hourlyUsed})</Label>
                  <Input
                    type="number"
                    min={5}
                    max={200}
                    value={db.antiBan.hourlyLimit}
                    onChange={(e) => updateAntiBan({ hourlyLimit: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>4. Limite 24h (atual: {db.antiBan.dailyUsed})</Label>
                  <Input
                    type="number"
                    min={db.antiBan.hourlyLimit}
                    max={1000}
                    value={db.antiBan.dailyLimit}
                    onChange={(e) => updateAntiBan({ dailyLimit: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>5. Descanso Início (BRT 0–23h)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    value={db.antiBan.quietStartHour}
                    onChange={(e) => updateAntiBan({ quietStartHour: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>5. Descanso Fim (BRT 0–23h)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    value={db.antiBan.quietEndHour}
                    onChange={(e) => updateAntiBan({ quietEndHour: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>6. Janela Anti-Duplicidade (0–168h)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={168}
                    value={db.antiBan.antiDuplicityHours}
                    onChange={(e) => updateAntiBan({ antiDuplicityHours: Number(e.target.value) })}
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3 grid sm:grid-cols-3 gap-3 pt-2 border-t">
                  <label className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="text-sm">5. Respeitar horário de descanso</span>
                    <Switch
                      checked={db.antiBan.quietHoursEnabled}
                      onCheckedChange={(v) => updateAntiBan({ quietHoursEnabled: v })}
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="text-sm">7. Simular "digitando..."</span>
                    <Switch
                      checked={db.antiBan.simulateTyping}
                      onCheckedChange={(v) => updateAntiBan({ simulateTyping: v })}
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="text-sm">7. Variações Spintax ativas</span>
                    <Switch
                      checked={db.antiBan.spintaxEnabled}
                      onCheckedChange={(v) => updateAntiBan({ spintaxEnabled: v })}
                    />
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: Disparos & Fila */}
          <TabsContent value="disparos" className="mt-4 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Disparo em Fila com Spintax</CardTitle>
                <CardDescription>
                  Variáveis: <code>{"{{nome}}"}</code>, <code>{"{{meta_agua}}"}</code>, <code>{"{{calorias}}"}</code>,{" "}
                  <code>{"{{codigo}}"}</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Destinatários ({selectedIds.length} selecionados)</Label>
                  <div className="space-y-1.5 border rounded-lg p-2.5">
                    {db.patients.map((p) => (
                      <label key={p.id} className="flex items-center justify-between text-sm cursor-pointer">
                        <div className="flex items-center gap-2">
                          <Checkbox checked={selectedIds.includes(p.id)} onCheckedChange={() => togglePatient(p.id)} />
                          <span>{p.fullName}</span>
                        </div>
                        <code className="text-xs text-muted-foreground">{p.phoneSanitized}</code>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Mensagem (suporta Spintax)</Label>
                  <Textarea rows={4} value={campaignText} onChange={(e) => setCampaignText(e.target.value)} />
                  <p className="text-xs text-muted-foreground mt-1">
                    Prévia Spintax: <em>{resolveSpintax(campaignText).replace("{{nome}}", "Camila")}</em>
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-muted/50">
                  <span>ETA estimado com Anti-Ban:</span>
                  <strong>{formatDuration(etaSec)}</strong>
                </div>

                <Button onClick={handleSendCampaign} className="w-full gap-2">
                  <Send className="h-4 w-4" />
                  Executar Disparo Protegido
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Auditoria Recente</CardTitle>
                <CardDescription>Bloqueios Anti-Ban e entregas confirmadas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 max-h-[420px] overflow-y-auto">
                {db.whatsappLogs.map((log) => (
                  <div key={log.id} className="p-3 border rounded-lg space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm">{log.patientName}</span>
                      <Badge variant={log.status === "sent" ? "default" : log.status === "blocked_antiban" ? "destructive" : "secondary"}>
                        {log.status === "sent"
                          ? "Enviado"
                          : log.status === "blocked_antiban"
                          ? "Bloq. Anti-Ban"
                          : log.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{log.message}</p>
                    {log.reason && (
                      <p className="text-xs text-amber-600 flex items-center gap-1">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        {log.reason}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-muted-foreground">
                        {log.phoneSanitized} · {log.timestamp}
                      </span>
                      {log.status !== "sent" && (
                        <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => resendWhatsAppLog(log.id)}>
                          <RefreshCw className="h-3 w-3 mr-1" /> Reenviar
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: Conexão 1-Clique por Telefone + QR Code (estilo Organiza-AI) */}
          <TabsContent value="conexao" className="mt-4 space-y-4">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-primary" />
                    Conexão Direta do seu WhatsApp
                  </CardTitle>
                  <CardDescription>
                    Sem precisar configurar Evolution API, URLs ou chaves — basta dar um nome e escanear o QR Code com seu celular
                  </CardDescription>
                </div>
                <Button size="sm" className="gap-1.5 w-fit" onClick={() => setNewPhoneModal(true)}>
                  <Plus className="h-4 w-4" />
                  Conectar Novo Telefone
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {db.whatsappIntegration.instances.length === 0 ? (
                  <div className="py-10 text-center border border-dashed rounded-xl space-y-3">
                    <QrCode className="h-10 w-10 text-muted-foreground mx-auto" />
                    <p className="text-sm text-muted-foreground">
                      Nenhum telefone conectado ainda. Clique em <strong>Conectar Novo Telefone</strong> para gerar seu QR Code.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {db.whatsappIntegration.instances.map((inst) => (
                      <div key={inst.id} className="p-4 rounded-xl border flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm">{inst.name}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Phone className="h-3 w-3" />
                              {inst.phone || "Aguardando leitura do QR Code"}
                            </p>
                          </div>
                          <Badge variant={inst.status === "connected" ? "default" : "secondary"} className="gap-1">
                            {inst.status === "connected" ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                            {inst.status === "connected" ? "Conectado" : inst.status === "connecting" ? "Aguardando QR" : "Desconectado"}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t">
                          {inst.status !== "connected" ? (
                            <Button
                              size="sm"
                              className="h-8 text-xs gap-1.5"
                              onClick={() => setQrModalId(inst.id)}
                            >
                              <QrCode className="h-3.5 w-3.5" />
                              Ler QR Code
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs"
                              onClick={() => {
                                setWhatsAppPhoneStatus(inst.id, "disconnected");
                                toast.info(`${inst.name} desconectado.`);
                              }}
                            >
                              Desconectar
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs text-destructive ml-auto"
                            onClick={() => {
                              deleteWhatsAppPhone(inst.id);
                              toast.info("Conexão removida.");
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Remover
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-muted-foreground pt-2">
                  Infraestrutura gerenciada automaticamente pelo SaaS (webhook e servidor Evolution configurados nos Secrets do Supabase pelo Super Admin).
                </p>
              </CardContent>
            </Card>

            {/* Modal Criar Conexão */}
            <Dialog open={newPhoneModal} onOpenChange={setNewPhoneModal}>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Conectar seu WhatsApp</DialogTitle>
                  <DialogDescription>Informe apenas um nome para identificar este número</DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPhoneName.trim()) return;
                    const newId = createWhatsAppPhone(newPhoneName);
                    setNewPhoneName("");
                    setNewPhoneModal(false);
                    setQrModalId(newId);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <Label>Nome da Conexão</Label>
                    <Input
                      placeholder="Ex: WhatsApp Dra. Sofia / Recepção"
                      value={newPhoneName}
                      onChange={(e) => setNewPhoneName(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full gap-1.5">
                    <QrCode className="h-4 w-4" />
                    Gerar QR Code
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            {/* Modal Leitura do QR Code */}
            <Dialog open={Boolean(qrModalId)} onOpenChange={(o) => !o && setQrModalId(null)}>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Escaneie o QR Code</DialogTitle>
                  <DialogDescription>
                    Abra o WhatsApp no seu celular &gt; Aparelhos Conectados &gt; Conectar aparelho
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-center py-4 space-y-4">
                  <div className="w-48 h-48 rounded-xl border-2 border-dashed border-primary/50 flex flex-col items-center justify-center bg-muted/30 p-4 text-center">
                    <QrCode className="h-24 w-24 text-primary mb-2" />
                    <span className="text-[11px] text-muted-foreground">
                      QR Code ativo (polling automático em produção)
                    </span>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => {
                      if (!qrModalId) return;
                      setWhatsAppPhoneStatus(qrModalId, "connected", "+55 (11) 99888-7766");
                      setQrModalId(null);
                      toast.success("Telefone conectado com sucesso! Pronto para enviar e responder pacientes.");
                    }}
                  >
                    Simular Leitura Concluída (Demo)
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* TAB 4: Eventos automáticos */}
          <TabsContent value="eventos" className="mt-4 grid gap-4 md:grid-cols-2">
            {db.triggers.map((trig) => (
              <Card key={trig.key}>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm">{trig.label}</CardTitle>
                    <CardDescription className="text-xs">{trig.description}</CardDescription>
                  </div>
                  <Switch checked={trig.enabled} onCheckedChange={() => toggleTrigger(trig.key)} />
                </CardHeader>
                <CardContent>
                  <Textarea
                    rows={3}
                    value={trig.template}
                    onChange={(e) => updateTriggerTemplate(trig.key, e.target.value)}
                    className="text-xs"
                  />
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
