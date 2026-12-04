# RCS Prime NutriFlow

Plataforma SaaS multi-tenant para clínicas e nutricionistas, unificando **Painel do Nutricionista**, **Portal do Paciente**, **Central WhatsApp com Anti-Ban de 7 Camadas**, **Fluxo WhatsApp IA (5 Nós)** e **Painel Super Admin**.

## Modo Demonstração Unificado (sem configurar banco)

Execute localmente e clique nos botões de Demonstração na tela inicial (`Nutricionista`, `Portal do Paciente` ou `Super Admin`).  
Os três perfis compartilham o mesmo estado local (`localStorage`), permitindo testar na prática a sincronização entre clínica, paciente e administração SaaS.

Códigos de acesso rápido do Portal do Paciente (em `/auth`):
- `CAMILA-2026`
- `RAFAEL-2026`
- `JULIANA-2026`

## Rodando localmente

```bash
npm install
npm run dev
```

## Conectando ao seu novo projeto Supabase

1. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Aplique as migrations limpas em `supabase/migrations/`:
   - `20261204000100_init_core_saas.sql`
   - `20261204000200_patients_clinical_and_plans.sql`
   - `20261204000300_whatsapp_antiban_ai_and_rls.sql`
   - `20261204000400_seed_taco_foods.sql`
3. Faça deploy das Edge Functions em `supabase/functions/` (`nf-webhook-evolution`, `whatsapp-dispatcher`, `generate-diet-suggestion`, `create-checkout`, `stripe-webhook`).
