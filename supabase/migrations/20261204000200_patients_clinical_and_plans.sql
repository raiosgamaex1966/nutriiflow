-- ============================================================================
-- RCS Prime NutriFlow - Migration 02: Pacientes, Anamnese, Dietas, Hidratação e Agenda
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  nutritionist_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  phone_sanitized TEXT NOT NULL, -- Formato 55 + DDD + numero
  birth_date DATE,
  gender TEXT,
  goal TEXT,
  current_weight NUMERIC(5,2),
  target_weight NUMERIC(5,2),
  height_cm NUMERIC(5,2),
  calorie_goal INTEGER NOT NULL DEFAULT 2000,
  water_goal_ml INTEGER NOT NULL DEFAULT 2500,
  protein_goal_g INTEGER NOT NULL DEFAULT 140,
  carbs_goal_g INTEGER NOT NULL DEFAULT 220,
  fat_goal_g INTEGER NOT NULL DEFAULT 65,
  adherence_score INTEGER NOT NULL DEFAULT 85,
  magic_access_token TEXT UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  lgpd_consent BOOLEAN NOT NULL DEFAULT false,
  lgpd_consent_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'ativo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_patients_workspace_phone
  ON public.patients (workspace_id, phone_sanitized);

CREATE TABLE IF NOT EXISTS public.patient_anamnesis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID UNIQUE NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  allergies TEXT,
  intolerances TEXT,
  pathologies TEXT,
  medications TEXT,
  diet_preferences TEXT,
  activity_level TEXT DEFAULT 'moderado',
  sleep_hours NUMERIC(4,1),
  routine_notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.patient_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  weight_kg NUMERIC(5,2) NOT NULL,
  body_fat_pct NUMERIC(5,2),
  waist_cm NUMERIC(5,2),
  abdomen_cm NUMERIC(5,2),
  hip_cm NUMERIC(5,2),
  arm_cm NUMERIC(5,2),
  imc NUMERIC(5,2),
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE, -- NULL = tabela global TACO/TBCA
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Outros',
  source_table TEXT NOT NULL DEFAULT 'TACO', -- TACO | TBCA | Personalizado
  portion_label TEXT NOT NULL DEFAULT '100g',
  calories NUMERIC(7,2) NOT NULL DEFAULT 0,
  protein_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  carbs_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  fat_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  fiber_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  substitutions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.diets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  nutritionist_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  daily_calories_target INTEGER NOT NULL DEFAULT 2000,
  is_active BOOLEAN NOT NULL DEFAULT true,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diet_id UUID NOT NULL REFERENCES public.diets(id) ON DELETE CASCADE,
  day_of_week TEXT NOT NULL DEFAULT 'todos', -- todos | seg | ter | qua | qui | sex | sab | dom
  period TEXT NOT NULL, -- Café | Lanche Manhã | Almoço | Lanche Tarde | Jantar | Ceia
  time_of_day TEXT NOT NULL DEFAULT '08:00',
  title TEXT NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS public.meal_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES public.meals(id) ON DELETE CASCADE,
  food_id UUID REFERENCES public.foods(id) ON DELETE SET NULL,
  food_name TEXT NOT NULL,
  quantity_label TEXT NOT NULL,
  calories NUMERIC(7,2) NOT NULL DEFAULT 0,
  protein_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  carbs_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  fat_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  substitutions JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.meal_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  meal_id UUID REFERENCES public.meals(id) ON DELETE SET NULL,
  period TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  source TEXT NOT NULL DEFAULT 'manual', -- manual | whatsapp_ai | portal_paciente
  is_approximate BOOLEAN NOT NULL DEFAULT false,
  reviewed_by_nutritionist BOOLEAN NOT NULL DEFAULT false,
  calories INTEGER NOT NULL DEFAULT 0,
  protein_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  carbs_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  fat_g NUMERIC(6,2) NOT NULL DEFAULT 0,
  consumed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hydration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  volume_ml INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'portal_paciente', -- portal_paciente | whatsapp_ai | nutricionista
  logged_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shopping_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
  diet_id UUID REFERENCES public.diets(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Lista da Semana',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shopping_list_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES public.shopping_lists(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity TEXT NOT NULL DEFAULT '1 un',
  category TEXT NOT NULL DEFAULT 'Outros', -- Hortifrúti | Proteínas | Grãos | Laticínios | Outros
  checked BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  nutritionist_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Consulta de Acompanhamento',
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_min INTEGER NOT NULL DEFAULT 45,
  modality TEXT NOT NULL DEFAULT 'online', -- online | presencial
  status public.appointment_status NOT NULL DEFAULT 'scheduled',
  notes TEXT,
  whatsapp_notified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
