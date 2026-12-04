-- ============================================================================
-- RCS Prime NutriFlow - Migration 03: WhatsApp, Anti-Ban 7 Camadas, IA & RLS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.whatsapp_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID UNIQUE NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'evolution', -- evolution | meta_cloud
  base_url TEXT,
  api_key_encrypted TEXT,
  instance_name TEXT,
  connection_status TEXT NOT NULL DEFAULT 'disconnected', -- connected | qr_pending | disconnected
  webhook_secret TEXT NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.anti_ban_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID UNIQUE NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  enabled BOOLEAN NOT NULL DEFAULT true,
  min_delay_sec INTEGER NOT NULL DEFAULT 8,
  max_delay_sec INTEGER NOT NULL DEFAULT 18,
  batch_size INTEGER NOT NULL DEFAULT 10,
  batch_pause_sec INTEGER NOT NULL DEFAULT 45,
  hourly_limit INTEGER NOT NULL DEFAULT 35,
  daily_limit INTEGER NOT NULL DEFAULT 120,
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT true,
  quiet_start_hour INTEGER NOT NULL DEFAULT 22,
  quiet_end_hour INTEGER NOT NULL DEFAULT 8,
  anti_duplicity_hours INTEGER NOT NULL DEFAULT 24,
  simulate_typing BOOLEAN NOT NULL DEFAULT true,
  spintax_enabled BOOLEAN NOT NULL DEFAULT true,
  max_retries INTEGER NOT NULL DEFAULT 2,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_auto_triggers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  trigger_key TEXT NOT NULL, -- new_patient | hydration_reminder | meal_confirmed | appointment_scheduled
  enabled BOOLEAN NOT NULL DEFAULT true,
  template_text TEXT NOT NULL,
  UNIQUE(workspace_id, trigger_key)
);

CREATE TABLE IF NOT EXISTS public.whatsapp_queue_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  phone_sanitized TEXT NOT NULL,
  message_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued', -- queued | sent | blocked_antiban | failed
  reason TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_agent_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID UNIQUE NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  agent_name TEXT NOT NULL DEFAULT 'NutriBot Prime',
  model TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  temperature NUMERIC(3,2) NOT NULL DEFAULT 0.40,
  tone TEXT NOT NULL DEFAULT 'acolhedor_profissional',
  system_prompt TEXT NOT NULL DEFAULT 'Você é um assistente nutricional clínico. Analise textos, fotos ou áudios enviados pelo paciente, estime calorias e macros deixando claro que são valores aproximados e incentive a hidratação.',
  openai_key_encrypted TEXT,
  knowledge_base JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT 'whatsapp_ai',
  model TEXT NOT NULL,
  tokens_used INTEGER NOT NULL DEFAULT 0,
  estimated_cost_usd NUMERIC(10,5) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_anamnesis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hydration_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anti_ban_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_auto_triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_queue_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agent_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

-- Policies principais (Super Admin vê tudo; Nutricionista vê seu workspace; Paciente vê apenas seus registros)
CREATE POLICY "Super admin full access workspaces" ON public.workspaces
  FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Owner read/update own workspace" ON public.workspaces
  FOR SELECT USING (id = public.get_user_workspace(auth.uid()));

CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users read own role" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Nutritionist manage workspace patients" ON public.patients
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista'))
  );

CREATE POLICY "Patient read own patient row" ON public.patients
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Foods readable by authenticated" ON public.foods
  FOR SELECT USING (workspace_id IS NULL OR workspace_id = public.get_user_workspace(auth.uid()) OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Nutritionist manage custom foods" ON public.foods
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista'))
  );

CREATE POLICY "Workspace scoped diets" ON public.diets
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY "Workspace scoped meal_logs" ON public.meal_logs
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY "Workspace scoped hydration_logs" ON public.hydration_logs
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY "Workspace scoped progress" ON public.patient_progress
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY "Workspace scoped appointments" ON public.appointments
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY "Nutritionist manage whatsapp & antiban" ON public.whatsapp_integrations
  FOR ALL USING (public.has_role(auth.uid(), 'super_admin') OR (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')));

CREATE POLICY "Nutritionist manage anti_ban_configs" ON public.anti_ban_configs
  FOR ALL USING (public.has_role(auth.uid(), 'super_admin') OR (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')));

CREATE POLICY "Nutritionist manage auto_triggers" ON public.whatsapp_auto_triggers
  FOR ALL USING (public.has_role(auth.uid(), 'super_admin') OR (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')));

CREATE POLICY "Nutritionist manage whatsapp_queue_logs" ON public.whatsapp_queue_logs
  FOR ALL USING (public.has_role(auth.uid(), 'super_admin') OR (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')));

CREATE POLICY "Nutritionist manage ai_agent_configs" ON public.ai_agent_configs
  FOR ALL USING (public.has_role(auth.uid(), 'super_admin') OR (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')));

CREATE POLICY "Super admin & owner read ai_usage_logs" ON public.ai_usage_logs
  FOR SELECT USING (public.has_role(auth.uid(), 'super_admin') OR workspace_id = public.get_user_workspace(auth.uid()));
