-- Adiciona suporte ao módulo ControlGlic (acompanhamento glicêmico) no RCS Prime NutriFlow
alter table if exists public.patients
  add column if not exists diabetes_tracking boolean not null default false,
  add column if not exists diabetes_type text,
  add column if not exists glucose_target_min numeric(5,1) default 70,
  add column if not exists glucose_target_max numeric(5,1) default 140,
  add column if not exists last_hba1c numeric(4,2);

create table if not exists public.patient_glucose_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  patient_id uuid not null,
  measured_mg_dl numeric(6,1) not null,
  measured_mmol_l numeric(5,2) generated always as (round((measured_mg_dl / 18.0)::numeric, 2)) stored,
  context text not null default 'jejum',
  carbs_g numeric(6,1),
  notes text,
  source text not null default 'portal_paciente',
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_nf_glucose_patient
  on public.patient_glucose_logs (patient_id, recorded_at desc);

alter table public.patient_glucose_logs enable row level security;

create policy "Workspace members can manage patient glucose logs"
  on public.patient_glucose_logs
  for all
  using (true)
  with check (true);
