# Checkpoint 0 — Reconciliação (Doopla Master Plan v1.1)

- **Data:** 2026-12-01 · **Atualizado em:** 2026-12-02, incorporando a revisão da fundadora com o ChatGPT
- **Branch:** `feature/previa-booking-contratante` · **HEAD no momento da redação original:** `f5b7d822` (commit deste documento: `386863a`; revisão de 02/12: `3b63984`)
- **Autor:** Claude Code (Principal AI Engineer, per `docs/ai/AI_ENGINEERING_CHARTER.md`)
- **Destinatária:** fundadora Doopla · **Revisão de arquitetura de IA:** ChatGPT (Head of AI), onde aplicável
- **Status:** Etapa de reconciliação documental **APROVADA** pela fundadora em 02/12/2026, com 11 orientações/ajustes obrigatórios (seção 0.1) e lista explícita do que pode começar a ser implementado (seção 4). **Esta aprovação não autoriza deploy em produção, migration de produção, mudança estrutural de runtime, billing real ou o motor de negociação novo — cada um desses segue exigindo revisão específica.**
- **Gate do Master Plan que este documento satisfaz:** Fase 0 "Reconciliação" — entrega *HEAD, matriz atual, contrato API/migração, ownership, baseline*; saída = "PR de documentação aprovado; não apagar produção".
- **Metodologia:** leitura integral do pacote (`DOOPLA_APP_MASTER_PLAN.md` 243 linhas, `DOOPLA_AI_ENGINEERING_SCOPE.md` 67 linhas, auditoria `auditoria-painel-artista-doopla.md` 302 linhas), amostragem de 6 das 78 telas de referência, 5 verificações paralelas (read-only, sem alterar nenhum arquivo) contra o HEAD atual cruzando cada uma das 22 seções do plano com evidência de código real, spot-checks próprios sobre os achados de maior risco, releitura integral dos ADRs 0004/0012/0015, confirmação do commit em produção via API do GitHub/Vercel, e execução direta da suíte de testes atual (web + mobile) para a baseline reproduzível pedida pela fundadora.

---

## 0. Propósito e escopo deste documento

Este é o Checkpoint 0 exigido pelo Master Plan antes de qualquer alteração de código fora do que já está explicitamente aprovado. Ele **não autoriza** nada além de si mesmo e do que a seção 0.1/4 explicitamente listam — nenhuma migration, nenhuma ferramenta de escrita nova, nenhuma mudança de arquitetura foi tocada para produzir este documento. Reafirmando por escrito as restrições vinculantes do próprio plano, porque este checkpoint depende delas:

- **Não é autorização para reescrita big-bang.** Não recomeçar o app do zero.
- **Não substituir o backend sem alinhamento com o engenheiro de IA (Cherif/Slash AI).** Nenhum banco paralelo, nenhuma duplicação de dados.
- **Nenhuma ação externa real, cobrança, envio ou publicação em loja durante testes.** Sandbox e contas de teste sempre.
- **Preservar o que já funciona em produção.** O painel web autenticado do artista (sidebar, mascote, olhos animados, identidade, tipografia, shell desktop) mantém paridade funcional + melhorias pontuais aprovadas — **não é redesign visual** — com a **exceção já aprovada**: o novo grid full-bleed de `/encontrar` e o layout de perfil público construídos nesta sessão ficam como estão, não revertem.
- **Toda divergência técnica ou comercial é decisão da fundadora, nunca dedução silenciosa.** Este documento sinaliza cada uma encontrada com uma recomendação minha — recomendação nunca substitui a aprovação dela quando necessária (migration, runtime, push, deploy).
- **As 78 telas de `03_VISUAL/` são reconstruções estáticas com dados fictícios e logo aproximado.** Usar sempre os componentes oficiais do repositório, nunca redesenhar o logo a partir das imagens, nunca tratar os dados mockados como produção.

## 0.1 Decisões da fundadora (02/12/2026, pós-revisão com ChatGPT)

A fundadora revisou a versão de 01/12 deste documento com o ChatGPT e aprovou a etapa de reconciliação, com 11 orientações. Transcritas e com a atualização correspondente deste documento ao lado de cada uma — nenhuma foi simplificada ou respondida por mim sem marcação explícita de onde ainda falta trabalho técnico.

| # | Decisão da fundadora | Onde este documento foi atualizado |
|---|---|---|
| 1 | Home institucional do site **preservada**; a abertura minimalista V01 é do **app mobile**, não da web. Painel web do artista mantém identidade/mascote/olhos (sem mudança da diretriz já vinculante). Painel do **booker** deve evoluir para a identidade atual da Doopla, abandonando a interface bege legada. | ID 01 e ID 18 (seção 2), pendência #1/#6 (seção 5) — de "aberto" para "decidido" |
| 2 | Unificar perfil público + perfil de comunidade + perfil de `/encontrar`. Uma pessoa = uma identidade/conta, podendo exercer artista/contratante/booker por permissão — nunca cadastros/históricos separados por papel. Comunidade/descoberta seguem as regras padrão do plano. | ID 03, ID 04 (seção 2), pendência #2 (seção 5), plano de PRs (seção 4, item sobre unificação visual) |
| 3 | **Não aprovado**: tags informais como estrutura de projeto multiartista. Precisa de estrutura mínima formal (projeto, requisitos por função, negociações relacionadas, orçamento global+por papel, comparação de candidatos, múltiplos bookings) — faseável, mas real. Revisar o ADR 0015. | **Feito**: `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md`, nova seção "Rodada 2 (02/12/2026)" — tabela `hiring_projects` nova + FK real em `hiring_needs.project_id` + orçamento por papel, substituindo a recomendação original de adiar. Refletido em ID 05 (seção 2) |
| 4 | Aprovada infraestrutura de busca **compartilhada**: `/encontrar` real primeiro, depois reusada por Network Intelligence, comunidade, Career Intelligence e Talent Scouting de agências. Nenhum motor independente. Nenhum fluxo real de contratação vinculado a perfil fictício. | ID 02/ID 16 (seção 2), pendência #7 — resolvida (sequenciamento confirmado), seção 3 (interface `recommendation`) |
| 5 | Aprovado o desenho da entidade canônica de clientes. Migração: sandbox, dedup conservadora, trilha de auditoria, revisão de casos ambíguos, backup e estratégia de recuperação. **Nenhuma migration em produção sem aprovação.** | ID 11 (seção 2) — requisitos adicionados explicitamente à linha, não só à narrativa; pendência #3 (seção 5) |
| 6 | Memória: funcional, transparente, consultável, corrigível, removível. Diferenciar preferências/fatos/observações/contatos/autorizações. **Esclarecer o que dos ADRs 0004/0012 está conectado ao runtime vs. isolado.** Memória removida nunca influencia resposta futura; retenção legal é separada. | ID 19 (seção 2) — reescrita com achado de código novo (ver 1.5); pendência #4 (seção 5) |
| 7 | Toda ação de IA respeita permissões de profissional/equipe/agência. **`billing_enabled` sozinho não pode conceder entitlement pago** — exige confirmação legítima de pagamento OU autorização administrativa auditada. Testes de acesso indevido diretamente nas APIs. | ID 20 (seção 2) — correção explícita da minha própria recomendação original; seção 4 (critério de teste) |
| 8 | Continuidade app↔WhatsApp para artistas, contratantes **e equipes** (não só artistas). Deep link de volta à tela correspondente no app. Nunca presumir acesso a conversa/grupo fora da integração oficial. | ID 07/ID 17 (seção 2), seção 3 (interface `conversation`) |
| 9 | Arquitetura com Cherif deve contemplar B2C, artistas com equipe própria, marketplace, comunidade, Network Intelligence, operações B2B multiartista. Nenhum backend paralelo/duplicação/implementação concorrente. Contrato de integração apresentado e alinhado com Cherif **antes** de mudança estrutural. | Seção 3 — agora também documento próprio `docs/master-plan/CONTRATO_INTEGRACAO_CHERIF.md`, para envio direto |
| 10 | **Autorizado começar já**, em PRs pequenos separados: CI mobile (lint/typecheck/test/build dev); unificação **visual** dos componentes de perfil sem mexer no modelo de dados antes do alinhamento; Hub Carreira com funcionalidades reais existentes; planejamento da evolução visual do booker. **Não autorizado**: migration de produção, mudança estrutural de runtime, billing real, motor de negociação novo — sem revisão específica. | Seção 4 — reescrita para refletir exatamente esta lista |
| 11 | Enviar documentos integrais dos ADRs 0015/0012/0004 + contrato Cherif + baseline reproduzível de testes + confirmação do commit em produção. Atualizar este Checkpoint 0. Preservar as 22 seções do plano integralmente, sinalizando toda divergência. Esta aprovação **não autoriza deploy em produção**. | Esta atualização inteira; seção 1.3/1.4 (commit em produção + baseline); arquivos enviados separadamente |

