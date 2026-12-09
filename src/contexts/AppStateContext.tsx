import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { INITIAL_DEMO_DATABASE, type DemoDatabase } from "@/data/demoSeed";
import { calculateImc, resolveSpintax, sanitizeBrPhone } from "@/lib/phone";
import type {
  AIAgentConfig,
  AntiBanConfig,
  AppRole,
  Appointment,
  ClinicMember,
  CouncilType,
  DiabetesType,
  FoodItem,
  GlucoseContext,
  GlucoseLog,
  KnowledgeArticle,
  MealLog,
  MealPlanItem,
  PatientRecord,
  ProfessionType,
  SubscriptionPlan,
  SubscriptionStatus,
  WhatsAppIntegrationState,
} from "@/types/nutriflow";

const DEMO_STORAGE_KEY = "rcs_prime_nutriflow_demo_v1";
const DEMO_SESSION_KEY = "rcs_prime_nutriflow_session_v1";

interface DemoSessionState {
  active: boolean;
  role: AppRole;
  activePatientId: string;
}

export interface SimulationStepResult {
  node: string;
  status: "passed" | "filtered" | "created";
  detail: string;
}

interface AppStateContextType {
  // Auth / Session
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  loading: boolean;
  isDemoMode: boolean;
  isClinicMode: boolean;
  clinicViewScope: "mine" | "all";
  setClinicViewScope: (scope: "mine" | "all") => void;
  activeProfessional: ClinicMember;
  visiblePatients: PatientRecord[];
  activePatientId: string;
  activePatient: PatientRecord;
  enterDemoMode: (role: AppRole, patientId?: string) => void;
  switchDemoRole: (role: AppRole) => void;
  setDemoPatient: (patientId: string) => void;
  loginWithMagicCode: (code: string) => boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    workspaceName?: string,
    professionType?: ProfessionType,
    councilType?: CouncilType,
    councilNumber?: string,
    rqe?: string
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;

