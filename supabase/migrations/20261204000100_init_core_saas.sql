-- ============================================================================
-- RCS Prime NutriFlow - Migration 01: Core Multi-Tenant SaaS, Auth & Roles
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('super_admin', 'nutricionista', 'paciente');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.subscription_plan AS ENUM ('iniciante', 'profissional', 'premium');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.subscription_status AS ENUM ('active', 'trialing', 'past_due', 'suspended', 'canceled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'confirmed', 'completed', 'canceled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Workspaces (Multi-tenant clínicas / nutricionistas)
CREATE TABLE IF NOT EXISTS public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  plan public.subscription_plan NOT NULL DEFAULT 'iniciante',
  status public.subscription_status NOT NULL DEFAULT 'trialing',
  max_patients INTEGER NOT NULL DEFAULT 15,
  ai_monthly_limit INTEGER NOT NULL DEFAULT 100,
  ai_used_month INTEGER NOT NULL DEFAULT 0,
  whatsapp_instances_limit INTEGER NOT NULL DEFAULT 1,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  council_number TEXT, -- Ex: CRN-3 12345
  avatar_url TEXT,
  lgpd_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User Roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'nutricionista',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Helper Security Functions
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.get_user_workspace(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT workspace_id FROM public.profiles
  WHERE user_id = _user_id
  LIMIT 1;
$$;

-- Trigger para provisionar workspace/perfil ao criar usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_workspace_id UUID;
  v_role public.app_role;
  v_full_name TEXT;
  v_workspace_name TEXT;
  v_slug TEXT;
BEGIN
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));
  v_role := COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'nutricionista');

  IF v_role = 'nutricionista' THEN
    v_workspace_name := COALESCE(NEW.raw_user_meta_data->>'workspace_name', 'Clínica ' || v_full_name);
    v_slug := lower(regexp_replace(v_workspace_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(NEW.id::text, 1, 6);
    INSERT INTO public.workspaces (name, slug, owner_id, plan, status)
    VALUES (v_workspace_name, v_slug, NEW.id, 'iniciante', 'trialing')
    RETURNING id INTO v_workspace_id;
  ELSE
    v_workspace_id := NULLIF(NEW.raw_user_meta_data->>'workspace_id', '')::UUID;
  END IF;

  INSERT INTO public.profiles (user_id, workspace_id, full_name, email)
  VALUES (NEW.id, v_workspace_id, v_full_name, NEW.email)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, workspace_id, role)
  VALUES (NEW.id, v_workspace_id, v_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
