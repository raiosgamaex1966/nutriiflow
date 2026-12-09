export type AppRole = "super_admin" | "nutricionista" | "paciente";
export type ProfessionType = "nutricionista" | "nutrologo";
export type CouncilType = "CRN" | "CRM";

export type SubscriptionPlan = "iniciante" | "profissional" | "premium";
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "suspended" | "canceled";

export interface ClinicMember {
  id: string;
  fullName: string;
  email: string;
  professionType: ProfessionType;
  councilType: CouncilType;
  councilNumber: string;
  rqe?: string;
  isClinicAdmin: boolean;
  active: boolean;
}

export interface ClinicalMessage {
  id: string;
  patientId: string;
  senderType: "professional" | "patient";
  memberId?: string;
  senderName: string;
  senderCouncil?: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface TenantWorkspace {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  professionType: ProfessionType;
  councilType: CouncilType;
  crn: string;
  rqe?: string;
  isClinic: boolean;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  mrr: number;
  patientsCount: number;
  maxPatients: number;
  aiUsedMonth: number;
  aiMonthlyLimit: number;
  whatsappMessagesMonth: number;
  webhookHealthy: boolean;
  createdAt: string;
}

export interface AnamnesisRecord {
  allergies: string;
  intolerances: string;
  pathologies: string;
  medications: string;
  dietPreferences: string;
  activityLevel: "sedentario" | "leve" | "moderado" | "intenso";
  sleepHours: number;
  routineNotes: string;
}

export interface ProgressEntry {
  id: string;
  patientId: string;
  date: string;
  weightKg: number;
  bodyFatPct?: number;
  waistCm?: number;
  abdomenCm?: number;
  hipCm?: number;
  imc: number;
  notes?: string;
}

export type DiabetesType =
  | "tipo_1"
  | "tipo_2"
  | "pre_diabetes"
  | "gestacional"
  | "resistencia_insulina";

export type GlucoseContext = "jejum" | "pre_refeicao" | "pos_prandial_2h" | "dormir";

export interface GlucoseLog {
  id: string;
  patientId: string;
  measuredMgDl: number;
  measuredMmolL: number;
  context: GlucoseContext;
  carbsG?: number;
  notes?: string;
  source: "portal_paciente" | "whatsapp_ai" | "nutricionista";
  recordedAt: string;
}

export interface PatientRecord {
  id: string;
  workspaceId: string;
  fullName: string;
  email: string;
  phone: string;
  phoneSanitized: string;
  goal: string;
  currentWeight: number;
  targetWeight: number;
  heightCm: number;
  calorieGoal: number;
  waterGoalMl: number;
  proteinGoalG: number;
  carbsGoalG: number;
  fatGoalG: number;
  adherenceScore: number;
  magicCode: string;
  lgpdConsent: boolean;
  lgpdConsentAt?: string;
  status: "ativo" | "pausado";
  primaryMemberId?: string;
  careTeamIds?: string[];
  diabetesTracking?: boolean;
  diabetesType?: DiabetesType;
  glucoseTargetMin?: number;
  glucoseTargetMax?: number;
  lastHba1c?: number;
  anamnesis: AnamnesisRecord;
}

export type FoodCategory = "Hortifrúti" | "Proteínas" | "Grãos" | "Laticínios" | "Outros";

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  sourceTable: "TACO" | "TBCA" | "Personalizado";
  portionLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  substitutions: string[];
}

export type DayOfWeek = "seg" | "ter" | "qua" | "qui" | "sex" | "sab" | "dom";

export interface MealPlanItem {
  id: string;
  patientId: string;
  day: DayOfWeek;
  period: "Café" | "Lanche Manhã" | "Almoço" | "Lanche Tarde" | "Jantar" | "Ceia";
  time: string;
  title: string;
  foods: {
    name: string;
    quantity: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    category: FoodCategory;
    substitutions: string[];
  }[];
  notes?: string;
}

export interface MealLog {
  id: string;
  patientId: string;
  patientName: string;
  period: string;
  description: string;
  source: "manual" | "whatsapp_ai" | "portal_paciente";
  isApproximate: boolean;
  reviewedByNutritionist: boolean;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  consumedAt: string;
}

export interface HydrationLog {
  id: string;
  patientId: string;
  volumeMl: number;
  source: "portal_paciente" | "whatsapp_ai" | "nutricionista";
  loggedAt: string;
}

export interface ShoppingItem {
  id: string;
  patientId: string;
  name: string;
  quantity: string;
  category: FoodCategory;
  checked: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  memberId?: string;
  memberName?: string;
  title: string;
  dateTime: string;
  durationMin: number;
  modality: "online" | "presencial";
  status: "scheduled" | "confirmed" | "completed" | "canceled";
  whatsappNotified: boolean;
  notes?: string;
}

export interface AntiBanConfig {
  enabled: boolean;
  minDelaySec: number;
  maxDelaySec: number;
  batchSize: number;
  batchPauseSec: number;
  hourlyLimit: number;
  dailyLimit: number;
  hourlyUsed: number;
  dailyUsed: number;
  quietHoursEnabled: boolean;
  quietStartHour: number;
  quietEndHour: number;
  antiDuplicityHours: number;
  simulateTyping: boolean;
  spintaxEnabled: boolean;
  maxRetries: 1 | 2 | 3;
}

export interface WhatsAppTrigger {
  key: "new_patient" | "hydration_reminder" | "meal_confirmed" | "appointment_scheduled";
  label: string;
  description: string;
  enabled: boolean;
  template: string;
}

export interface WhatsAppQueueLog {
  id: string;
  patientName: string;
  phoneSanitized: string;
  message: string;
  status: "sent" | "queued" | "blocked_antiban" | "failed";
  reason?: string;
  attempts: number;
  timestamp: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  content: string;
}

export interface AIAgentConfig {
  agentName: string;
  model: "gpt-4o-mini" | "gpt-4.1-mini" | "gpt-4o" | "gpt-4.1";
  temperature: number;
  tone: string;
  systemPrompt: string;
  openAiKeyMasked: string;
  knowledgeBase: KnowledgeArticle[];
}

export interface WhatsAppPhoneInstance {
  id: string;
  name: string;
  phone?: string;
  status: "connected" | "connecting" | "disconnected";
  createdAt: string;
}

export interface WhatsAppIntegrationState {
  provider: "evolution" | "meta_cloud";
  baseUrl: string;
  apiKeyMasked: string;
  instanceName: string;
  availableInstances: string[];
  connectionStatus: "connected" | "qr_pending" | "disconnected";
  webhookUrl: string;
  queuePaused: boolean;
  instances: WhatsAppPhoneInstance[];
}
