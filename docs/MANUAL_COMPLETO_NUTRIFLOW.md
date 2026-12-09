# Manual Completo — RCS Prime NutriFlow (com Módulo ControlGlic)

Este manual foi criado em linguagem simples para você **entender todo o sistema por dentro** e **apresentar com segurança para nutricionistas, nutrólogos e clínicas**.

---

## Sumário
1. [Visão Geral: O que é o sistema](#1-visão-geral-o-que-é-o-sistema)
2. [Os 3 Perfis de Acesso](#2-os-3-perfis-de-acesso)
3. [Passo a Passo da Nutricionista](#3-passo-a-passo-da-nutricionista)
4. [Módulo de Controle Glicêmico (Diabetes / Resistência à Insulina)](#4-módulo-de-controle-glicêmico)
5. [Portal do Paciente (Acesso sem senha)](#5-portal-do-paciente)
6. [Central WhatsApp IA & Proteção Anti-Ban (7 Camadas)](#6-central-whatsapp-ia--proteção-anti-ban)
7. [O que são Requisições de IA e como cobrar excedentes](#7-o-que-são-requisições-de-ia-e-como-cobrar-excedentes)
8. [Diferenças entre os Planos (Iniciante, Profissional e Premium)](#8-diferenças-entre-os-planos)
9. [Modo Demonstração vs. Produção (Supabase)](#9-modo-demonstração-vs-produção-supabase)

---

## 1. Visão Geral: O que é o sistema
O **RCS Prime NutriFlow** é uma plataforma completa para gestão nutricional e metabólica. Ele une em um só lugar:
- Prontuário completo, anamnese e avaliação física;
- Montagem de plano alimentar com a **Tabela TACO / TBCA** e substituições;
- Lista de compras automática para o paciente;
- **Controle Glicêmico (ControlGlic)** integrado para pacientes diabéticos;
- **Robô de WhatsApp com Inteligência Artificial** que lê fotos, áudios e textos das refeições e medições de glicemia.

---

## 2. Os 3 Perfis de Acesso

1. **Nutricionista / Clínica:** onde o profissional gerencia os pacientes, dietas, agenda, mensagens, glicemia e automação do WhatsApp.
2. **Portal do Paciente:** onde o paciente vê sua dieta do dia, lista de compras, registra água, peso e glicemia.
3. **Super Admin (Seu painel de gestão SaaS):** onde **você** (dono do sistema) gerencia todas as clínicas clientes, define preços, controla limites de IA e calcula excedentes.

---

## 3. Passo a Passo da Nutricionista

1. **Visão Geral (`/dashboard`):** mostra pacientes ativos, adesão média, consultas agendadas, registros enviados pelo WhatsApp IA aguardando validação e o gráfico **Central Nutricional em Tempo Real** (*Calorias*, *Hidratação*, *Peso* e *Glicemia*).
2. **Pacientes & Anamnese (`/pacientes`):** cadastro com sanitização automática de telefone brasileiro (`55 + DDD + número`), geração automática do **Código Mágico do Portal** (ex.: `CAMILA-2026`), anamnese clínica, avaliação física com IMC e controle de aceite LGPD.
3. **Plano Alimentar & TACO (`/plano-alimentar`):** montagem do cardápio de Segunda a Domingo com substituições equivalentes, cadastro de alimentos personalizados e exportação em PDF.
4. **Lista de Compras (`/compras`):** gerada automaticamente a partir do cardápio semanal do paciente, separada por *Hortifrúti*, *Proteínas*, *Grãos*, *Laticínios* e *Outros*.
5. **Agenda (`/agenda`) e Mensagens (`/mensagens`):** controle de consultas online/presenciais e chat direto entre equipe clínica (Nutricionista + Nutrólogo) e paciente.

---

## 4. Módulo de Controle Glicêmico

Pensado para não poluir a tela de quem não precisa:
- **Como ativar:** No cadastro de **Novo Paciente** (marcando *"Acompanhamento Glicêmico"*) ou depois em **Anamnese & Medidas → Ativar Controle Glicêmico**.
- **Configuração:** Define a condição (*Diabetes Tipo 1, Tipo 2, Pré-diabetes, Gestacional ou Resistência à Insulina*), a faixa-alvo em `mg/dL` (padrão `70–140 mg/dL`) e a última `HbA1c`.
- **Resultado:** Libera a aba **Glicemia** no painel da nutricionista e o card de registro rápido de glicemia no **Portal do Paciente** (com conversão automática para `mmol/L` e selo `Na meta`, `Baixa` ou `Elevada`).

---

## 5. Portal do Paciente
O paciente não precisa lembrar senha: ele digita o código mágico (ex.: `CAMILA-2026`) e já acessa:
- Resumo de calorias e macros do dia;
- Botões rápidos de hidratação (`+200 ml`, `+300 ml`, `+500 ml`);
- Atualização de peso e consulta;
- Card de **Controle Glicêmico** (quando ativo para ele);
- Cardápio com trocas e Lista de Compras para usar no mercado.

---

## 6. Central WhatsApp IA & Proteção Anti-Ban
O robô funciona em **5 etapas automáticas**:
1. **Recepção & Filtro:** ignora grupos (`@g.us`) e status;
2. **Identificação `+55`:** encontra o paciente pelo número sanitizado;
3. **Mídia & Texto:** lê foto do prato, transcreve áudio ou lê texto;
4. **Agente OpenAI:** consulta a Base de Conhecimento da clínica e estima calorias/macros;
5. **Registro & Resposta:** lança no diário marcado como *estimativa aproximada* para a nutricionista revisar e responde ao paciente.

Para evitar bloqueio do chip da clínica, a **Proteção Anti-Ban de 7 Camadas** aplica delay aleatório, envio em lotes, limite por hora e 24h, horário de descanso noturno, trava anti-duplicidade e variação automática de texto (Spintax).

---

## 7. O que são Requisições de IA e como cobrar excedentes

- **O que é 1 requisição?** É **1 vez que a Inteligência Artificial é acionada no mês** (ex.: analisar foto de prato, transcrever áudio de refeição, registrar glicemia por mensagem natural ou sugerir cardápio).
- **O que NÃO gasta requisição?** Chat normal, registrar água, consultar cardápio, usar lista de compras ou cadastrar pacientes.
- **Como calcular excedente no Super Admin:**
  - Fórmula: `Excedente = máximo(0, Usado no Mês - Limite do Plano) × Valor por Req Excedente`.
  - No **Painel Super Admin**, você define o valor unitário do excedente (ex.: `R$ 0,25/req`) e o painel já calcula automaticamente o valor total a cobrar de cada clínica.

---

## 8. Diferenças entre os Planos

| Recurso | Iniciante | Profissional | Premium |
| :--- | :---: | :---: | :---: |
| Pacientes ativos | Até 15 | Até 50 | Ilimitados |
| Requisições IA / mês | 100 reqs | 300 reqs | 2.000 reqs |
| Portal do Paciente & Tabela TACO | Sim | Sim | Sim |
| Controle Glicêmico (ControlGlic) | Sim | Sim | Sim |
| Agenda & Anamnese Clínica | Não | Sim | Sim |
| WhatsApp + Anti-Ban 7 Camadas | Não | Sim | Sim |
| Múltiplas instâncias WhatsApp | Não | Não | Sim |
| Exportação PDF/CSV & Suporte Prioritário | Não | Não | Sim |

- **Valores comerciais:** na tela pública e na tela da clínica não aparecem preços fixos — aparece **"Consultar o Agente de Vendas: (22) 99219-6411"**. Os valores reais ficam sob seu controle exclusivo no **Painel Super Admin**.

---

## 9. Modo Demonstração vs. Produção (Supabase)
- **Agora (Demonstração na Vercel):** funciona 100% no navegador com dados de exemplo (`localStorage`), ideal para apresentações comerciais rápidas.
- **Produção (Nuvem real):** toda a estrutura do **Supabase** já está pronta nas pastas `supabase/migrations/` (7 arquivos SQL) e `supabase/functions/` (6 Edge Functions). Quando fechar com clientes reais, basta conectar as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` na Vercel e aplicar as migrations no Supabase.
