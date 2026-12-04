-- ============================================================================
-- RCS Prime NutriFlow - Migration 05: Clínicas Multi-Profissionais, CRM/CRN e Mensagens Clínicas
-- ============================================================================

-- 1. Feature flag Modo Clínica no Workspace (controlada pelo Super Admin)
ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS is_clinic BOOLEAN NOT NULL DEFAULT false;

-- 2. Profissão e Conselho no Perfil (Nutricionista = CRN | Nutrólogo = CRM + RQE)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profession_type TEXT NOT NULL DEFAULT 'nutricionista',
  ADD COLUMN IF NOT EXISTS council_type TEXT NOT NULL DEFAULT 'CRN',
  ADD COLUMN IF NOT EXISTS rqe TEXT;

-- 3. Membros da Clínica (Multi-profissional: vários Nutricionistas e Nutrólogos no mesmo workspace)
CREATE TABLE IF NOT EXISTS public.workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  profession_type TEXT NOT NULL DEFAULT 'nutricionista', -- nutricionista | nutrologo
  council_type TEXT NOT NULL DEFAULT 'CRN',              -- CRN | CRM
  council_number TEXT NOT NULL,
  rqe TEXT,
  is_clinic_admin BOOLEAN NOT NULL DEFAULT false,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Equipe de Cuidado vinculada ao Paciente (atendimento solo ou integrado Nutrólogo + Nutricionista)
CREATE TABLE IF NOT EXISTS public.patient_care_team (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.workspace_members(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(patient_id, member_id)
);

-- 5. Mensagens Clínicas internas entre Nutricionista/Nutrólogo e Paciente
CREATE TABLE IF NOT EXISTS public.clinical_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL, -- professional | patient
  sender_member_id UUID REFERENCES public.workspace_members(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL,
  sender_council TEXT,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clinical_messages_patient
  ON public.clinical_messages (patient_id, created_at DESC);

ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_care_team ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members scoped read/write" ON public.workspace_members
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    workspace_id = public.get_user_workspace(auth.uid())
  );

CREATE POLICY "Patient care team scoped access" ON public.patient_care_team
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    workspace_id = public.get_user_workspace(auth.uid()) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );

CREATE POLICY "Clinical messages scoped access" ON public.clinical_messages
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    (workspace_id = public.get_user_workspace(auth.uid()) AND public.has_role(auth.uid(), 'nutricionista')) OR
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND p.user_id = auth.uid())
  );