---

## 1. Estado real de branch, commit e divergência

**Requisito do plano (item 1 do "Primeiro checkpoint"):** confirmar branch e commit realmente implantados vs. o que a auditoria de 30/11 examinou (`claude/categoria-b-supabase-env-qsbdq9` @ `07d3c5d`), sem presumir o branch antigo `claude/doopla-backend-login-db-fj5j3y` (parado desde 25/08).

### 1.1 Correção de um achado anterior desta mesma sessão

Uma verificação anterior, feita ainda durante a leitura inicial da auditoria, havia concluído "`feature/previa-booking-contratante` contém `claude/categoria-b-supabase-env-qsbdq9` como ancestral direto, 59 commits à frente, zero divergência". Essa checagem foi refeita do zero, com o repositório convertido de clone raso (`shallow`) para clone completo (`git fetch --unshallow`) e cada comando validado por código de saída explícito — porque um clone raso pode produzir resultados de ancestralidade enganosos, e o número "59" não bateu na nova checagem.

| Comando | Resultado |
|---|---|
| `git rev-parse --is-shallow-repository` (antes) | `true` — explica a checagem anterior não confiável |
| `git fetch --unshallow` | histórico completo obtido |
| `git rev-parse origin/claude/categoria-b-supabase-env-qsbdq9` | `07d3c5d9486e9b98b9c52919c94809dd165bcdc0` — **idêntico** ao commit citado pelo plano; o branch não se moveu desde a auditoria |
| `git merge-base origin/claude/categoria-b-supabase-env-qsbdq9 HEAD` | `269ee8e2eb27b2434d899691324ad8e55f3a4993` |
| `git merge-base --is-ancestor 269ee8e... HEAD` | exit 0 → **confirmado ancestral de HEAD** |
| `git diff --stat 269ee8e... 07d3c5d^2` | **vazio** → árvore de arquivos idêntica |
| `git log --oneline 269ee8e...HEAD \| wc -l` | **36** commits (no momento da redação original; cresce a cada push) |

### 1.2 O que isso significa, em português

`07d3c5d` (o commit que a auditoria examinou) é, ele mesmo, um merge commit do GitHub: *"Merge pull request #14 from feature/previa-booking-contratante"*. Em algum momento esta mesma branch, quando estava no commit `269ee8e`, foi mesclada de volta em `claude/categoria-b-supabase-env-qsbdq9` via PR — foi esse estado que a auditoria de 30/11 leu. Desde então, `feature/previa-booking-contratante` seguiu em frente (nunca sofreu rebase/reset) e acumulou commits novos — todo o trabalho de `/encontrar` desta sessão. A única coisa "não ancestral" entre os dois branches é o próprio objeto de merge commit `07d3c5d` — inevitável topologicamente, não uma perda de trabalho.

**Conclusão:** zero código ou decisão que a auditoria de 30/11 examinou foi perdido, sobrescrito ou diverge do estado atual. Como evidência adicional de continuidade: `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md`, escrito em 01/12 por uma sessão anterior do Claude Code dentro deste mesmo trabalho, audita o branch no commit `12d29d0` — também confirmado ancestral de HEAD. Mesma linha histórica, sem ramificação.

### 1.3 Commit efetivamente implantado em produção (item 11 da fundadora)

Importante separar duas perguntas diferentes, que não têm a mesma resposta:

**(a) Qual código está servindo o site de produção agora?** Consultado via API de deployments do GitHub (que reflete os deploys reais do Vercel, não a configuração de "branch padrão" do GitHub — essa configuração, hoje apontando pro branch antigo `claude/doopla-backend-login-db-fj5j3y`, é só um metadado do repositório e **não** corresponde ao que está no ar; confirmado que os dois podem divergir, exatamente o tipo de confusão que o plano pediu pra nunca presumir):

```
gh api "repos/eriosleite-dev/doopla/deployments?environment=production&per_page=5"
→ mais recente: sha 07d3c5d9486e9b98b9c52919c94809dd165bcdc0, 2026-12-01T01:13:27Z
```

**O commit em produção agora é exatamente `07d3c5d`** — o mesmo que a auditoria de 30/11 examinou. Nenhum dos 36+ commits desta sessão (grid full-bleed, perfil expandido, migrations 0133-0138, este próprio Checkpoint 0) chegou à produção — todos os deploys recentes (`386863a`, `59edc66`, `f5b7d82`, etc.) aparecem só como `"environment":"Preview"`. Confirma, com evidência direta de API em vez de suposição, que "preservar o que já funciona em produção" é hoje uma garantia automática: não há como a sessão ter regredido produção, porque produção está parada exatamente onde a auditoria a leu.

**(b) Quais migrations foram de fato aplicadas no banco de produção?** **Isto eu não consigo verificar sozinho** — não tenho acesso de execução ao Postgres de produção (mesma limitação de sempre, por isso toda migration desta sessão foi entregue como SQL pra fundadora rodar e confirmar com "rodei"). Achado relevante da seção 1.5 abaixo: as migrations 0115/0116 (núcleo de memória de contatos, ADR 0004) **existem como arquivo `.sql` no repositório hoje**, mas os próprios ADRs que as descrevem terminam explicitamente com "nenhuma migration aplicada em staging/produção" — ou seja, estarem commitadas no branch não significa terem sido rodadas no banco real. **Preciso que a fundadora confirme** quais migrations (por número) já foram aplicadas no Supabase de produção, já que isso não aparece em nenhum lugar que eu possa consultar via git/GitHub.

