import { useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, RefreshCw, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { FoodCategory } from "@/types/nutriflow";

const CATEGORIES: FoodCategory[] = ["Hortifrúti", "Proteínas", "Grãos", "Laticínios", "Outros"];

export default function ListaCompras() {
  const { db, role, activePatientId, generateShoppingListFromPlan, toggleShoppingItem, addShoppingItem } =
    useAppState();
  const [selectedPatientId, setSelectedPatientId] = useState(
    role === "paciente" ? activePatientId : db.patients[0]?.id || ""
  );
  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("1 un");
  const [newCat, setNewCat] = useState<FoodCategory>("Hortifrúti");

  const effectivePatientId = role === "paciente" ? activePatientId : selectedPatientId;
  const items = db.shoppingList.filter((i) => i.patientId === effectivePatientId);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addShoppingItem(effectivePatientId, newName.trim(), newQty.trim(), newCat);
    setNewName("");
    toast.success("Item adicionado à lista!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <ShoppingCart className="h-6 w-6 text-primary" />
              Lista de Compras Inteligente
            </h1>
            <p className="text-sm text-muted-foreground">
              Extraída do Plano Semanal por categorias para facilitar a ida ao mercado
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {role !== "paciente" && (
              <>
                <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                  <SelectTrigger className="w-52">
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
                <Button
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => {
                    const count = generateShoppingListFromPlan(effectivePatientId);
                    toast.success(`Gerados ${count} itens a partir do Plano Alimentar!`);
                  }}
                >
                  <RefreshCw className="h-4 w-4" />
                  Gerar do Plano Semanal
                </Button>
              </>
            )}
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Adicionar Item Extra</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="grid sm:grid-cols-4 gap-2">
              <Input
                placeholder="Ex: Maçã fuji"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="sm:col-span-2"
              />
              <Input placeholder="Quantidade" value={newQty} onChange={(e) => setNewQty(e.target.value)} />
              <div className="flex gap-2">
                <Select value={newCat} onValueChange={(v) => setNewCat(v as FoodCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="submit" size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const catItems = items.filter((i) => i.category === category);
            return (
              <Card key={category}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{category}</CardTitle>
                    <Badge variant="secondary">{catItems.length}</Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {catItems.filter((i) => i.checked).length} de {catItems.length} marcados
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {catItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Sem itens nesta categoria.</p>
                  ) : (
                    catItems.map((item) => (
                      <label
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/40 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <Checkbox checked={item.checked} onCheckedChange={() => toggleShoppingItem(item.id)} />
                          <span className={`text-sm ${item.checked ? "line-through text-muted-foreground" : ""}`}>
                            {item.name}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">{item.quantity}</span>
                      </label>
                    ))
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
