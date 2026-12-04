-- ============================================================================
-- RCS Prime NutriFlow - Migration 06: Instâncias WhatsApp 1-Clique (Estilo Organiza-AI)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.whatsapp_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  instance_name TEXT NOT NULL,
  evolution_instance_id TEXT UNIQUE NOT NULL,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'disconnected', -- connected | connecting | disconnected | error
  qr_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.whatsapp_instances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace scoped whatsapp_instances" ON public.whatsapp_instances
  FOR ALL USING (
    public.has_role(auth.uid(), 'super_admin') OR
    workspace_id = public.get_user_workspace(auth.uid())
  );