  // Reactive Demo & SaaS Store
  db: DemoDatabase;
  resetDemoData: () => void;
  addPatient: (input: {
    fullName: string;
    email: string;
    phone: string;
    goal: string;
    currentWeight: number;
    targetWeight: number;
    heightCm: number;
    calorieGoal: number;
    waterGoalMl: number;
    diabetesTracking?: boolean;
    diabetesType?: DiabetesType;
    glucoseTargetMin?: number;
    glucoseTargetMax?: number;
    lastHba1c?: number;
  }) => { ok: boolean; error?: string; patient?: PatientRecord };
  updatePatientDiabetes: (
    patientId: string,
    patch: {
      diabetesTracking: boolean;
      diabetesType?: DiabetesType;
      glucoseTargetMin?: number;
      glucoseTargetMax?: number;
      lastHba1c?: number;
    }
  ) => void;
  addGlucoseLog: (input: {
    patientId: string;
    measuredMgDl: number;
    context: GlucoseContext;
    carbsG?: number;
    notes?: string;
    source?: GlucoseLog["source"];
  }) => void;
  updatePatientAnamnesis: (patientId: string, anamnesis: PatientRecord["anamnesis"]) => void;
  acceptPatientLgpd: (patientId: string) => void;
  addProgressEntry: (input: {
    patientId: string;
    weightKg: number;
    bodyFatPct?: number;
    waistCm?: number;
    abdomenCm?: number;
    hipCm?: number;
    notes?: string;
  }) => void;
  addFoodToCatalog: (food: Omit<FoodItem, "id">) => void;
  addMealToPlan: (meal: Omit<MealPlanItem, "id">) => void;
  removeMealFromPlan: (mealId: string) => void;
  generateShoppingListFromPlan: (patientId: string) => number;
  toggleShoppingItem: (itemId: string) => void;
  addShoppingItem: (patientId: string, name: string, quantity: string, category: FoodItem["category"]) => void;
  addMealLog: (log: Omit<MealLog, "id" | "consumedAt">) => void;
  reviewMealLog: (logId: string) => void;
  addHydration: (patientId: string, volumeMl: number, source?: "portal_paciente" | "whatsapp_ai" | "nutricionista") => void;
  addAppointment: (input: Omit<Appointment, "id" | "whatsappNotified">) => void;
  updateAppointmentStatus: (id: string, status: Appointment["status"]) => void;
  updateAntiBan: (patch: Partial<AntiBanConfig>) => void;
  updateWhatsAppIntegration: (patch: Partial<WhatsAppIntegrationState>) => void;
  createWhatsAppPhone: (name: string) => string;
  setWhatsAppPhoneStatus: (id: string, status: "connected" | "connecting" | "disconnected", phone?: string) => void;
  deleteWhatsAppPhone: (id: string) => void;
  toggleTrigger: (key: DemoDatabase["triggers"][number]["key"]) => void;
  updateTriggerTemplate: (key: DemoDatabase["triggers"][number]["key"], template: string) => void;
  enqueueWhatsAppDispatch: (patientIds: string[], rawTemplate: string) => { sent: number; blocked: number };
  resendWhatsAppLog: (logId: string) => void;
  updateAIConfig: (patch: Partial<AIAgentConfig>) => void;
  addKnowledgeArticle: (article: Omit<KnowledgeArticle, "id">) => void;
  removeKnowledgeArticle: (id: string) => void;
  simulateInboundWhatsAppAI: (input: {
    senderPhone: string;
    isGroup: boolean;
    mediaType: "texto" | "foto" | "audio";
    content: string;
  }) => { steps: SimulationStepResult[]; aiReply: string; logged?: MealLog };
  toggleTenantStatus: (tenantId: string, status: SubscriptionStatus) => void;
  toggleTenantClinicMode: (tenantId: string) => void;
  updateTenantPlan: (tenantId: string, plan: SubscriptionPlan) => void;
  updateTenantMrr: (tenantId: string, mrr: number) => void;
  addClinicMember: (input: Omit<ClinicMember, "id" | "active">) => void;
  toggleMemberActive: (memberId: string) => void;
  setActiveMember: (memberId: string) => void;
  updatePatientCareTeam: (patientId: string, primaryMemberId: string, careTeamIds: string[]) => void;
  sendClinicalMessage: (input: {
    patientId: string;
    senderType: "professional" | "patient";
    memberId?: string;
    body: string;
  }) => void;
  markPatientMessagesRead: (patientId: string, viewerType: "professional" | "patient") => void;
  updateWorkspaceSettings: (
    patch: Partial<
      Pick<
        DemoDatabase,
        | "workspaceName"
        | "nutritionistName"
        | "nutritionistProfession"
        | "nutritionistCouncilType"
        | "nutritionistCrn"
        | "nutritionistRqe"
        | "lgpdPolicyText"
      >
    >
  ) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

function loadInitialDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoDatabase>;
      return {
        ...INITIAL_DEMO_DATABASE,
        ...parsed,
        members: parsed.members?.length ? parsed.members : INITIAL_DEMO_DATABASE.members,
        messages: parsed.messages ?? INITIAL_DEMO_DATABASE.messages,
        glucoseLogs: parsed.glucoseLogs?.length ? parsed.glucoseLogs : INITIAL_DEMO_DATABASE.glucoseLogs,
        patients: (parsed.patients?.length ? parsed.patients : INITIAL_DEMO_DATABASE.patients).map((p) =>
          p.id === "pat-camila" && p.diabetesTracking === undefined
            ? {
                ...p,
                diabetesTracking: true,
                diabetesType: "resistencia_insulina",
                glucoseTargetMin: 70,
                glucoseTargetMax: 140,
                lastHba1c: 6.1,
              }
            : p
        ),
        activeMemberId: parsed.activeMemberId ?? INITIAL_DEMO_DATABASE.activeMemberId,
        whatsappIntegration: {
          ...INITIAL_DEMO_DATABASE.whatsappIntegration,
          ...(parsed.whatsappIntegration || {}),
          instances: parsed.whatsappIntegration?.instances ?? INITIAL_DEMO_DATABASE.whatsappIntegration.instances,
        },
      };
    }
  } catch {
    // ignore corrupted localStorage
  }
  return INITIAL_DEMO_DATABASE;
}