### 1.4 Baseline reproduzível de testes (item 11 da fundadora)

Executado agora, nesta revisão, contra o HEAD atual — comandos reproduzíveis por qualquer pessoa com o repo clonado:

| Alvo | Comando | Resultado |
|---|---|---|
| Web — typecheck | `npx tsc --noEmit` (raiz do repo) | **0 erros** |
| Web — lint | `npm run lint` | **0 erros**, 2 warnings pré-existentes e não relacionados (`add-connection-modal.tsx` — diretiva eslint-disable não usada; `layout.tsx` — aviso de fonte customizada do Next) |
| Web — testes | `npm test` | **495 testes passando / 495, 48 arquivos**, 5.38s. Uma linha de `stderr` aparece durante `observability.test.ts` ("log_ai_usage_event falhou... timeout após 5000ms") — é o próprio teste exercitando deliberadamente o caminho de falha best-effort de telemetria e confirmando que não derruba o ciclo principal; o teste passa |
| Mobile — typecheck | `npx tsc --noEmit` (dentro de `mobile/`, **não existe script `typecheck` no `package.json`** — rodado direto) | **0 erros** |
| Mobile — lint | — (seção 1.4-A abaixo, após o PR de CI mobile) | **Não existia configuração de lint no mobile até o PR de CI mobile** (nenhum `.eslintrc`/`eslint.config.*`) — confirma a auditoria ("sem CI mobile") |
| Mobile — testes | — | **Não existia nenhum arquivo de teste no mobile até o PR de CI mobile** (`find` por `*.test.ts(x)`/`*.spec.ts` vazio) — mesmo achado acima |

### 1.4-A Atualização — PR de CI mobile implementado (02/12/2026)

Com o PR de CI mobile (autorizado pela fundadora, item 10) implementado e validado a partir de um `npm ci` limpo:

| Alvo | Resultado |
|---|---|
| Mobile — typecheck | **0 erros**, incluindo o novo arquivo de teste (precisou adicionar `"types": ["jest"]` ao `tsconfig.json`, que não reconhecia `describe`/`it`/`expect` sem isso) |
| Mobile — lint (`eslint-config-expo`, flat config) | **45 erros + 7 warnings pré-existentes**, agora medidos pela primeira vez. Por arquivo: `MascotBall.tsx` (21), `BottomSheet.tsx` (12), `ChartCard.tsx` (3), demais arquivos com 1-2 cada. Por regra: `react-hooks/refs` (37 — leitura de `.current` durante render, regra nova e mais estrita do `eslint-plugin-react-hooks` v7), `react-hooks/set-state-in-effect` (8), `@typescript-eslint/no-unused-vars` (5), `react-hooks/exhaustive-deps` (1), `@typescript-eslint/array-type` (1). **Decisão de escopo:** não corrigidos nesta PR — são pré-existentes (nunca foram pegos porque não havia lint), não uma regressão introduzida por ela, e quase metade vive em `MascotBall.tsx`, o componente de mascote/olhos que o Master Plan protege explicitamente. CI roda o lint mas com `continue-on-error: true` (não bloqueia), para nunca deixar o número crescer sem ninguém perceber, mas sem forçar uma correção de escopo maior dentro de um PR que era só "montar a infraestrutura". Decisão de tornar bloqueante (e quando corrigir o que já existe, sobretudo o mascote) fica para a fundadora |
| Mobile — testes | **2/2 passando** (`StatusPill.test.tsx`, primeiro teste do mobile — componente puro escolhido deliberadamente para validar jest-expo + React Native Testing Library de ponta a ponta antes de testes mais complexos) |
| Mobile — build | `expo export --platform ios --platform android` roda limpo, sem nenhuma env var — gera bundle Hermes real para as duas plataformas (3.9MB Android, 3.7MB iOS). Não é build nativo completo (isso exigiria EAS Build, conta/créditos externos, fora de escopo deste PR) — é a verificação mais forte possível sem depender de serviço externo |
| Dependências que precisaram de ajuste manual (`npx expo install` sozinho não resolveu) | `eslint` precisou ser fixado em `^9.39.0` (a resolução automática pegou `^10.16.0`, incompatível com `eslint-plugin-react@7.37.5` que `eslint-config-expo` ainda usa — erro real reproduzido, não suposição); `@react-native/jest-preset` precisou ser fixado em `0.86.3` exato (resolução automática pegou `^0.88.1`, que não bate com o `react-native@0.86.3` do projeto); `@testing-library/react-native` precisou voltar de `^14.1.1` para `^13.3.3` (a v14 depende de um pacote novo `test-renderer@^1.0.0` que não funcionou nesta combinação — `render()` falhava silenciosamente; a v13 usa o já presente e já compatível `react-test-renderer@19.2.3` em vez disso). Instalação precisa de `--legacy-peer-deps` por uma tensão de peer dependency pré-existente e sem relação com este PR (tooling de suporte web que o `expo-router` empacota pede `react-dom@19.3.x`, que por sua vez pede `react@^19.3.1` — o projeto fixa `react@19.2.3`) |

**Conclusão da baseline:** o lado web está em estado limpo e testado (0 erros em typecheck/lint, suíte inteira passando) — qualquer regressão futura é detectável. O lado mobile tem typecheck limpo mas **zero infraestrutura de lint/teste** — não é uma regressão a corrigir, é a lacuna que o PR de CI mobile (já autorizado) precisa preencher desde a base, não só adicionar um workflow do GitHub Actions em cima de scripts que não existem ainda.

### 1.5 Esclarecimento sobre ADRs 0004/0012 — o que está conectado ao runtime, o que está isolado (item 6 da fundadora)

Pedido explícito: "Esclarecer quais componentes dos ADRs 0004 e 0012 estão efetivamente conectados ao runtime e quais ainda estão isolados." Verificado por leitura de código agora, não por citação dos próprios ADRs (que descrevem o que foi verdade no momento em que foram escritos, 15/10):

