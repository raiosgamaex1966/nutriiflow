import { useState } from "react";
import { useAppState, type SimulationStepResult } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, Bot, BookOpen, Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function FluxoWhatsAppIA() {
  const { db, updateAIConfig, addKnowledgeArticle, removeKnowledgeArticle, simulateInboundWhatsAppAI } =
    useAppState();

  // Simulador ao vivo
  const [senderPhone, setSenderPhone] = useState(db.patients[0]?.phoneSanitized || "5511998765432");
  const [isGroup, setIsGroup] = useState(false);
  const [mediaType, setMediaType] = useState<"texto" | "foto" | "audio">("foto");
  const [simMessage, setSimMessage] = useState("Almocei 120g de frango grelhado, arroz integral, feijão e salada de brócolis");
  const [simResult, setSimResult] = useState<{ steps: SimulationStepResult[]; aiReply: string } | null>(null);

  // Novo artigo KB
  const [kbTitle, setKbTitle] = useState("");
  const [kbCat, setKbCat] = useState("Regras Clínicas");
  const [kbContent, setKbContent] = useState("");

  const handleRunSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    const res = simulateInboundWhatsAppAI({
      senderPhone,
      isGroup,
      mediaType,
      content: simMessage,
    });
    setSimResult({ steps: res.steps, aiReply: res.aiReply });
    toast.success("Simulação dos 5 Nós executada!");
  };

  const handleAddKb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbTitle.trim() || !kbContent.trim()) return;
    addKnowledgeArticle({ title: kbTitle.trim(), category: kbCat, content: kbContent.trim() });
    setKbTitle("");
    setKbContent("");
    toast.success("Artigo adicionado à Base de Conhecimento!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            Fluxo WhatsApp IA (5 Nós) & Simulador ao Vivo
          </h1>
          <p className="text-sm text-muted-foreground">
            Webhook <code>MESSAGES_UPSERT</code>: interpreta foto, áudio e texto, consulta sua Base de Conhecimento e registra no diário
          </p>
        </div>

        {/* Diagrama dos 5 Nós */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Arquitetura do Pipeline (5 Nós)</CardTitle>
            <CardDescription className="text-xs truncate">
              Webhook URL: <code>{db.whatsappIntegration.webhookUrl}</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            {[
              "1. Recepção & Filtro",
              "2. Identificação (+55)",
              "3. Mídia & Texto",
              "4. Agente OpenAI",
              "5. Registro & Envio",
            ].map((node, i, arr) => (
              <div key={node} className="flex items-center gap-2">
                <Badge variant="secondary" className="py-1.5 px-3">
                  {node}
                </Badge>
                {i < arr.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Simulador ao vivo */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Simulador ao Vivo (sem disparo externo)</CardTitle>
              <CardDescription>Teste exatamente como o webhook processa uma mensagem do paciente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleRunSimulation} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Remetente (Paciente)</Label>
                    <Select value={senderPhone} onValueChange={setSenderPhone}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {db.patients.map((p) => (
                          <SelectItem key={p.id} value={p.phoneSanitized}>
                            {p.fullName} ({p.phoneSanitized})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Tipo de Mídia</Label>
                    <Select value={mediaType} onValueChange={(v) => setMediaType(v as typeof mediaType)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="foto">Foto do Prato</SelectItem>
                        <SelectItem value="audio">Áudio Transcrito</SelectItem>
                        <SelectItem value="texto">Mensagem de Texto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <label className="flex items-center justify-between p-2.5 border rounded-lg text-xs">
                  <span>Simular mensagem de grupo (@g.us) para testar Nó 1</span>
                  <Switch checked={isGroup} onCheckedChange={setIsGroup} />
                </label>

                <div>
                  <Label>Conteúdo / Legenda / Transcrição</Label>
                  <Textarea rows={3} value={simMessage} onChange={(e) => setSimMessage(e.target.value)} />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Dica: mencione "500ml de água" para testar registro automático de hidratação!
                  </p>
                </div>

                <Button type="submit" className="w-full gap-1.5">
                  <Play className="h-4 w-4" />
                  Executar Fluxo nos 5 Nós
                </Button>
              </form>

              {simResult && (
                <div className="space-y-2.5 pt-2 border-t">
                  {simResult.steps.map((s) => (
                    <div key={s.node} className="p-2.5 rounded-lg border bg-muted/30 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span>{s.node}</span>
                        <Badge variant={s.status === "filtered" ? "destructive" : "default"} className="text-[10px]">
                          {s.status}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mt-1">{s.detail}</p>
                    </div>
                  ))}
                  <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-xs">
                    <p className="font-semibold text-primary mb-1">Resposta gerada no WhatsApp:</p>
                    <p>{simResult.aiReply}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Configuração OpenAI + Base de Conhecimento */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Agente OpenAI do Workspace</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Nome do Agente</Label>
                    <Input
                      value={db.aiConfig.agentName}
                      onChange={(e) => updateAIConfig({ agentName: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Modelo</Label>
                    <Select
                      value={db.aiConfig.model}
                      onValueChange={(v) => updateAIConfig({ model: v as typeof db.aiConfig.model })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4o-mini">gpt-4o-mini (Recomendado)</SelectItem>
                        <SelectItem value="gpt-4.1-mini">gpt-4.1-mini</SelectItem>
                        <SelectItem value="gpt-4o">gpt-4o</SelectItem>
                        <SelectItem value="gpt-4.1">gpt-4.1</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>System Prompt Clínico</Label>
                  <Textarea
                    rows={3}
                    value={db.aiConfig.systemPrompt}
                    onChange={(e) => updateAIConfig({ systemPrompt: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Base de Conhecimento Nutricional ({db.aiConfig.knowledgeBase.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {db.aiConfig.knowledgeBase.map((art) => (
                  <div key={art.id} className="p-2.5 border rounded-lg flex items-start justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold">
                        {art.title} <span className="text-muted-foreground font-normal">({art.category})</span>
                      </p>
                      <p className="text-muted-foreground mt-0.5">{art.content}</p>
                    </div>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => removeKnowledgeArticle(art.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}

                <form onSubmit={handleAddKb} className="space-y-2 pt-2 border-t">
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Título do protocolo" value={kbTitle} onChange={(e) => setKbTitle(e.target.value)} />
                    <Input placeholder="Categoria" value={kbCat} onChange={(e) => setKbCat(e.target.value)} />
                  </div>
                  <Textarea rows={2} placeholder="Regra ou equivalência nutricional..." value={kbContent} onChange={(e) => setKbContent(e.target.value)} />
                  <Button type="submit" size="sm" variant="outline" className="w-full gap-1.5">
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar à Base
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
