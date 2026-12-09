# Guia para a Nutricionista — Acompanhamento Glicêmico (NutriFlow + ControlGlic)

Este guia explica de forma simples como funciona o módulo de **Controle Glicêmico** integrado ao **RCS Prime NutriFlow**, pensado para acompanhar pacientes com **Diabetes (Tipo 1, Tipo 2, Gestacional), Pré-diabetes ou Resistência à Insulina** sem alterar a rotina dos demais pacientes.

---

## 1. Quando e onde ativar?

Você tem **duas formas** de ativar, e o recurso só aparece para os pacientes que realmente precisam:

### A) Na hora do cadastro do paciente
1. Acesse **Pacientes & Anamnese → Novo Paciente**.
2. Preencha os dados normais (nome, WhatsApp, peso, metas de calorias e água).
3. Marque a caixa **"Acompanhamento Glicêmico (Diabetes / Resistência à Insulina)"**.
4. Ao marcar, aparecerão 4 campos rápidos:
   - **Condição:** Diabetes Tipo 2, Diabetes Tipo 1, Pré-diabetes, Diabetes Gestacional ou Resistência à Insulina.
   - **Alvo Mínimo e Máximo (`mg/dL`):** já vem preenchido com o padrão `70` a `140 mg/dL` (você pode ajustar conforme o caso).
   - **Última HbA1c (`%`):** valor da última hemoglobina glicada.

### B) Em um paciente já cadastrado
1. Na tela **Pacientes**, clique em **Anamnese & Medidas** no card do paciente.
2. Na aba **Anamnese Clínica**, clique no botão **"Ativar Controle Glicêmico"** (você também pode desativar a qualquer momento).

> **Importante:** Pacientes que **não** tiverem essa opção marcada continuam vendo apenas Calorias, Hidratação e Peso — a tela deles fica 100% limpa.

---

## 2. O que muda no seu painel (Visão da Nutricionista)

- **Identificação visual:** Todo paciente com o módulo ativo ganha o selo **`Controle Glicêmico`** no card de Pacientes e o selo **`Glicemia`** na lista de Clientes Ativos da Visão Geral.
- **Nova aba no gráfico principal:** Na **Visão Geral → Central Nutricional em Tempo Real**, ao lado de *Calorias*, *Hidratação* e *Peso*, aparece automaticamente a 4ª aba **`Glicemia`**, mostrando a curva de medições dos pacientes monitorados.

---

## 3. Como funciona para o Paciente (Portal do Paciente)

Assim que você ativa o controle glicêmico para um paciente:
1. Ao entrar no **Portal do Paciente** (com o código mágico dele, ex.: `CAMILA-2026`), aparece automaticamente o card **"Controle Glicêmico (ControlGlic)"**.
2. O paciente informa:
   - **Medição (`mg/dL`)** — ex.: `118`
   - **Momento:** `Jejum`, `Pré-refeição`, `2h Pós-prandial` ou `Antes de dormir`
   - **Observação opcional** — ex.: *"após almoço com arroz integral"*
3. Ao clicar em **Registrar**:
   - O sistema converte automaticamente para `mmol/L`.
   - Classifica na hora se está **`Na meta`**, **`Baixa`** (hipoglicemia) ou **`Elevada`**.
   - O dado já fica visível no seu painel de nutricionista.

---

## 4. Texto pronto para você enviar para a Nutricionista

> *"Oi [Nome da Nutricionista]! No seu painel do NutriFlow agora temos um módulo integrado de **Controle Glicêmico** para pacientes com diabetes, pré-diabetes ou resistência à insulina.*
>
> *Funciona assim: na hora de cadastrar um paciente (ou depois, dentro da Anamnese), é só marcar a opção **Acompanhamento Glicêmico** e definir a faixa-alvo (ex: 70–140 mg/dL).*
>
> *Quando você ativa isso:*
> *1. No **Portal do Paciente**, libera um painel para ele registrar as medições de glicemia (jejum, pré e pós-refeição), com alerta imediato se está na meta ou fora.*
> *2. No seu **Painel Principal**, aparece a aba **Glicemia** ao lado de Calorias, Hidratação e Peso para você acompanhar a evolução junto com o plano alimentar.*
> *3. Para os pacientes que não são diabéticos, não muda nada — o sistema continua igualzinho!*
>
> *Você já pode testar na paciente modelo **Camila Ferreira** (código `CAMILA-2026`), que já está com o módulo ativado!"*