function loadDemoSession(): DemoSessionState {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (raw) return JSON.parse(raw) as DemoSessionState;
  } catch {
    // ignore
  }
  return { active: false, role: "nutricionista", activePatientId: "pat-camila" };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [realRole, setRealRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoSession, setDemoSession] = useState<DemoSessionState>(loadDemoSession);
  const [clinicViewScope, setClinicViewScope] = useState<"mine" | "all">("mine");
  const [db, setDb] = useState<DemoDatabase>(loadInitialDb);

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota
    }
  }, [db]);

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoSession));
    } catch {
      // ignore
    }
  }, [demoSession]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", nextSession.user.id)
          .maybeSingle()
          .then(({ data }) => {
            if (data?.role) setRealRole(data.role as AppRole);
          });
      } else {
        setRealRole(null);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    return () => authSub.subscription.unsubscribe();
  }, []);

  const isDemoMode = demoSession.active && !user;
  const role: AppRole | null = user ? realRole ?? "nutricionista" : demoSession.active ? demoSession.role : null;
  const isClinicMode = db.tenants[0]?.isClinic ?? false;
  const activeProfessional =
    db.members.find((m) => m.id === db.activeMemberId) ?? db.members[0];

  const visiblePatients = !isClinicMode
    ? db.patients
    : activeProfessional.isClinicAdmin && clinicViewScope === "all"
    ? db.patients
    : db.patients.filter(
        (p) => p.primaryMemberId === activeProfessional.id || p.careTeamIds?.includes(activeProfessional.id)
      );

  const activePatient =
    db.patients.find((p) => p.id === demoSession.activePatientId) ?? db.patients[0];

  const enterDemoMode = (targetRole: AppRole, patientId?: string) => {
    setDemoSession({
      active: true,
      role: targetRole,
      activePatientId: patientId ?? demoSession.activePatientId ?? db.patients[0]?.id ?? "pat-camila",
    });
  };

  const switchDemoRole = (targetRole: AppRole) => {
    setDemoSession((prev) => ({ ...prev, active: true, role: targetRole }));
  };

  const setDemoPatient = (patientId: string) => {
    setDemoSession((prev) => ({ ...prev, activePatientId: patientId }));
  };

  const loginWithMagicCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const found = db.patients.find((p) => p.magicCode.toUpperCase() === normalized);
    if (!found) return false;
    setDemoSession({ active: true, role: "paciente", activePatientId: found.id });
    return true;
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      return { error: new Error("Supabase não configurado neste ambiente. Use o Modo Demonstração.") };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    workspaceName?: string,
    professionType: ProfessionType = "nutricionista",
    councilType: CouncilType = "CRN",
    councilNumber = "",
    rqe = ""
  ) => {
    if (!supabase) {
      return { error: new Error("Supabase não configurado. Configure o .env ou use o Modo Demonstração.") };
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          full_name: fullName,
          workspace_name: workspaceName || `Consultório ${fullName}`,
          role: "nutricionista",
          profession_type: professionType,
          council_type: councilType,
          council_number: councilNumber,
          rqe,
        },
      },
    });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    if (supabase && user) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setRealRole(null);
    setDemoSession((prev) => ({ ...prev, active: false }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(DEMO_STORAGE_KEY);
    setDb(INITIAL_DEMO_DATABASE);
  };

  const addPatient: AppStateContextType["addPatient"] = (input) => {
    const check = sanitizeBrPhone(input.phone);
    if (!check.valid || !check.sanitized) {
      return { ok: false, error: "Telefone inválido. Informe DDD + número (ex: 11 99876-5432)." };
    }
    const firstName = input.fullName.trim().split(" ")[0].toUpperCase().slice(0, 8) || "PACIENTE";
    const newPatient: PatientRecord = {
      id: `pat-${Date.now()}`,
      workspaceId: "ws-rcs-prime",
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      phoneSanitized: check.sanitized,
      goal: input.goal.trim() || "Reeducação alimentar",
      currentWeight: input.currentWeight,
      targetWeight: input.targetWeight,
      heightCm: input.heightCm,
      calorieGoal: input.calorieGoal,
      waterGoalMl: input.waterGoalMl,
      proteinGoalG: Math.round((input.calorieGoal * 0.3) / 4),
      carbsGoalG: Math.round((input.calorieGoal * 0.45) / 4),
      fatGoalG: Math.round((input.calorieGoal * 0.25) / 9),
      adherenceScore: 100,
      magicCode: `${firstName}-${Math.floor(1000 + Math.random() * 9000)}`,
      lgpdConsent: false,
      status: "ativo",
      primaryMemberId: activeProfessional.id,
      careTeamIds: [activeProfessional.id],
      diabetesTracking: Boolean(input.diabetesTracking),
      diabetesType: input.diabetesType || (input.diabetesTracking ? "tipo_2" : undefined),
      glucoseTargetMin: input.glucoseTargetMin ?? 70,
      glucoseTargetMax: input.glucoseTargetMax ?? 140,
      lastHba1c: input.lastHba1c,
      anamnesis: {
        allergies: "Não informado",
        intolerances: "Não informado",
        pathologies: input.diabetesTracking ? "Acompanhamento glicêmico ativo" : "Nenhuma relatada",
        medications: "Nenhum",
        dietPreferences: "Em levantamento",
        activityLevel: "moderado",
        sleepHours: 7,
        routineNotes: "Paciente recém-cadastrado.",
      },
    };
    setDb((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
      progressEntries: [
        ...prev.progressEntries,
        {
          id: `prg-${Date.now()}`,
          patientId: newPatient.id,
          date: new Date().toISOString().slice(0, 10),
          weightKg: input.currentWeight,
          imc: calculateImc(input.currentWeight, input.heightCm),
          notes: "Peso inicial no cadastro",
        },
      ],
    }));
    return { ok: true, patient: newPatient };
  };

  const updatePatientDiabetes: AppStateContextType["updatePatientDiabetes"] = (patientId, patch) => {
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === patientId ? { ...p, ...patch } : p)),
    }));
  };

  const addGlucoseLog: AppStateContextType["addGlucoseLog"] = (input) => {
    const mg = Math.max(30, Math.min(600, input.measuredMgDl));
    const mmol = Number((mg / 18).toFixed(1));
    const nowTime = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    setDb((prev) => ({
      ...prev,
      glucoseLogs: [
        {
          id: `glu-${Date.now()}`,
          patientId: input.patientId,
          measuredMgDl: mg,
          measuredMmolL: mmol,
          context: input.context,
          carbsG: input.carbsG,
          notes: input.notes,
          source: input.source ?? "portal_paciente",
          recordedAt: `Hoje · ${nowTime}`,
        },
        ...(prev.glucoseLogs || []),
      ],
    }));
  };

  const updatePatientAnamnesis = (patientId: string, anamnesis: PatientRecord["anamnesis"]) => {
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === patientId ? { ...p, anamnesis } : p)),
    }));
  };

  const acceptPatientLgpd = (patientId: string) => {
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId ? { ...p, lgpdConsent: true, lgpdConsentAt: new Date().toISOString() } : p
      ),
    }));
  };

  const addProgressEntry: AppStateContextType["addProgressEntry"] = (input) => {
    const patient = db.patients.find((p) => p.id === input.patientId);
    const imc = calculateImc(input.weightKg, patient?.heightCm || 170);
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === input.patientId ? { ...p, currentWeight: input.weightKg } : p)),
      progressEntries: [
        ...prev.progressEntries,
        {
          id: `prg-${Date.now()}`,
          patientId: input.patientId,
          date: new Date().toISOString().slice(0, 10),
          weightKg: input.weightKg,
          bodyFatPct: input.bodyFatPct,
          waistCm: input.waistCm,
          abdomenCm: input.abdomenCm,
          hipCm: input.hipCm,
          imc,
          notes: input.notes,
        },
      ],
    }));
  };

  const addFoodToCatalog = (food: Omit<FoodItem, "id">) => {
    setDb((prev) => ({ ...prev, foods: [{ ...food, id: `fd-${Date.now()}` }, ...prev.foods] }));
  };

  const addMealToPlan = (meal: Omit<MealPlanItem, "id">) => {
    setDb((prev) => ({ ...prev, mealPlan: [...prev.mealPlan, { ...meal, id: `mp-${Date.now()}` }] }));
  };

  const removeMealFromPlan = (mealId: string) => {
    setDb((prev) => ({ ...prev, mealPlan: prev.mealPlan.filter((m) => m.id !== mealId) }));
  };

  const generateShoppingListFromPlan = (patientId: string) => {
    const meals = db.mealPlan.filter((m) => m.patientId === patientId);
    const map = new Map<string, { quantity: string; category: FoodItem["category"] }>();
    meals.forEach((meal) => {
      meal.foods.forEach((f) => {
        if (!map.has(f.name)) {
          map.set(f.name, { quantity: f.quantity, category: f.category });
        }
      });
    });
    const generated = Array.from(map.entries()).map(([name, info], idx) => ({
      id: `sh-gen-${Date.now()}-${idx}`,
      patientId,
      name,
      quantity: info.quantity,
      category: info.category,
      checked: false,
    }));
    setDb((prev) => ({
      ...prev,
      shoppingList: [...prev.shoppingList.filter((i) => i.patientId !== patientId), ...generated],
    }));
    return generated.length;
  };

  const toggleShoppingItem = (itemId: string) => {
    setDb((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((i) => (i.id === itemId ? { ...i, checked: !i.checked } : i)),
    }));
  };

  const addShoppingItem = (patientId: string, name: string, quantity: string, category: FoodItem["category"]) => {
    setDb((prev) => ({
      ...prev,
      shoppingList: [
        ...prev.shoppingList,
        { id: `sh-${Date.now()}`, patientId, name, quantity, category, checked: false },
      ],
    }));
  };

  const addMealLog = (log: Omit<MealLog, "id" | "consumedAt">) => {
    const nowTime = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    setDb((prev) => ({
      ...prev,
      mealLogs: [{ ...log, id: `ml-${Date.now()}`, consumedAt: `Hoje, ${nowTime}` }, ...prev.mealLogs],
    }));
  };

  const reviewMealLog = (logId: string) => {
    setDb((prev) => ({
      ...prev,
      mealLogs: prev.mealLogs.map((l) => (l.id === logId ? { ...l, reviewedByNutritionist: true } : l)),
    }));
  };

  const addHydration = (
    patientId: string,
    volumeMl: number,
    source: "portal_paciente" | "whatsapp_ai" | "nutricionista" = "portal_paciente"
  ) => {
    const nowTime = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    setDb((prev) => ({
      ...prev,
      hydrationLogs: [
        { id: `hyd-${Date.now()}`, patientId, volumeMl, source, loggedAt: nowTime },
        ...prev.hydrationLogs,
      ],
    }));
  };

  const addAppointment = (input: Omit<Appointment, "id" | "whatsappNotified">) => {
    const triggerEnabled = db.triggers.find((t) => t.key === "appointment_scheduled")?.enabled ?? false;
    const patient = db.patients.find((p) => p.id === input.patientId);
    const newApt: Appointment = { ...input, id: `apt-${Date.now()}`, whatsappNotified: triggerEnabled };
    setDb((prev) => ({
      ...prev,
      appointments: [newApt, ...prev.appointments],
      whatsappLogs:
        triggerEnabled && patient
          ? [
              {
                id: `wl-${Date.now()}`,
                patientName: patient.fullName,
                phoneSanitized: patient.phoneSanitized,
                message: `Olá, ${patient.fullName}! Sua consulta (${input.title}) foi agendada para ${input.dateTime.replace("T", " às ")}.`,
                status: "sent",
                attempts: 1,
                timestamp: "Agora",
              },
              ...prev.whatsappLogs,
            ]
          : prev.whatsappLogs,
    }));
  };

  const updateAppointmentStatus = (id: string, status: Appointment["status"]) => {
    setDb((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
  };

  const updateAntiBan = (patch: Partial<AntiBanConfig>) => {
    setDb((prev) => ({ ...prev, antiBan: { ...prev.antiBan, ...patch } }));
  };

  const updateWhatsAppIntegration = (patch: Partial<WhatsAppIntegrationState>) => {
    setDb((prev) => ({ ...prev, whatsappIntegration: { ...prev.whatsappIntegration, ...patch } }));
  };

  const createWhatsAppPhone = (name: string) => {
    const id = `inst-${Date.now()}`;
    setDb((prev) => ({
      ...prev,
      whatsappIntegration: {
        ...prev.whatsappIntegration,
        instances: [
          {
            id,
            name: name.trim(),
            status: "connecting",
            createdAt: "Agora",
          },
          ...prev.whatsappIntegration.instances,
        ],
      },
    }));
    return id;
  };

  const setWhatsAppPhoneStatus = (
    id: string,
    status: "connected" | "connecting" | "disconnected",
    phone?: string
  ) => {
    setDb((prev) => ({
      ...prev,
      whatsappIntegration: {
        ...prev.whatsappIntegration,
        connectionStatus: status === "connected" ? "connected" : "qr_pending",
        instances: prev.whatsappIntegration.instances.map((inst) =>
          inst.id === id ? { ...inst, status, phone: phone ?? inst.phone } : inst
        ),
      },
    }));
  };

  const deleteWhatsAppPhone = (id: string) => {
    setDb((prev) => ({
      ...prev,
      whatsappIntegration: {
        ...prev.whatsappIntegration,
        instances: prev.whatsappIntegration.instances.filter((inst) => inst.id !== id),
      },
    }));
  };

  const toggleTrigger = (key: DemoDatabase["triggers"][number]["key"]) => {
    setDb((prev) => ({
      ...prev,
      triggers: prev.triggers.map((t) => (t.key === key ? { ...t, enabled: !t.enabled } : t)),
    }));
  };

  const updateTriggerTemplate = (key: DemoDatabase["triggers"][number]["key"], template: string) => {
    setDb((prev) => ({
      ...prev,
      triggers: prev.triggers.map((t) => (t.key === key ? { ...t, template } : t)),
    }));
  };

  const enqueueWhatsAppDispatch = (patientIds: string[], rawTemplate: string) => {
    let sent = 0;
    let blocked = 0;
    const newLogs: DemoDatabase["whatsappLogs"] = [];

    patientIds.forEach((pid, idx) => {
      const patient = db.patients.find((p) => p.id === pid);
      if (!patient) return;
      const rendered = (db.antiBan.spintaxEnabled ? resolveSpintax(rawTemplate) : rawTemplate)
        .replace(/\{\{nome\}\}/g, patient.fullName)
        .replace(/\{\{meta_agua\}\}/g, String(patient.waterGoalMl))
        .replace(/\{\{calorias\}\}/g, String(patient.calorieGoal))
        .replace(/\{\{workspace\}\}/g, db.workspaceName)
        .replace(/\{\{codigo\}\}/g, patient.magicCode);

      const recentHit = db.whatsappLogs.some(
        (l) => l.phoneSanitized === patient.phoneSanitized && l.status === "sent" && l.timestamp.startsWith("Hoje")
      );
      const hitHourlyCap = db.antiBan.hourlyUsed + sent >= db.antiBan.hourlyLimit;

      if (db.antiBan.enabled && (recentHit || hitHourlyCap)) {
        blocked += 1;
        newLogs.push({
          id: `wl-${Date.now()}-${idx}`,
          patientName: patient.fullName,
          phoneSanitized: patient.phoneSanitized,
          message: rendered,
          status: "blocked_antiban",
          reason: hitHourlyCap
            ? `Limite horário (${db.antiBan.hourlyLimit}/h) atingido`
            : `Contato já recebeu disparo nas últimas ${db.antiBan.antiDuplicityHours}h (anti-duplicidade)`,
          attempts: 0,
          timestamp: "Agora",
        });
      } else {
        sent += 1;
        newLogs.push({
          id: `wl-${Date.now()}-${idx}`,
          patientName: patient.fullName,
          phoneSanitized: patient.phoneSanitized,
          message: rendered,
          status: db.whatsappIntegration.queuePaused ? "queued" : "sent",
          attempts: 1,
          timestamp: "Hoje, agora",
        });
      }
    });

    setDb((prev) => ({
      ...prev,
      antiBan: {
        ...prev.antiBan,
        hourlyUsed: prev.antiBan.hourlyUsed + sent,
        dailyUsed: prev.antiBan.dailyUsed + sent,
      },
      whatsappLogs: [...newLogs, ...prev.whatsappLogs],
    }));

    return { sent, blocked };
  };

  const resendWhatsAppLog = (logId: string) => {
    setDb((prev) => ({
      ...prev,
      whatsappLogs: prev.whatsappLogs.map((l) =>
        l.id === logId
          ? { ...l, status: "sent", reason: undefined, attempts: l.attempts + 1, timestamp: "Reenviado agora" }
          : l
      ),
    }));
  };

  const updateAIConfig = (patch: Partial<AIAgentConfig>) => {
    setDb((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, ...patch } }));
  };

  const addKnowledgeArticle = (article: Omit<KnowledgeArticle, "id">) => {
    setDb((prev) => ({
      ...prev,
      aiConfig: {
        ...prev.aiConfig,
        knowledgeBase: [...prev.aiConfig.knowledgeBase, { ...article, id: `kb-${Date.now()}` }],
      },
    }));
  };

  const removeKnowledgeArticle = (id: string) => {
    setDb((prev) => ({
      ...prev,
      aiConfig: {
        ...prev.aiConfig,
        knowledgeBase: prev.aiConfig.knowledgeBase.filter((k) => k.id !== id),
      },
    }));
  };

  const simulateInboundWhatsAppAI: AppStateContextType["simulateInboundWhatsAppAI"] = ({
    senderPhone,
    isGroup,
    mediaType,
    content,
  }) => {
    const steps: SimulationStepResult[] = [];

    if (isGroup) {
      steps.push({ node: "1. Recepção & Filtro", status: "filtered", detail: "Ignorado: mensagem oriunda de grupo (@g.us) ou status." });
      return { steps, aiReply: "Mensagem ignorada pelo filtro anti-ruído (Nó 1)." };
    }

    const check = sanitizeBrPhone(senderPhone);
    if (!check.valid || !check.sanitized) {
      steps.push({ node: "1. Recepção & Filtro", status: "filtered", detail: "Telefone sem DDD/DDI válido." });
      return { steps, aiReply: "Número inválido para identificação." };
    }
    steps.push({ node: "1. Recepção & Filtro", status: "passed", detail: `JID validado (${check.sanitized}@s.whatsapp.net).` });

    const patient = db.patients.find((p) => p.phoneSanitized === check.sanitized);
    if (!patient) {
      steps.push({ node: "2. Identificação", status: "filtered", detail: `Nenhum paciente encontrado com ${check.sanitized}.` });
      return { steps, aiReply: "Paciente não encontrado neste workspace." };
    }
    steps.push({ node: "2. Identificação", status: "passed", detail: `Paciente identificado: ${patient.fullName} (Meta: ${patient.calorieGoal} kcal).` });

    const mediaLabel = mediaType === "foto" ? "[Foto WhatsApp]" : mediaType === "audio" ? "[Áudio transcrito WhatsApp]" : "[Texto WhatsApp]";
    steps.push({ node: "3. Mídia & Texto", status: "passed", detail: `${mediaLabel} interpretado: "${content}"` });

    const lower = content.toLowerCase();
    const isWater = lower.includes("água") || lower.includes("agua") || lower.includes("ml");
    const estKcal = isWater ? 0 : lower.includes("salada") ? 280 : lower.includes("pão") || lower.includes("ovo") ? 340 : 460;
    const estProt = isWater ? 0 : Math.round((estKcal * 0.28) / 4);
    const estCarbs = isWater ? 0 : Math.round((estKcal * 0.44) / 4);
    const estFat = isWater ? 0 : Math.round((estKcal * 0.28) / 9);

    steps.push({
      node: "4. Agente OpenAI",
      status: "passed",
      detail: `${db.aiConfig.agentName} (${db.aiConfig.model}) consultou ${db.aiConfig.knowledgeBase.length} artigos da Base de Conhecimento.`,
    });

    if (isWater) {
      const mlMatch = content.match(/(\d{3,4})\s*ml/i);
      const ml = mlMatch ? Number(mlMatch[1]) : 300;
      addHydration(patient.id, ml, "whatsapp_ai");
      const aiReply = `Perfeito, ${patient.fullName}! Registrei +${ml} ml na sua hidratação de hoje (Meta: ${patient.waterGoalMl} ml). Continue assim!`;
      steps.push({ node: "5. Registro & Envio", status: "created", detail: `+${ml} ml salvo em Hidratação e resposta enviada.` });
      return { steps, aiReply };
    }

    const newLog: MealLog = {
      id: `ml-sim-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.fullName,
      period: "Registro WhatsApp IA",
      description: `${mediaLabel} ${content}`,
      source: "whatsapp_ai",
      isApproximate: true,
      reviewedByNutritionist: false,
      calories: estKcal,
      proteinG: estProt,
      carbsG: estCarbs,
      fatG: estFat,
      consumedAt: "Agora (Simulador)",
    };

    setDb((prev) => ({
      ...prev,
      mealLogs: [newLog, ...prev.mealLogs],
      tenants: prev.tenants.map((t) =>
        t.id === "ws-rcs-prime" ? { ...t, aiUsedMonth: t.aiUsedMonth + 1, whatsappMessagesMonth: t.whatsappMessagesMonth + 1 } : t
      ),
    }));

    const aiReply = `Oi, ${patient.fullName}! Registrei sua refeição ("${content}"). Estimativa aproximada: ~${estKcal} kcal (${estProt}g P · ${estCarbs}g C · ${estFat}g G). Valores aproximados sujeitos à revisão da ${db.nutritionistName}.`;
    steps.push({ node: "5. Registro & Envio", status: "created", detail: "Refeição salva no diário (com flag 'aproximada') e enviada ao WhatsApp." });

    return { steps, aiReply, logged: newLog };
  };

  const toggleTenantStatus = (tenantId: string, status: SubscriptionStatus) => {
    setDb((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, status } : t)),
    }));
  };

  const toggleTenantClinicMode = (tenantId: string) => {
    setDb((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, isClinic: !t.isClinic } : t)),
    }));
  };

  const updateTenantPlan = (tenantId: string, plan: SubscriptionPlan) => {
    const planSpecs: Record<SubscriptionPlan, { maxPatients: number; aiMonthlyLimit: number }> = {
      iniciante: { maxPatients: 15, aiMonthlyLimit: 100 },
      profissional: { maxPatients: 50, aiMonthlyLimit: 300 },
      premium: { maxPatients: 999, aiMonthlyLimit: 2000 },
    };
    setDb((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, plan, ...planSpecs[plan] } : t)),
    }));
  };

  const updateTenantMrr = (tenantId: string, mrr: number) => {
    setDb((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, mrr: Math.max(0, mrr) } : t)),
    }));
  };

  const addClinicMember = (input: Omit<ClinicMember, "id" | "active">) => {
    setDb((prev) => ({
      ...prev,
      members: [...prev.members, { ...input, id: `mem-${Date.now()}`, active: true }],
    }));
  };

  const toggleMemberActive = (memberId: string) => {
    setDb((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, active: !m.active } : m)),
    }));
  };

  const setActiveMember = (memberId: string) => {
    const target = db.members.find((m) => m.id === memberId);
    if (!target) return;
    setDb((prev) => ({
      ...prev,
      activeMemberId: memberId,
      nutritionistName: target.fullName,
      nutritionistProfession: target.professionType,
      nutritionistCouncilType: target.councilType,
      nutritionistCrn: target.councilNumber,
      nutritionistRqe: target.rqe || "",
    }));
  };

  const updatePatientCareTeam = (patientId: string, primaryMemberId: string, careTeamIds: string[]) => {
    const normalized = Array.from(new Set([primaryMemberId, ...careTeamIds]));
    setDb((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId ? { ...p, primaryMemberId, careTeamIds: normalized } : p
      ),
    }));
  };

  const sendClinicalMessage: AppStateContextType["sendClinicalMessage"] = ({
    patientId,
    senderType,
    memberId,
    body,
  }) => {
    if (!body.trim()) return;
    const patient = db.patients.find((p) => p.id === patientId);
    const member =
      db.members.find((m) => m.id === (memberId || db.activeMemberId)) ?? activeProfessional;
    const nowTime = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

    const councilLabel =
      senderType === "professional"
        ? member.rqe
          ? `${member.councilNumber} · ${member.rqe}`
          : member.councilNumber
        : undefined;

    setDb((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          patientId,
          senderType,
          memberId: senderType === "professional" ? member.id : memberId,
          senderName: senderType === "professional" ? member.fullName : patient?.fullName || "Paciente",
          senderCouncil: councilLabel,
          body: body.trim(),
          timestamp: `Hoje, ${nowTime}`,
          read: false,
        },
      ],
    }));
  };

  const markPatientMessagesRead = (patientId: string, viewerType: "professional" | "patient") => {
    setDb((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.patientId === patientId && m.senderType !== viewerType ? { ...m, read: true } : m
      ),
    }));
  };

  const updateWorkspaceSettings: AppStateContextType["updateWorkspaceSettings"] = (patch) => {
    setDb((prev) => ({ ...prev, ...patch }));
  };

  return (
    <AppStateContext.Provider
      value={{
        user,
        session,
        role,
        loading,
        isDemoMode,
        isClinicMode,
        clinicViewScope,
        setClinicViewScope,
        activeProfessional,
        visiblePatients,
        activePatientId: activePatient.id,
        activePatient,
        enterDemoMode,
        switchDemoRole,
        setDemoPatient,
        loginWithMagicCode,
        signIn,
        signUp,
        signOut,
        db,
        resetDemoData,
        addPatient,
        updatePatientDiabetes,
        addGlucoseLog,
        updatePatientAnamnesis,
        acceptPatientLgpd,
        addProgressEntry,
        addFoodToCatalog,
        addMealToPlan,
        removeMealFromPlan,
        generateShoppingListFromPlan,
        toggleShoppingItem,
        addShoppingItem,
        addMealLog,
        reviewMealLog,
        addHydration,
        addAppointment,
        updateAppointmentStatus,
        updateAntiBan,
        updateWhatsAppIntegration,
        createWhatsAppPhone,
        setWhatsAppPhoneStatus,
        deleteWhatsAppPhone,
        toggleTrigger,
        updateTriggerTemplate,
        enqueueWhatsAppDispatch,
        resendWhatsAppLog,
        updateAIConfig,
        addKnowledgeArticle,
        removeKnowledgeArticle,
        simulateInboundWhatsAppAI,
        toggleTenantStatus,
        toggleTenantClinicMode,
        updateTenantPlan,
        updateTenantMrr,
        addClinicMember,
        toggleMemberActive,
        setActiveMember,
        updatePatientCareTeam,
        sendClinicalMessage,
        markPatientMessagesRead,
        updateWorkspaceSettings,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
