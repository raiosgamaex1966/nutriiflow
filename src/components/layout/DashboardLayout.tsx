import { useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BookOpen,
  Bot,
  Building2,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import type { AppRole } from "@/types/nutriflow";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const {
    role,
    isDemoMode,
    isClinicMode,
    clinicViewScope,
    setClinicViewScope,
    activeProfessional,
    visiblePatients,
    setActiveMember,
    switchDemoRole,
    db,
    activePatientId,
    setDemoPatient,
    activePatient,
    signOut,
    resetDemoData,
    user,
  } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleIds = new Set(visiblePatients.map((p) => p.id));
  const unreadCount = db.messages.filter((m) =>
    role === "paciente"
      ? m.patientId === activePatient.id && m.senderType === "professional" && !m.read
      : m.senderType === "patient" && !m.read && visibleIds.has(m.patientId)
  ).length;

  const nutritionistNav = [
    { icon: LayoutDashboard, label: "Visão Geral", path: "/dashboard" },
    { icon: Users, label: "Pacientes & Anamnese", path: "/pacientes" },
    { icon: Utensils, label: "Plano Alimentar & TACO", path: "/plano-alimentar" },
    { icon: ShoppingCart, label: "Lista de Compras", path: "/compras" },
    { icon: CalendarDays, label: "Agenda de Consultas", path: "/agenda" },
    { icon: MessageCircle, label: "Mensagens Clínicas", path: "/mensagens", badge: unreadCount },
    { icon: MessageSquare, label: "Central WhatsApp", path: "/whatsapp" },
    { icon: Bot, label: "Fluxo WhatsApp IA", path: "/automacao-ia" },
    ...(isClinicMode ? [{ icon: Building2, label: "Equipe da Clínica", path: "/equipe" }] : []),
    { icon: CreditCard, label: "Planos & Assinatura", path: "/assinatura" },
    { icon: Settings, label: "Configurações & LGPD", path: "/configuracoes" },
  ];

  const patientNav = [
    { icon: LayoutDashboard, label: "Meu Painel", path: "/dashboard" },
    { icon: Utensils, label: "Minha Dieta & Trocas", path: "/minha-dieta" },
    { icon: MessageCircle, label: "Mensagens", path: "/mensagens-paciente", badge: unreadCount },
    { icon: TrendingUp, label: "Meu Progresso", path: "/progresso" },
    { icon: ShoppingCart, label: "Lista de Compras", path: "/compras-paciente" },
  ];

  const superAdminNav = [
    { icon: ShieldCheck, label: "Painel Super Admin", path: "/dashboard" },
    { icon: BookOpen, label: "Guia da Plataforma", path: "/guia" },
  ];

  const navItems =
    role === "super_admin"
      ? superAdminNav
      : role === "paciente"
      ? patientNav
      : nutritionistNav;

  const handleRoleSwitch = (nextRole: AppRole) => {
    switchDemoRole(nextRole);
    navigate("/dashboard");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const displayName =
    role === "super_admin"
      ? "Super Admin SaaS"
      : role === "paciente"
      ? activePatient.fullName
      : user?.email || db.nutritionistName;

  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  const NavList = () => (
    <nav className="space-y-1">
      {navItems.map((item) => (
        <Button
          key={item.path}
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 h-10 text-sm",
            location.pathname === item.path
              ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
              : "text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
          )}
          onClick={() => {
            navigate(item.path);
            setMobileMenuOpen(false);
          }}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span className="truncate flex-1 text-left">{item.label}</span>
          {"badge" in item && typeof item.badge === "number" && item.badge > 0 && (
            <Badge className="h-5 px-1.5 text-[10px]">{item.badge}</Badge>
          )}
        </Button>
      ))}
      {role === "nutricionista" && (
        <div className="pt-3 mt-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 h-10 text-sm text-sidebar-foreground/75"
            onClick={() => {
              navigate("/guia");
              setMobileMenuOpen(false);
            }}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Guia de Uso</span>
          </Button>
        </div>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col border-r border-sidebar-border bg-sidebar">
        <div
          className="flex items-center gap-2.5 px-5 py-4 border-b border-sidebar-border cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <div className="p-2 rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight truncate">RCS Prime</p>
            <p className="text-xs font-medium text-primary truncate">NutriFlow SaaS</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <NavList />
        </div>

        <div className="border-t border-sidebar-border p-3 space-y-2">
          {isDemoMode && (
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2 text-xs"
              onClick={resetDemoData}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar Dados Demo
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-3 h-auto py-2 px-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium truncate">{displayName}</p>
                  <p className="text-[11px] text-muted-foreground capitalize">
                    {role === "super_admin" ? "Super Admin" : role}
                  </p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>{db.workspaceName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {role === "nutricionista" && (
                <DropdownMenuItem onClick={() => navigate("/configuracoes")}>
                  <Settings className="mr-2 h-4 w-4" />
                  Configurações
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Sair do Painel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Top Demo & Navigation Bar */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="no-print sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 max-w-7xl mx-auto">
            <div className="flex items-center gap-2">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64 p-0">
                  <div className="flex items-center gap-2 px-5 py-4 border-b">
                    <div className="p-1.5 rounded-lg bg-primary text-primary-foreground">
                      <Leaf className="h-4 w-4" />
                    </div>
                    <span className="font-bold text-sm">RCS Prime NutriFlow</span>
                  </div>
                  <div className="p-3">
                    <NavList />
                  </div>
                </SheetContent>
              </Sheet>

              {isDemoMode ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary text-[11px]">
                    Modo Demo Unificado
                  </Badge>
                  <div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
                    <Button
                      size="sm"
                      variant={role === "nutricionista" ? "default" : "ghost"}
                      className="h-7 px-2.5 text-xs gap-1"
                      onClick={() => handleRoleSwitch("nutricionista")}
                    >
                      <Stethoscope className="h-3.5 w-3.5" />
                      Nutricionista
                    </Button>
                    <Button
                      size="sm"
                      variant={role === "paciente" ? "default" : "ghost"}
                      className="h-7 px-2.5 text-xs gap-1"
                      onClick={() => handleRoleSwitch("paciente")}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Paciente
                    </Button>
                    <Button
                      size="sm"
                      variant={role === "super_admin" ? "default" : "ghost"}
                      className="h-7 px-2.5 text-xs gap-1"
                      onClick={() => handleRoleSwitch("super_admin")}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Super Admin
                    </Button>
                  </div>

                  {role === "nutricionista" && isClinicMode && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Select value={activeProfessional.id} onValueChange={setActiveMember}>
                        <SelectTrigger className="h-8 w-[220px] text-xs">
                          <SelectValue placeholder="Profissional" />
                        </SelectTrigger>
                        <SelectContent>
                          {db.members
                            .filter((m) => m.active)
                            .map((m) => (
                              <SelectItem key={m.id} value={m.id}>
                                {m.fullName} ({m.councilNumber})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {activeProfessional.isClinicAdmin && (
                        <div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
                          <Button
                            size="sm"
                            variant={clinicViewScope === "mine" ? "default" : "ghost"}
                            className="h-7 px-2 text-[11px]"
                            onClick={() => setClinicViewScope("mine")}
                          >
                            Meus Pacientes
                          </Button>
                          <Button
                            size="sm"
                            variant={clinicViewScope === "all" ? "default" : "ghost"}
                            className="h-7 px-2 text-[11px]"
                            onClick={() => setClinicViewScope("all")}
                          >
                            Toda a Clínica
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {role === "paciente" && (
                    <Select value={activePatientId} onValueChange={setDemoPatient}>
                      <SelectTrigger className="h-8 w-[190px] text-xs">
                        <SelectValue placeholder="Selecionar paciente" />
                      </SelectTrigger>
                      <SelectContent>
                        {db.patients.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.fullName} ({p.magicCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              ) : (
                <span className="text-sm font-semibold">{db.workspaceName}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ModeToggle />
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-xs gap-1.5">
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 container max-w-7xl py-6 px-4 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
