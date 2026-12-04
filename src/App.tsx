import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppStateProvider } from "@/contexts/AppStateContext";
import { RoleRoute } from "@/components/auth/RoleRoute";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Guia from "./pages/Guia";
import Dashboard from "./pages/Dashboard";
import Pacientes from "./pages/Pacientes";
import PlanoAlimentar from "./pages/PlanoAlimentar";
import ListaCompras from "./pages/ListaCompras";
import Agenda from "./pages/Agenda";
import CentralWhatsApp from "./pages/CentralWhatsApp";
import FluxoWhatsAppIA from "./pages/FluxoWhatsAppIA";
import Assinatura from "./pages/Assinatura";
import Configuracoes from "./pages/Configuracoes";
import EquipeClinica from "./pages/EquipeClinica";
import Mensagens from "./pages/Mensagens";
import MinhaDieta from "./pages/MinhaDieta";
import ProgressoPaciente from "./pages/ProgressoPaciente";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="rcs-prime-nutriflow-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppStateProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/guia" element={<Guia />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* Rotas do Nutricionista */}
              <Route element={<RoleRoute allowedRoles={["nutricionista"]} />}>
                <Route path="/pacientes" element={<Pacientes />} />
                <Route path="/plano-alimentar" element={<PlanoAlimentar />} />
                <Route path="/compras" element={<ListaCompras />} />
                <Route path="/agenda" element={<Agenda />} />
                <Route path="/whatsapp" element={<CentralWhatsApp />} />
                <Route path="/automacao-ia" element={<FluxoWhatsAppIA />} />
                <Route path="/mensagens" element={<Mensagens />} />
                <Route path="/equipe" element={<EquipeClinica />} />
                <Route path="/assinatura" element={<Assinatura />} />
                <Route path="/configuracoes" element={<Configuracoes />} />
              </Route>

              {/* Rotas do Portal do Paciente */}
              <Route element={<RoleRoute allowedRoles={["paciente"]} />}>
                <Route path="/minha-dieta" element={<MinhaDieta />} />
                <Route path="/mensagens-paciente" element={<Mensagens />} />
                <Route path="/progresso" element={<ProgressoPaciente />} />
                <Route path="/compras-paciente" element={<ListaCompras />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppStateProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
