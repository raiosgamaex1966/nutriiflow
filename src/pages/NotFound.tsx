import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Leaf } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center space-y-4">
      <div className="p-3 rounded-xl bg-primary/10 text-primary">
        <Leaf className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <p className="text-sm text-muted-foreground max-w-md">
        A rota solicitada não existe no RCS Prime NutriFlow. Volte para a página inicial ou para o painel.
      </p>
      <Button onClick={() => navigate("/")}>Voltar ao Início</Button>
    </div>
  );
}