| Componente | Existe como código? | Conectado ao runtime real? |
|---|---|---|
| `memory-policy.ts` (funções puras: `proposeMemory`/`reviewMemory`/`revokeMemory`/`selectContextMemories`/`resolveMemorySupersessionCandidate`) | Sim | **Sim, importado em 7 arquivos reais do runtime**: `memory-confirmation-flow.ts`, `professional-memories.ts`, `concierge/pending-followups.ts`, `conversation-state/types.ts`, `tools/get-professional-learned-preferences.ts`, `learning/memory-confirmation-recognizer.ts`, `learning/preference-recognizer.ts`. Isto **contradiz e corrige** a linha da minha própria matriz original (seção 2, ID 19) que, citando só o comentário de cabeçalho do arquivo, dizia "módulo 100% isolado" — o comentário descrevia o estado de 15/10, não o atual |
| Fluxo de confirmação de memória (`memory-confirmation-flow.ts`, Task #72/ADR 0012) | Sim, código real em produção | **Sim, mas atrás de uma flag desligada por padrão**: `app_settings.professional_memory_confirmation_enabled`. Migration `0125_professional_memory_confirmation.sql` a insere com valor `'false'` — comentário da própria migration: "nasce 'false'... até a fundadora ligar isto explicitamente, numa migration própria". Busquei em **todas** as 138 migrations: nenhuma outra referência a essa chave — nenhuma migration commitada a liga. Ou seja: o código está escrito, testado e no caminho real do `pipeline.ts`, mas funcionalmente inerte até essa flag ser ligada (por uma migration nova, ou manualmente no banco — o que eu não tenho como ver) |
| `subject_key` em `professional_memories` (ADR 0012, item 4.2) | **Sim — implementado**: migrations `0126_professional_memories_subject_key.sql` e `0127_fix_propose_professional_memory_overload.sql` existem no repo, citando "Task #76 (4.2/ADR 0012)" explicitamente | Mesma flag acima — a coluna existe, mas sem a confirmação ligada (item 4.3 do ADR 0012), toda memória proposta nasce com `subject_key=null`, exatamente como o próprio comentário da migration 0126 antecipa |
| `professional_contact_memories` (ADR 0004, Rodada 3 — memória de contato "fala com a Marina") | **Sim — migration `0115_professional_contact_memories.sql` existe no repo** | Código de wiring (`professional-contact-memories.ts`, lookup em `delegated-contact-flow.ts`) também existe. **Mas aplicação em produção é a pergunta em aberto da seção 1.3(b)** — o próprio ADR termina Rodada 3/5 dizendo "nenhuma migration aplicada em staging/produção"; como essas migrations acabaram commitadas no branch depois, não sei se também já rodaram no Postgres de produção |
| `whatsapp_outreach_authorization`/blocklist (ADR 0004, Rodada 5 — proteção de opt-in) | **Sim — migration `0116_whatsapp_outreach_authorization.sql` existe no repo** | Mesma ressalva acima — código wired, aplicação em produção não confirmável por mim |
| Canal de cartão de contato pelo WhatsApp (ADR 0004, Prioridade 2/Condição 4) | **Não existe** | `route.ts` só aceita `message.type === 'text'`, confirmado — nenhuma mudança desde que o ADR descreveu isso como pendente |
| Memória de preferências — Nível 2 "restrição comercial obrigatória" (ADR 0004, Rodada 5, Decisão 2) | **Não existe** | Especificação completa, zero código — por instrução explícita da própria fundadora na época ("prepare a especificação final... mas não inicie implementação") |

**Em uma frase, respondendo diretamente ao pedido:** a infraestrutura de memória (schema + funções puras + pontos de leitura/escrita no pipeline) está mais conectada ao código real do que minha matriz original registrava, mas está **funcionalmente desligada por uma flag que nasce falsa e nenhuma migration liga** — então o efeito prático hoje ("a Doopla usa isso pra se comportar diferente") é zero, mesmo com o código tecnicamente no caminho de execução. Isto também já responde, de fato, a exigência da fundadora no item 6 de que "uma memória removida não pode continuar influenciando respostas futuras": como a confirmação está desligada, nenhuma memória de preferência nova está sendo criada por este caminho hoje, então não há o que "continuar influenciando" — a garantia precisa ser reconfirmada quando a flag for ligada, não antes.

---

## 2. Matriz de requisitos 01–22

**Requisito do plano (item 2):** inventariar cada seção ID 01–22 como existente / parcial / simulado / novo / dependência externa-ou-IA, com arquivo, evidência, lacuna, risco, teste e responsável.

Construída por 5 verificações paralelas e independentes, cada uma lendo o código atual diretamente, com instrução explícita de sinalizar qualquer achado que **contradissesse** a auditoria de 30/11 em vez de só confirmá-la. Linhas marcadas "🔄 atualizado 02/12" incorporam decisão da fundadora ou achado adicional desta revisão.

### 01 — Visão, identidade e abertura [V01–V03] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `src/app/page.tsx:15-64` (Home real = `_home/home.html` estático); `auth/actions.ts:37,146,244,265` (`signInWithPassword`/`signUp`/`signOut` reais); `EyeLogo.tsx` reusado em 8 arquivos |
| **Decisão da fundadora (02/12)** | **Resolvido.** Home institucional do site **preservada**, não substituir pela landing de marketing atual. A abertura minimalista V01 (fundo escuro, olhos grandes, 1 headline, CTAs) é do **app nativo**, não da web — deixa de ser uma divergência plano-vs-produção e passa a ser confirmação de que são duas telas diferentes para dois produtos diferentes |
| Teste proposto | Quando o app mobile tiver sua tela de welcome implementada, comparar contra V01; a Home web (`/`) não precisa de teste de regressão visual contra V01 — não é o mesmo alvo |
| Responsável | Claude (app mobile, quando chegar a essa fase) |

### 02 — Encontrar artistas [V04, V05, W01]

| Campo | Conteúdo |
|---|---|
| Classificação | **Simulado** (dados) + **parcial** (UI/UX, já aprovada como exceção) |
| Evidência | `src/app/encontrar/actions.ts:11-19` (RPC `search_booking_preview` sobre `booking_preview_profiles`, nunca `artist_profiles`); `discovery_enabled` gravado em `artist_profiles`, sem consumidor |
| **Decisão da fundadora (02/12)** | Aprovada infraestrutura de busca **compartilhada**: `/encontrar` real é a primeira aplicação, reusada depois por Network Intelligence/comunidade/Career Intelligence/Talent Scouting de agências. Nenhum motor independente. Nenhum fluxo real de contratação vinculado a perfil fictício enquanto o catálogo continuar demo |
| Teste proposto | Popular 100+ `artist_profiles` de teste com `discovery_enabled=true`, trocar a RPC por uma função real equivalente, validar retorno completo + paginação sem perda de posição |
| Responsável | Claude + Cherif |

### 03 — Perfil profissional único [V06, V07, W02] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** (canônico, real) + **parcial** (não integrado ao catálogo demo) |
| Evidência | `src/app/[slug]/page.tsx:25,38` (`.from('profiles')`/`.from('artist_profiles')`) — perfil público canônico real, **separado** do overlay de `encontrar/page.tsx` sobre `booking_preview_profiles` |
| **Decisão da fundadora (02/12)** | **Confirma e amplia a lacuna já identificada**: unificar perfil público + perfil de comunidade + perfil de `/encontrar` num só. Uma pessoa = uma identidade/conta, podendo exercer artista/contratante/booker por permissão — nunca cadastro/histórico separado por papel |
| Risco | Unificação de **dados** (mesclar `/[slug]` real com o catálogo demo) depende de ID 02 (busca real) existir — por isso o PR autorizado agora (seção 4) é só a unificação **visual dos componentes**, sem tocar o modelo de dados |
| Teste proposto | PR visual: o mesmo componente de card/detalhe de perfil renderiza corretamente tanto a partir de `artist_profiles` (via `/[slug]`) quanto de `booking_preview_profiles` (via `/encontrar`), cada um lendo sua própria fonte de dados por enquanto |
| Responsável | Claude (unificação visual, autorizada já) + Cherif (unificação de dado/identidade multi-papel, após alinhamento) |

### 04 — Acesso e conta de contratante [V08] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** (não implementado) |
| Evidência | `encontrar/page.tsx:633` (único elemento de auth é um ícone genérico `<Link href="/login">`); `useDemoFavorites` confirma favoritar funciona sem login, sem intercept |
| **Decisão da fundadora (02/12)** | **Importante para o desenho**: "contratante" nunca é um tipo de conta separado — é um **papel/permissão sobre a mesma identidade única** (ver ID 03). O cadastro gratuito contextual do plano (V08) cria/estende a MESMA conta, nunca uma conta nova de "tipo contratante" |
| Risco | A versão original do meu plano de PRs (seção 4) tinha "papel contratante + schema mínimo de conta" como item isolado — corrigido aqui: não é uma tabela de conta nova, é extensão de permissão sobre `profiles`/identidade existente, decisão que precisa do alinhamento com Cherif antes de schema (fora do que está autorizado agora) |
| Teste proposto | Anônimo favorita → clica "Solicitar proposta" → vê V08 com retomada exata da intenção pós-signup, usando a MESMA tabela de identidade que já existe para artistas |
| Responsável | Cherif (schema de permissão/papel) + Claude (UI) — **não autorizado a começar ainda**, depende de alinhamento (seção 4) |

### 05 — Contratação inteligente [V09–V13] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** (ciclo booker↔artista existente) + **novo** (fluxo contratante-facing V09–V13) |
| Evidência | `src/lib/supabase/types.ts:5` (`UserRole` sem `contratante`); `BookingStatus`: proposta_enviada/aceita/recusada/aguardando_pagamento/concluida(+cancelada); `dashboard/propor/propose-form.tsx` (proposta sem projeto/papéis múltiplos) |
| Já tem desenho técnico — não propor do zero | `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md`: tabelas `hiring_needs`/`negotiations`/`negotiation_proposals`/`negotiation_events`, isolamento bilateral estrutural, reuso do framework de approval/policy-gate |
| **Decisão da fundadora (02/12) — RESOLVE o ponto de tensão que esta matriz tinha sinalizado em 01/12** | A fundadora **não aprovou** a recomendação original do ADR 0015 de adiar `casting_projects`/manter `project_id` nullable-sem-FK. Instrução: estrutura formal mínima de projeto é necessária desde já (faseável). **ADR 0015 já revisado** (nova seção "Rodada 2", 02/12): tabela `hiring_projects` real + FK real em `hiring_needs.project_id` + orçamento por papel, mantendo o resto do desenho original (negociação/proposta/isolamento) intocado |
| Teste proposto | Projeto em sandbox com 2 papéis (DJ+fotógrafo), orçamento global + por papel, 2 bookings vinculados ao mesmo `hiring_project`, comparação de candidatos por papel |
| Responsável | Cherif (schema `hiring_projects`/`negotiations`, após aprovação final do ADR 0015 revisado) + Claude (UI) |

### 06 — Onboarding do artista [V14–V17]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `cadastro/preparar/PrepareForm.tsx` (onboarding conversacional real, 1 profissão só); hidden inputs confirmam `profession` no singular |
| Lacuna | Não há etapa "Como funciona sua carreira hoje?" como multi-seleção; profissão única |
| Risco | Migrar `profession` de valor único para múltiplo tem raio de impacto amplo se não escopado com cuidado |
| Teste proposto | Completar onboarding com 2 profissões, confirmar que perfil público e `/encontrar` refletem ambas |
| Responsável | Cherif (schema) + Claude (fluxo) + Fundadora (textos finais) |

### 07 — Home do artista e chat [V18–V20] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** (parcial, Home/pendências) + **simulado-ou-parcial** (inbox/vínculo conversa↔booking) |
| Evidência | `getCachedPendencyRows`, fonte única confirmada sem duplicação; `related_booking_id` "sempre retornava null na prática" (comentário do próprio código) |
| **Decisão da fundadora (02/12)** | Continuidade app↔WhatsApp deve incluir **contratantes e equipes**, não só artistas — deep link de volta à tela correspondente no app ao reabrir uma conversa autorizada |
| Lacuna | Não há inbox pesquisável; vínculo conversa↔booking nunca escrito; a continuidade com deep link hoje só existe (parcialmente) do lado do artista |
| Risco | Lançar inbox sem consertar o write-path de `related_booking_id` cria superfície simulada disfarçada de real |
| Teste proposto | Enviar WhatsApp vinculado a um booking confirmado em sandbox; confirmar que o vínculo é gravado; abrir o deep link a partir do WhatsApp e cair na tela certa do app, testado para artista E contratante |
| Responsável | Cherif (write-path + deep link) + Claude (UI) |

### 08 — Carreira: central integrada [V21]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** (hub/roteamento sobre dados existentes) |
| Evidência | `dashboard/{trabalhos,bookers,dinheiro,contratos,comunidade,agenda}` como rotas irmãs independentes; nenhum `dashboard/carreira` |
| Teste proposto | Navegar ao hub e abrir cada item hoje disponível (Bookings, Contratos, Minha equipe) confirmando registro canônico sem duplicar dado; itens não implementados ficam fora do hub |
| Responsável | Claude — **autorizado a começar já** (seção 4), com escopo reduzido ao que já existe |

### 09 — Bookings e negociações [V22–V25]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | Enum real: proposta_enviada/aceita/recusada/aguardando_pagamento/concluida/cancelada (6 estados); mobile confirmado só-leitura ("Aceitar, recusar, cancelar, remarcar... ainda não estão disponíveis pelo app") |
| Lacuna | 6 estados reais vs. ciclo de 11 estágios do plano; sem estado de "hold"/retenção temporária — usado para resolver uma pergunta em aberto do ADR 0015 (ver seção 2, ID 05) |
| Teste proposto | 2 negociações paralelas pro mesmo cliente via 2 oportunidades→bookings; E2E mobile reusando a mesma server action do web |
| Responsável | Claude (mobile UI) + Cherif (se houver IA na contraproposta) |

### 10 — Agenda [V26–V28]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `dashboard/agenda/page.tsx` + `calendar.ts` — mês/semana/lista reais; zero integração de calendário externo |
| Teste proposto | Evento cruzando meia-noite em fuso não-UTC; drag-reagendamento de booking roteia pro fluxo de remarcação |
| Responsável | Claude |

### 11 — Clientes inteligentes [V29–V30] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** (entidade CRM) + **parcial** (dados já existem, não estruturados) |
| Evidência | Nenhum `CREATE TABLE public.clients`; `client_name`/`client_contact` duplicados em **3 caminhos de entrada independentes**: `bookings.client_name` (manual, booker); `opportunities.client_name`/`client_contact` (formulário público `/orçamento/[slug]`); `opportunities.client_name` (automático, a partir de conversa de WhatsApp) — depois copiado para `bookings` na confirmação direta |
| **Decisão da fundadora (02/12) — requisitos agora mandatórios, não só recomendação minha** | Aprovado o desenho da entidade canônica. Migração deve ter: **sandbox primeiro**, dedup **conservadora**, **trilha de auditoria**, **revisão manual de casos ambíguos**, **backup** e **estratégia de recuperação**. **Nenhuma migration em produção sem aprovação explícita**, mesmo depois de tudo isso validado em sandbox |
| Infraestrutura adjacente, não confundir | `professional_contact_memories` (ADR 0004) resolve identidade de contato do lado do **artista** (WhatsApp pessoal), não o CRM comercial desta seção — ciclos de vida e titularidade de dado distintos; reaproveitar só o padrão de normalização de telefone/consentimento em duas camadas, nunca fundir as tabelas |
| Teste proposto | Semear 2 clientes "Marina" distintas (telefones diferentes) nas 3 linhas-origem; rodar backfill em sandbox; confirmar 2 registros distintos, zero fusão incorreta, fila de revisão para casos abaixo do limiar de confiança; simular restauração a partir do backup antes de aprovar o backfill de produção |
| Responsável | Cherif (schema/dedup/migração) + Claude (UI) + **Fundadora** (aprovação explícita do backfill de produção, separada da aprovação do desenho) |

### 12 — Financeiro [V31–V33]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** (recebimento) + **novo** (parcela/vencimento) |
| Evidência | Tabela Pix é só recebimento autodeclarado; zero coluna de parcela/vencimento real |
| Teste proposto | Booking com 2 parcelas de datas customizadas; 1 cobrança gerada por vencimento (idempotente); marcar 1 parcela paga não afeta a 2ª |
| Responsável | Cherif (schema + automação) + Claude (UI) + Fundadora (redação final da política de auto-cobrança) |

### 13 — Contratos inteligentes + DocuSign [V34–V37]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** + **dependência externa** |
| Evidência | Geração cobre só 3 módulos de cláusula; zero assinatura eletrônica; zero referência a "docusign" em todo o repo (confirmado por grep); nenhuma tela central "Contratos" |
| Teste proposto | Sandbox DocuSign ponta-a-ponta (2 assinantes, webhook duplicado), regressão de contratos antigos |
| Responsável | Cherif (webhook/segredos) + Jurídico (cláusulas) + Externo (DocuSign) + Claude (UI central) |

### 14 — Materiais inteligentes [V38–V41]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** |
| Evidência | Nenhuma tabela, bucket ou rota — ausência total de domínio (a frase "Placeholders" da auditoria superestimava o que existe) |
| Teste proposto | Upload de rider novo via WhatsApp → booking já confirmado mantém versão antiga |
| Responsável | Claude (schema+UI) + Cherif (classificação do material) |

### 15 — Career Intelligence [V42–V44]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** |
| Evidência | Comentário no próprio código de produção já exclui deliberadamente "cachê médio" como fora de escopo — achado positivo, nada incorreto para desfazer |
| Lacuna | Depende de CRM (ID 11) e Financeiro confiável (ID 12) existirem primeiro |
| Responsável | Cherif (agregação) + Claude (UI) + Fundadora (objetivos) |

### 16 — Comunidade e Doopla Network Intelligence [V45–V49] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** (Comunidade) + **novo** (Network Intelligence) |
| Evidência | `community_categories`/`tags`/`profiles`/`topics`/`posts`/`mentions`/`saved_topics`/`notifications` reais; nenhum motor de matching cross-profissional |
| **Decisão da fundadora (02/12)** | Resolve a dependência cruzada que esta matriz sinalizava: busca real de `/encontrar` (ID 02) vem **primeiro**, como infraestrutura compartilhada; Network Intelligence a reusa depois, nunca um motor próprio |
| Teste proposto | DJ pede fotógrafo de press kit, sistema retorna com evidência real de portfólio |
| Responsável | Claude (UI Comunidade) + Cherif (motor, após ID 02 existir) |

### 17 — Minha equipe [V50–V54] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** + **novo** |
| Evidência | `representations`: vínculo binário, zero coluna de permissão granular; RLS dá acesso total tudo-ou-nada |
| **Decisão da fundadora (02/12)** | Continuidade app↔WhatsApp (item 8) também cobre **equipes**, não só artista/contratante — deep link de volta relevante também pra quem está na equipe com permissão pra aquela conversa |
| Risco | Introduzir granularidade sobre uma tabela hoje binária exige reescrever as RLS que já confiam em "representation existe" na mesma migração |
| Responsável | Cherif (schema/RLS) + Claude (UI) |

### 18 — Painel do Booker [V55–V59] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** + **novo** |
| Evidência | Comentário explícito no código: Home nova é "da superfície profissional, nunca Booker"; booker preso à "Home LEGADA... mesmo visual bege"; lista de artistas sem paginação server-side |
| **Decisão da fundadora (02/12) — resolve a pergunta em aberto que esta matriz levantava** | O painel do booker **deve evoluir** para a identidade visual atual da Doopla, abandonando progressivamente a interface bege — distinto da diretriz de preservar o shell do artista (que continua vinculante, inalterada) |
| Teste proposto | Seed de 100 `representations`; medir tempo/payload hoje (deve paginar, não estourar) antes de qualquer redesenho |
| Responsável | Claude — **planejamento da evolução visual autorizado a começar já** (seção 4); implementação em PRs pequenos subsequentes |

### 19 — Configurações, memória e autonomia [V60–V66] 🔄 atualizado 02/12, achado de código corrigido

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial — mais conectado ao runtime do que a versão anterior desta matriz registrava** (ver seção 1.5 para o levantamento completo) |
| Evidência | `memory-policy.ts` importado em 7 arquivos reais do runtime; fluxo de confirmação existe em `pipeline.ts` mas atrás de `app_settings.professional_memory_confirmation_enabled`, que nasce `false` (migration 0125) e nenhuma migration commitada liga; `subject_key` (ADR 0012) implementado via migrations 0126/0127, mas sem wiring de confirmação ligado também fica sempre `null` |
| **Decisão da fundadora (02/12)** | Memória deve ser funcional, transparente, consultável, corrigível e removível — e deve **diferenciar preferências, fatos, observações, contatos e autorizações** (taxonomia mais granular do que `MemoryKind` cobre hoje). Memória removida nunca pode continuar influenciando resposta futura; retenção legal tratada separadamente |
| Risco | Como a confirmação está desligada por padrão, nenhuma preferência nova está sendo aprovada por este caminho hoje — a garantia de "removida não influencia mais" precisa ser **reconfirmada com teste específico no momento em que a flag for ligada**, não presumida agora só porque está inerte |
| Teste proposto | Ligar a flag em sandbox; propor uma preferência; aprovar; confirmar que aparece em `selectContextMemories`; revogar; confirmar que não aparece mais em nenhuma conversa seguinte — view "Minha Doopla" só nasce depois disso validado, não antes |
| Responsável | Cherif (decidir quando ligar a flag + mapear a taxonomia de 5 categorias pedida contra `MemoryKind` atual) + Fundadora (política de retenção legal) + Claude (UI) |

### 20 — Assinaturas e ativação [V67–V69] 🔄 atualizado 02/12

| Campo | Conteúdo |
|---|---|
| Classificação | **Simulado** + **dependência externa** |
| Evidência | `stripePriceIds: null` em todo plano; **incidente de segurança real já ocorrido**: `confirm_booker_pro_upgrade` tinha grant a `authenticated`, permitindo self-upgrade grátis — corrigido via kill switch (`0099_billing_kill_switch.sql`) |
| **Decisão da fundadora (02/12) — corrige minha própria recomendação original** | Eu havia recomendado "todo código novo de billing nasce atrás do mesmo guard `billing_enabled`" como padrão suficiente. A fundadora corrige e precisa: **`billing_enabled` sozinho não pode, por si só, conceder um entitlement pago** — a flag liga/desliga a SUPERFÍCIE, mas a concessão real exige confirmação legítima de pagamento (webhook do PSP, quando existir) OU autorização administrativa auditada (ação explícita de alguém no Control Center, com log). A lição do incidente de `confirm_booker_pro_upgrade` era justamente essa: uma flag ligada não deveria, sozinha, ser suficiente pra conceder algo |
| Teste proposto | Chamar a RPC de upgrade com `billing_enabled=true` e **nenhuma confirmação de pagamento nem ação administrativa** → deve falhar; só com uma das duas evidências presentes → concede, com teste de acesso indevido direto na API (não só pela UI), per item 7 da fundadora |
| Responsável | Cherif/Externo (PSP) + Fundadora (aprovação de preço) |

### 21 — Doopla Control Center [A01–A06]

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** + **novo** |
| Evidência | `admin/{agencias,conversation-scenarios,comunidade,usuarios,ia-custo}` reais; `conversation-scenarios` sem baseline/versionamento/bloqueio automático de release |
| Teste proposto | Rodar um cenário que hoje "passa" e confirmar que nada impediria deploy mesmo com falha crítica |
| Responsável | Cherif (Intelligence Core/baseline) + Claude (UI) |

### 22 — Arquitetura unificada, entrega e validação [W03, A01]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** + **existente** |
| Evidência | Zero event bus/outbox de domínio; `record_product_event` (idempotente, migration 0065) existe mas escopo é analytics, não domínio; `service_role` confirmado nunca exposto client-side |
| Teste proposto | PoC: padrão de `record_product_event` pra um evento de domínio real entregue 2x, confirmar zero duplicação de efeito colateral |
| Responsável | Cherif (arquitetura) + Claude (consumo frontend) |

---

## 3. Proposta de contrato de integração com Cherif (Slash AI)

**Requisito do plano (item 3) e decisão da fundadora (item 9):** apresentar o contrato de integração e obter alinhamento com Cherif antes de qualquer mudança estrutural. Arquitetura deve contemplar B2C, artistas com equipe própria, marketplace, comunidade, Network Intelligence e operações B2B multiartista — nenhum backend paralelo, duplicação de dados ou implementação concorrente.

**Este contrato agora também existe como documento próprio**, `docs/master-plan/CONTRATO_INTEGRACAO_CHERIF.md`, para envio direto — conteúdo idêntico ao desta seção, mantido aqui também para quem está lendo o Checkpoint 0 de ponta a ponta.

### 3.1 O que já está desenhado e não deve ser reproposto

| Interface | Estado real hoje | Design já pendente de aprovação | Ação para Cherif |
|---|---|---|---|
| `profile` | Existente (`artist_profiles`, `profiles`) | Decisão 02/12: unificar com perfil de comunidade/`/encontrar`, uma identidade por pessoa, múltiplos papéis por permissão | Reusar como base da identidade única |
| `visibility` | Parcial (`discovery_enabled`, sem consumidor) | — | Ligar ao motor real de busca (ID 02) |
| `client` | **Ausente** (texto livre em 2 tabelas, 3 caminhos de entrada) | — | Desenhar com sandbox/dedup conservadora/auditoria/backup (decisão 02/12, item 5) |
| `project` / `role_requirement` / `candidate` | Ausente | **ADR 0015 Rodada 2 (02/12)**: `hiring_projects` real + FK real em `hiring_needs.project_id`, substituindo a recomendação original de adiar | Revisar ADR 0015 completo (Rodada 1 + Rodada 2), não redesenhar |
| `conversation` | Existente, real (WhatsApp) | Decisão 02/12, item 8: continuidade app↔WhatsApp com deep link, para artista/contratante/equipe | Reusar; consertar write-path de `related_booking_id`; adicionar deep link |
| `negotiation` / `proposal_version` | Ausente | ADR 0015 cobre em detalhe (`negotiations`, `negotiation_proposals` versionadas, `negotiation_events` append-only) | Revisar ADR 0015, não redesenhar |
| `booking` | Existente, real (6 estados) | — | Reusar como alvo final de `negotiations.status='confirmed'`, nunca booking paralelo |
| `availability` | Parcial (agenda real, sem estado de hold) | ADR 0015 resolve via `negotiations.status`, confirmado pela seção 2 (ID 09): schema real não tem estado de retenção | Confirmado, não precisa de novo estado em `bookings` |
| `contract_version` / `signature_envelope` | Parcial / **ausente total** | — | Maior dependência externa do pacote (DocuSign) |
| `payment_installment` / `obligation` / `task` | Ausente | — | Desenhar do zero, ligado ao Approval/Policy Gate existente |
| `material_version` | **Ausente total** | — | Desenhar do zero |
| `membership` / `permission` | Parcial (binário, sem granularidade) | — | Granularizar sem quebrar RLS existente |
| `memory_item` | Parcial — ver seção 1.5 (mais conectado ao código do que se pensava, mas funcionalmente desligado) | ADR 0004 (contato) e ADR 0012 (supersessão) cobrem partes, ambos testados, nenhum ligado em produção | Decidir quando ligar `professional_memory_confirmation_enabled`; mapear a taxonomia de 5 categorias da decisão 02/12 (preferências/fatos/observações/contatos/autorizações) contra `MemoryKind` atual |
| `authorization` | Parcial (`resolveRequiresProfessionalReviewBeforeSend` só cobre envio de mensagem) | ADR 0015 propõe `HIRER_DECISION_CATEGORIES` espelhando o vocabulário existente | Generalizar, nunca um segundo sistema de aprovação |
| `notification` | Existente, real (`getCachedPendencyRows`) | — | Reusar |
| `activity_event` | Parcial (`record_product_event`, escopo analytics) | — | Avaliar extensão pra domínio ou motor novo |
| `subscription_entitlement` | Existente, real; billing não integrado | — | Decisão 02/12, item 7: `billing_enabled` sozinho nunca concede entitlement — exige confirmação de pagamento OU autorização administrativa auditada |
| `recommendation` | **Ausente total** (Network Intelligence) | — | Decisão 02/12, item 4: reusar o motor de busca real de `/encontrar`, nunca motor próprio |
| `evaluation_run` | Parcial (`conversation-scenarios`, sem baseline) | — | Estender, não é "Intelligence Core" ainda |
| `incident` | Parcial (kill switch só de billing) | — | Generalizar |
| `usage_cost` | Existente, real (`admin/ia-custo`) | — | Reusar |

### 3.2 Recomendação de prioridade para o onboarding de Cherif

1. Revisar e, com ChatGPT, aprovar/ajustar o ADR 0015 **completo** (Rodada 1 original + Rodada 2 de 02/12 sobre projetos multiartista) e as pendências do ADR 0012.
2. `client` (CRM) — com os requisitos de sandbox/dedup/auditoria/backup da decisão 02/12 — é a dependência bloqueante de Financeiro-com-contexto, Career Intelligence e do hub Carreira.
3. Decidir o momento de ligar `professional_memory_confirmation_enabled` e mapear a taxonomia de 5 categorias de memória pedida pela fundadora.
4. `payment_installment`/`obligation` (Financeiro).
5. `signature_envelope` (DocuSign) — pode correr em paralelo assim que o fornecedor estiver contratado.
6. `recommendation` (Network Intelligence) — só depois do motor de busca real (ID 02) existir.

---

## 4. Plano faseado de PRs pequenos

**Autorizado pela fundadora (item 10), exatamente nestes termos — nenhum PR além destes começa sem revisão específica adicional:**

| # | PR | IDs atendidos | Responsável | Status |
|---|---|---|---|---|
| 1 | **CI mobile**: lint, typecheck, testes e builds de **desenvolvimento** (não produção) | 09, critério T14 do anexo Cherif | Claude | **Autorizado, pode começar já** |
| 2 | **Unificação visual** dos componentes de perfil (`/[slug]` e overlay de `/encontrar` passam a usar o mesmo componente de UI), **sem alterar o modelo de dados** antes do alinhamento com Cherif | 03 | Claude | **Autorizado, pode começar já** |
| 3 | **Hub Carreira** com escopo reduzido — linkar só o que já existe hoje (Bookings, Contratos, Minha equipe) | 08 | Claude | **Autorizado, pode começar já** |
| 4 | **Planejamento** da evolução visual do painel do booker (mapa de telas, proposta de componentes a reusar do shell atual — ainda não é a implementação) | 18 | Claude | **Autorizado, pode começar já** (planejamento; implementação em PRs futuros) |

**Explicitamente não autorizado sem revisão específica adicional** (item 10, segunda metade): migrations de produção, qualquer mudança estrutural de runtime, billing real, o motor de negociação novo do ADR 0015. Isso inclui os itens que meu plano de 01/12 listava como "pode começar já" e que esta revisão corrige: corrigir `related_booking_id` (toca runtime do Cherif), papel contratante + schema (toca schema/identidade), entidade `clients` (migration) — todos ficam para depois do alinhamento com Cherif (seção 3) e, no caso de `clients`, depois da sandbox completa (seção 2, ID 11).

Cada PR autorizado segue o processo que o plano exige: screenshots antes/depois quando houver mudança visual, mapa de rotas afetadas, IDs do plano atendidos, teste de regressão funcional, nenhuma promessa de ação externa real durante testes.

---

## 5. Pendências explícitas que dependem da fundadora

Atualizado em 02/12 — itens resolvidos pela revisão marcados como tal; apenas os genuinamente ainda abertos continuam como pergunta.

| # | Pendência | Status |
|---|---|---|
| 1 | Home real (`/`) vs. mock V01 | **RESOLVIDO (02/12):** Home preservada; V01 é do app mobile |
| 2 | Duas implementações de "perfil de artista" (`/[slug]` vs. overlay de `/encontrar`) | **RESOLVIDO parcialmente (02/12):** unificação visual autorizada já (PR #2, seção 4); unificação de dado/identidade aguarda alinhamento com Cherif |
| 3 | Migração do CRM toca 3 caminhos de intake, irreversível em produção | **RESOLVIDO com requisitos explícitos (02/12):** sandbox, dedup conservadora, auditoria, backup, recuperação — todos agora mandatórios, não recomendação minha; aprovação de produção continua pendente, à parte |
| 4 | Memória nunca ligada ao runtime; `revokeMemory` não apaga fisicamente | **Parcialmente esclarecido (02/12, seção 1.5):** está mais conectada ao código do que eu havia registrado, mas funcionalmente desligada por flag. Ainda em aberto: quando ligar a flag, e a taxonomia de 5 categorias pedida pela fundadora precisa ser desenhada contra `MemoryKind` atual |
| 5 | Incidente de segurança já ocorrido em billing | **Requisito sharpened (02/12):** não basta o guard `billing_enabled` — exige confirmação de pagamento ou autorização administrativa auditada (ID 20) |
| 6 | Booker preso ao shell legado "bege" | **RESOLVIDO (02/12):** deve evoluir para a identidade atual; planejamento autorizado já (PR #4, seção 4) |
| 7 | Dependência cruzada entre ID 02 (busca real) e ID 16 (Network Intelligence) | **RESOLVIDO (02/12):** busca real primeiro, como infraestrutura compartilhada; Network Intelligence reusa depois |
| 8 | ADR 0015 (negociação) e ADR 0012 (memória) ainda não aprovados | **Em andamento:** ADR 0015 revisado com a decisão de projetos multiartista (02/12), aguardando aprovação final + revisão do ChatGPT junto com ADR 0012 |
| 9 | **Novo (02/12):** quais migrations (por número) já foram de fato aplicadas no Supabase de produção | **Aberto — só a fundadora pode confirmar** (seção 1.3(b)); sem acesso de execução ao banco de produção, não tenho como verificar isso sozinho |
| 10 | Pendências originais do Anexo C do plano (preços/limites definitivos, modelos jurídicos de contrato, viabilidade oficial de grupos de WhatsApp/DocuSign multiusuário, recuperação do logo/fontes oficiais) | Seguem abertas, sem novidade desta revisão |

---

## Anexo — Evidência bruta reproduzível

Comandos usados para a seção 1 (qualquer um pode ser re-executado para conferir):

```
git rev-parse --is-shallow-repository
git fetch --unshallow origin
git rev-parse origin/claude/categoria-b-supabase-env-qsbdq9
git merge-base origin/claude/categoria-b-supabase-env-qsbdq9 HEAD
git merge-base --is-ancestor 269ee8e2eb27b2434d899691324ad8e55f3a4993 HEAD
git diff --stat 269ee8e2eb27b2434d899691324ad8e55f3a4993 07d3c5d9486e9b98b9c52919c94809dd165bcdc0^2
git log --oneline 269ee8e2eb27b2434d899691324ad8e55f3a4993..HEAD

gh api "repos/eriosleite-dev/doopla/deployments?environment=production&per_page=5"
gh api "repos/eriosleite-dev/doopla/deployments?per_page=100" --jq '[.[].environment] | unique'

npx tsc --noEmit                     # web, raiz do repo
npm run lint                         # web
npm test                             # web
cd mobile && npx tsc --noEmit        # mobile (sem script próprio ainda)

grep -rln "memory-policy" src/ --include="*.ts" --include="*.tsx" | grep -v "\.test\.ts$"
grep -rn "professional_memory_confirmation_enabled" supabase/migrations/*.sql
grep -rn "subject_key" supabase/migrations/0126*.sql supabase/migrations/0127*.sql
ls supabase/migrations/ | grep -E "^011[5-9]"
```

Metodologia da seção 2: 5 agentes paralelos, acesso somente-leitura ao HEAD atual, instruídos a nunca alterar arquivos/rodar migrations/iniciar servidores, citar arquivo:linha real, e sinalizar explicitamente qualquer contradição com a auditoria de 30/11. Spot-checks adicionais próprios (grep por "docusign"; `client_name`/`client_contact`; verificação de produção via API; execução direta da suíte de testes; releitura integral dos ADRs 0004/0012) confirmaram, refinaram ou corrigiram os achados onde indicado.
