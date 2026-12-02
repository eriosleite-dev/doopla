# ADR 0015 — Motor de negociação (bilateral, multi-artista): desenho técnico proposto

- **Data:** 2026-12-01
- **Status:** PROPOSTA PENDENTE DE APROVAÇÃO. Documento/arquitetura apenas — nenhuma migration, nenhuma ferramenta de escrita, nenhum código de produção foi tocado pra escrever isto. Nada aqui deve ser implementado antes da fundadora aprovar e do ChatGPT (Head of AI) revisar. **Rodada 2 (02/12/2026):** fundadora revisou este ADR cruzado com o Doopla App Master Plan e revogou a recomendação de adiar `casting_projects` — ver seção "Rodada 2"; projeto multiartista precisa de estrutura formal mínima desde já, faseável, nunca tag informal. **Rodada 3 (02/12/2026, pós-revisão com ChatGPT):** 9 lacunas técnicas corrigidas — `accepted_pending_booking` harmonizado no enum e promovido a ponto único de atomicidade/anti dupla-contratação; checagem determinística de orçamento agregado; moeda/precedência `role_budget_cents`/`global_budget_cents` unificada (elimina `max_budget`); integridade referencial projeto→booking; invalidação de autorização por versão; reconciliação de mensagem externa já enviada; limites de rodada/retry/escalonamento; Booking Ativo desenhado pra alimentar o mesmo motor sem duplicação. Ver seção "Rodada 3" ao final. Ainda nenhum schema tocado.
- **Autor:** Claude Code (Principal AI Engineer), a pedido explícito da fundadora, pra uso na revisão do ChatGPT e na definição de escopo do futuro engenheiro de IA da Doopla.
- **Branch/commit em que a auditoria foi feita:** `feature/previa-booking-contratante` @ `12d29d0`.
- **Relacionado:** `docs/ai/AI_ENGINEERING_CHARTER.md` (Fase 1 memória, Fase 3 execução agêntica); ADR 0004 (fundação de memória/preferências); ADR 0012 (padrão de supersessão, reaproveitado aqui); ADR 0014 (auditoria que originou esta proposta).

## 0. Resumo executivo

Isto é trabalho novo, não extensão de algo parcial — a auditoria (ADR 0014 + esta) confirma 0 ferramentas de escrita, 0 entidade de negociação, 0 agente do lado do contratante. O desenho abaixo **reaproveita agressivamente** o que já existe e funciona (forma dos tools de leitura, vocabulário de aprovação/decisão, padrão de memória com supersessão, pipeline de runtime com filas recuperáveis) e propõe **4 tabelas novas** (`hiring_needs`, `negotiations`, `negotiation_proposals`, `negotiation_events`) mais **1 tabela espelhada** (`hirer_memories`, mesmo desenho de `professional_memories`). Nenhum motor paralelo de memória, booking ou negociação.

## 1. Entidades e modelo de dados

| Conceito da fundadora | Decisão | Por quê |
|---|---|---|
| Intenção de contratação + Necessidade individual | **Uma única tabela nova: `hiring_needs`** (não duas). Cada linha = 1 categoria profissional necessária (ex.: "1 DJ"), com `hirer_id`, texto original + interpretação estruturada, `project_id` nullable. | Separar "intenção" de "necessidade" cedo sem um caso de uso real pra 2 níveis é complexidade prematura — a distinção que importa de verdade (1 artista entre alternativas vs. vários artistas pra 1 projeto) já está coberta pelo `project_id` nullable + múltiplas `hiring_needs` sob o mesmo projeto. |
| Projeto | **Não criar `casting_projects` agora.** `hiring_needs.project_id` fica como `uuid` nullable e **sem FK ainda** (comentário no schema apontando a entidade futura). | Ela mesma pediu pra avaliar o que precisa existir *agora*. Casting multi-categoria é "Evolução futura" (§15 do doc anterior) — criar a tabela-mãe hoje sem nenhum fluxo que a popule é especular. O nullable garante que não precisamos de migration destrutiva quando chegar a hora. |
| Artistas considerados | **Não é tabela própria — é a existência de uma linha em `negotiations`.** Candidato = negociação em estado inicial. | Evita uma tabela que seria só um espelho de `negotiations` com uma coluna a menos. |
| Negociações individuais | **Tabela nova `negotiations`**: `hiring_need_id`, `professional_id`, `status` (enum, seção 2), `created_at`, `expires_at`. | Entidade central — precisa existir separada de `bookings` porque várias podem coexistir pra 1 `hiring_need` e só uma vira booking. |
| Propostas e versões | **Tabela nova `negotiation_proposals`**: `negotiation_id`, `version int`, `proposed_by` (`hirer_agent`\|`artist_agent`\|`hirer_human`\|`artist_human`), `payload jsonb` (preço, data, duração, condições — campos estruturados, nunca texto livre), `valid_until`, `status` (`active`\|`superseded`\|`accepted`\|`rejected`). | — |
| Contrapropostas | **Não é tabela própria.** Uma contraproposta é só outra linha em `negotiation_proposals` com `responds_to_proposal_id` apontando pra anterior e `proposed_by` invertido. | A fundadora pediu explicitamente pra avaliar o que pode reaproveitar o modelo atual — contraproposta reaproveita o modelo de versão que a proposta já precisa ter. |
| Autorizações | **Reaproveita `approval/`+`policy-gate` existentes**, com vocabulário novo paralelo (seção 3), nunca um sistema de aprovação novo. | — |
| Reservas temporárias | **Depende de confirmação com o schema real de `bookings`/`opportunities`, que esta auditoria não leu linha a linha.** Hipótese de trabalho: se `bookings` já tem um status tipo "hold"/tentativo, reaproveitar; senão, `negotiations.status = 'accepted_pending_booking'` já cobre o mesmo papel sem precisar de reserva formal em `bookings`. **Pergunta em aberto — não decidir sem olhar o schema real.** |
| Confirmações | **Vira um `booking` real de verdade, pelo fluxo que já existe.** `negotiations.status = 'confirmed'` é o gatilho, nunca um booking paralelo. | Não duplicar booking — instrução explícita dela. |
| Cancelamentos | Fluxo de cancelamento de booking existente, mais `negotiations.status = 'withdrawn'` nas irmãs quando uma é confirmada (seção 2). | — |
| Histórico de ações | **Tabela nova `negotiation_events`, append-only.** Ver seção 9 — o Conversation State Ledger (migration 0128) é *snapshot* do estado atual, não log; não serve pra isto por desenho, não por limitação técnica. | Achado da auditoria, não suposição. |

## 2. Motor de negociação

**Estados de `negotiations.status`** (enum fechado, transições só por código determinístico — nunca o model decide a transição, mesmo princípio de `resolveMemorySupersessionCandidate` na ADR 0012):

`candidate → availability_check_pending → (available | unavailable) → proposal_requested → proposal_received ⇄ counter_proposing → accepted_by_hirer → confirmed` | `declined_by_artist` | `withdrawn` (perdeu pra outra negociação da mesma `hiring_need`) | `expired` (proposta venceu sem resposta) | `failed` (falha recuperável de comunicação/sistema).

- **Regras comerciais e limites de autonomia**: `hiring_needs` carrega `max_budget`, `response_deadline_hours` — definidos e autorizados explicitamente pelo contratante (mesmo gate de `policy-gate`). Nenhuma ferramenta pode comprometer além do autorizado; comparação de limite é código puro, nunca o LLM julgando "está dentro do orçamento".
- **Validade de propostas / follow-up**: `negotiation_proposals.valid_until` + uma sweep recuperável (mesmo padrão que o charter já exige pra `inbound_events`, ADR 0002) expira propostas vencidas e వsugere follow-up — nunca sugere e finge que já fez.
- **Prevenção de confirmação duplicada**: quando uma `negotiation` de uma `hiring_need` vira `confirmed`, um passo determinístico (não o model) marca as irmãs como `withdrawn` e dispara uma mensagem padrão de "agradecemos, seguimos com outro profissional" — mesma separação código/model do resto do projeto.
- **Recuperação de falha / idempotência**: toda ação de escrita carrega `idempotency_key`; reaproveita o padrão de dedupe que já existe em `src/lib/runtime/outbound.ts` e no tratamento de `inbound_events`, não um mecanismo novo.
- **Conflito** (preço/data fora do autorizado, agenda conflitante): sempre escalado pro contratante pra nova autorização — nunca ajustado silenciosamente.

## 3. Framework de ferramentas de escrita

Estende a **mesma forma** que as 7 ferramentas de leitura já usam (`src/lib/intelligence/tools/*`, confirmado na auditoria: `ToolDefinition<Input,Output>` com Zod `inputSchema`/`outputSchema`, `sideEffects`, `idempotent`, `baseRiskLevel`, `resolveRisk`, `requiredCapability`, `retryPolicy`, `timeoutMs`, `auditFields`) — não um framework paralelo:

- Toda ferramenta nova tem `sideEffects:true` e exige `idempotencyKey` no input.
- Classe de risco em escada: **baixo** (consultar disponibilidade — não compromete nada), **médio** (mensagem de proposta/contraproposta não-vinculante), **alto** (qualquer coisa que toque preço/data/compromisso — exige registro de aprovação explícita, regra 1 do charter, sem exceção).
- Controle de concorrência: constraint única em `(negotiation_id, idempotency_key)` no banco — nunca "confiar" que a chamada não duplicou.
- Cancelamento/recuperação: toda ferramenta de risco médio/alto precisa de uma operação de compensação simétrica (se "enviar proposta" falhou no meio, o estado tem que voltar pra antes, não ficar pela metade).
- Intervenção humana: ferramenta de risco alto pode pausar no meio aguardando aprovação — reaproveita o `approval/resolver.ts` existente, parametrizado pelo vocabulário novo da seção 3.1, não um sistema de aprovação novo.

**3.1 Vocabulário de decisão novo, espelhando o que já existe:**
Hoje existe `PROFESSIONAL_DECISION_CATEGORIES` (`accept_or_decline_work`, `price_or_cache`, `discount`, `payment_condition`, `date_change`, `time_change`, `duration_change`, `location_change`, `scope_change`, `logistics_commitment`, `cancellation`, `contractual_exception`, `other_commitment_change` — `src/lib/intelligence/planner/decision-categories.ts`). Proponho um `HIRER_DECISION_CATEGORIES` paralelo (`budget_authorization`, `artist_selection`, `negotiation_authorization`, `multi_artist_authorization`, `cancellation`) — mesmo módulo, mesma filosofia "KNOW ≠ APPROVE ≠ COMMIT", nunca um segundo sistema.

## 4. Inteligência bilateral

- Dois `ActorContext` distintos: o existente `representedProfessionalId`, e um novo `representedHirerId`. Cada lado só enxerga seu próprio registro de ferramentas.
- **Isolamento real, não de prompt**: do mesmo jeito que `get-professional-profile` hoje nunca aceita um ID vindo do model — só lê `ctx.representedProfessionalId` —, uma ferramenta do lado do contratante fica *fisicamente incapaz* de consultar `professional_memories`/cachê porque a função que ela chama nem recebe esse parâmetro. O isolamento é a assinatura da função + RLS, nunca uma instrução de prompt dizendo "não revele o cachê".
- **Comunicação entre os dois agentes NÃO é um chat livre entre dois LLMs** (custo imprevisível, superfície de prompt injection entre agentes). É passagem de mensagens estruturadas: um schema fixo de evento (`propose`, `counter`, `accept`, `decline`, `request_info`), cada lado lê a saída do outro como dado estruturado de ferramenta, nunca como texto natural escrito pelo outro model. Mantém custo auditável (entra na mesma instrumentação do `/admin/ia-custo`) e elimina a classe de ataque "um agente convence o outro via linguagem".

## 5. Memória do contratante

**Tabela nova `hirer_memories`, espelhando `professional_memories` (migrations 0119/0125/0126/0127) campo a campo** — mesmos estados (`proposed/approved/rejected/revoked`), mesmas RPCs `propose_*_memory`/`review_*_memory`, mesmo padrão de supersessão da ADR 0012. **Não** estender `professional_memories` com uma coluna `hirer_id` nullable — quebraria as premissas de RLS/escopo que essa tabela já tem em produção, e o charter proíbe exatamente isso (regra 3, limites de tenant).

Persistente (`hirer_memories`: estilo preferido, orçamento típico, localizações recorrentes, talentos favoritos) **vs.** contexto temporário de UMA contratação (data/orçamento/estilo *desta* vaga — fica em `hiring_needs`, nunca em `hirer_memories`). Mecanismos de aprovação/correção/revogação/privacidade: idênticos aos já validados pro profissional.

## 6. Orquestração de negociações simultâneas

- Fila assíncrona durável reaproveitando o padrão já exigido pelo charter pra `inbound_events` (ADR 0002) — não um sistema de filas novo.
- Cada próxima ação de uma negociação (consultar disponibilidade, enviar proposta, fazer follow-up) é uma tarefa enfileirada, com retry/backoff, idempotente, retomável após falha — mesma garantia que o charter já pede hoje.
- Visão consolidada pro contratante = uma query/view juntando `hiring_need → negotiations → última proposta de cada uma` — não precisa de infraestrutura de tempo real nova além do que o painel de bookings já faz.
- Notificações reaproveitam os canais existentes (WhatsApp/notificações), não um canal novo.
- Autorizar consulta/negociação **não é** autorização automática pra confirmar — são dois registros de aprovação distintos, sempre.

## 7. Separação model / motor de workflow / ferramentas / regras determinísticas

| Camada | Responsabilidade | Nunca faz |
|---|---|---|
| **Regras determinísticas** (código puro) | Legalidade de transição de estado, prevenção de confirmação duplicada, expiração de prazo, checagem de limite de orçamento | Nunca é decidido "no sentimento" pelo model |
| **Motor de workflow** | Sequenciar passos (enfileirar consulta → ao responder, enfileirar proposta) — extensão do `runtime/pipeline.ts` existente | Não tem inteligência própria |
| **Ferramentas** | Ações de escrita em si (`send_proposal_request`, `record_counterproposal`) — finas, tipadas, idempotentes | Não decidem se devem rodar — só executam quando chamadas e autorizadas |
| **Model/LLM** | (a) interpretar linguagem solta em campos estruturados de proposta/contraproposta; (b) explicar a recomendação **só com fatos que já estão no banco** (regra 5 do charter: distinguir fato verificado de hipótese); (c) **raciocinar e formular estratégia comercial** — ex. em que ordem consultar candidatos, que contraproposta faz sentido dentro do limite autorizado, como reagir a uma indisponibilidade — sempre como *recomendação*, nunca como execução; (d) decidir **se sugere** uma ação — nunca se a executa | Nunca decide limite de orçamento, nunca decide transição de estado, nunca confirma nada sozinho, nunca executa a estratégia que formulou sem passar pela ferramenta/aprovação correspondente |

**Controle de custo (extensão explícita, charter Fase 0):** toda chamada de modelo desta arquitetura — interpretação, explicação ou formulação de estratégia — é um "call site" novo e precisa estar instrumentada em `logAiUsageEvent`/`/admin/ia-custo` desde o primeiro commit que a liga, não como reforma posterior. Nenhuma chamada de IA roda a cada evento trivial (ex.: não chamar o model só pra perceber "a contratante tem 3 favoritos da mesma categoria" — isso é um `count()` determinístico; o model só entra quando há de fato linguagem a interpretar ou estratégia a formular).

## 8. Testes e critérios de aceitação

Usando o mesmo formato de evidência do charter (§6: Correctness/Safety/Intelligence/Reliability/Performance/Compatibility/Delivery), os cenários que a fundadora pediu viram casos de teste obrigatórios antes de qualquer rollout:

negociação individual; negociação simultânea (3+ artistas, 1 vaga); preservação de contexto entre mensagens; mudança de orçamento no meio da negociação; mudança de data; contraproposta; indisponibilidade; falta de resposta (expiração); conflito de agenda; **teste de isolamento de informação confidencial no nível de contrato da ferramenta** (chamar a ferramenta do lado contratante pedindo explicitamente o cachê mínimo e confirmar que o retorno nem tem esse campo — não é um teste de prompt, é um teste de schema de saída); aprovação humana obrigatória antes de qualquer compromisso; confirmação de 1 artista entre várias alternativas + desistência automática correta das outras; recuperação após falha no meio de uma ação (idempotência real, não só "não duplicou por sorte").

## 9. Integração com a arquitetura atual

- **Charter**: isto é a Fase 3 ("execução agêntica autorizada") mais uma extensão da Fase 1 (memória) pro lado do contratante — nenhum charter novo, só um plano de implementação dentro do que já existe.
- **ADRs**: usa a fundação de memória da ADR 0004, o padrão de supersessão da ADR 0012 (reaproveitado em `hirer_memories`), e a auditoria da ADR 0014.
- **Conversation State Ledger** (migration 0128, `public.conversation_state_ledger`): auditoria confirma que é **um snapshot JSONB único por conversa** (não append-only), escopado ao profissional, escrito só por service-role, já em produção sem flag. **Não serve pro "histórico de ações" que a fundadora pediu** — é a estrutura errada por desenho, não por limitação técnica (um snapshot sobrescreve o anterior; histórico de negociação precisa do evento anterior preservado). Por isso a seção 1 propõe `negotiation_events` como tabela nova e **genuinamente** append-only, em vez de forçar o Ledger a fazer algo pra que ele não foi feito.
- **Bookings**: reaproveitado tal como é pra confirmação final — nenhum booking paralelo.
- **Roadmap mestre**: esta auditoria não chegou a ler o roadmap mestre linha a linha — quem for aprovar isso (você e/ou o engenheiro de IA) deveria conferir contra ele antes da aprovação final, não assumir que bate.

## 10. Divisão de responsabilidades

| Quem | O quê |
|---|---|
| **Claude Code, agora, sem esperar nada** | Descoberta visual, filtros universais, busca contextual (dentro do que já existe), favoritos, cadastro gratuito do contratante, proteção de contato, perfil público compartilhável, controle de visibilidade — zero sobreposição de arquivo/tabela com este desenho. Também a avaliação técnica da "comparação de perfis públicos" (consultiva, ver mensagem separada) — reaproveita o padrão de ferramenta de leitura, risco zero, não depende de nada daqui. |
| **Futuro engenheiro de IA da Doopla** | Tudo das seções 1–7 deste documento: schema, máquina de estados, framework de ferramentas de escrita, isolamento bilateral. É desenho de sistema de segurança crítica do zero — melhor com um dono dedicado do que dividido, e o próprio charter já separa revisão de arquitetura (ChatGPT) de implementação (Principal AI Engineer); formalizar esse papel agora evita Claude Code e a nova contratação pisarem nos mesmos arquivos depois. **Escopo que esse engenheiro precisa receber por completo, não em fatias:** a visão bilateral inteira — representação do contratante (este documento), negociação agente-a-agente (seção 4), e memória de longo prazo dos dois lados (profissional, já em produção; contratante, seção 5) — porque desenhar só metade e descobrir a outra metade depois é exatamente o retrabalho que a fundadora pediu pra evitar. |
| **Decisão de arquitetura pendente, antes de qualquer schema** | (a) `hiring_needs`/`project_id` nullable agora vs. `casting_projects` completo já — recomendo nullable agora, tabela completa só quando houver caso de uso real; (b) `hirer_memories` espelhada vs. outra forma — recomendo espelhada; (c) `negotiation_events` como tabela nova vs. tentar esticar o Ledger — recomendo tabela nova, o Ledger é a forma errada por desenho; (d) "reservas temporárias" — meu palpite de trabalho está na seção 1, mas precisa confirmar contra o schema real de `bookings` antes de fechar. |
| **Só depois de aprovação** | Qualquer migration, qualquer ferramenta de escrita, qualquer entidade definitiva de negociação ou memória do contratante. Nada disso foi tocado nesta rodada. |

**Roadmap Mestre:** esta proposta ainda não foi conferida contra o Roadmap Mestre da Doopla — não encontrei esse documento durante a auditoria (pode estar fora do repositório, ou eu não sei o nome/local exato do arquivo). Antes da aprovação final, preciso que você aponte onde ele vive (arquivo no repo, ou outro lugar) pra eu confirmar que esta sequência não conflita com prioridades já definidas lá — ou, se preferir, isso fica como item de revisão do ChatGPT.

Fico no aguardo da sua aprovação (e da revisão do ChatGPT) antes de tocar em qualquer schema ou ferramenta daqui.

---

# Rodada 2 (02/12/2026) — Decisão da fundadora: projeto multiartista precisa de estrutura formal mínima, não tags informais

Checkpoint 0 do Doopla App Master Plan (`docs/master-plan/CHECKPOINT_0_RECONCILIACAO.md`) citou a seção 1 deste ADR ao cruzá-lo com o Master Plan — achado que a seção 1 original não tinha como antecipar, porque este ADR foi escrito antes do pacote do Master Plan existir. A fundadora revisou os dois documentos com o ChatGPT e decidiu:

> Não aprovo a utilização de tags informais como solução estrutural para projetos multiartistas. Essa funcionalidade não é hipotética: faz parte da estratégia de contratação, Network Intelligence, comunidade e B2B da Doopla. Podemos fasear a implementação, mas precisamos de uma estrutura mínima formal de projetos, requisitos por função e negociações relacionadas, preparada para orçamentos globais e individuais, comparação de candidatos e múltiplos bookings.

**Isto revoga a linha "Projeto" da tabela da seção 1** ("Não criar `casting_projects` agora... `hiring_needs.project_id` fica como `uuid` nullable e sem FK ainda") e a entrada correspondente na tabela da seção 10 ("(a) `hiring_needs`/`project_id` nullable agora vs. `casting_projects` completo já — recomendo nullable agora"). Nenhuma outra parte deste ADR muda — negociação bilateral, versionamento de proposta, isolamento estrutural, framework de ferramentas e memória do contratante continuam exatamente como desenhados na seção 1.

## 1R. Projeto — revisão mínima e proporcional (substitui a linha "Projeto" da seção 1)

Em vez de reabrir o desenho inteiro, a revisão é cirúrgica — exatamente o necessário pra sair de "tag informal" pra "estrutura formal", sem construir um sistema de gestão de projetos que a fundadora não pediu:

| Item | Desenho original (seção 1) | Revisão (esta rodada) |
|---|---|---|
| Tabela de projeto | Não criar agora | **Criar `hiring_projects`** (nova): `id`, `hirer_id`, `title` (texto curto, ex. "Campanha de verão"), `global_budget_cents` (nullable, moeda explícita), `status` (`open`/`in_progress`/`completed`/`cancelled`), `created_at` |
| `hiring_needs.project_id` | `uuid` nullable, **sem FK** ("comentário no schema apontando a entidade futura") | **FK real** para `hiring_projects.id`, continua nullable — uma contratação avulsa de 1 papel não é obrigada a existir dentro de um projeto, mas quando há 2+ papéis pro mesmo objetivo, o vínculo agora é íntegro no banco, não um comentário |
| Orçamento por papel | Implícito em `negotiation_proposals.payload` (preço negociado) | **Campo próprio em `hiring_needs`**: `role_budget_cents` (nullable) — orçamento TETO autorizado pelo contratante para aquele papel especificamente, existente ANTES de qualquer proposta chegar (é o que autoriza o agente a negociar, não o resultado da negociação) |
| Comparação de candidatos | Já coberta — "é a existência de uma linha em `negotiations`" | **Sem mudança** — múltiplas `negotiations` sob o mesmo `hiring_need` já são a comparação; a revisão só dá a elas um `project_id` real pra agrupar visualmente quando há múltiplos papéis |
| Múltiplos bookings | Já coberto — cada `negotiation.status='confirmed'` vira um `booking` | **Sem mudança de mecânica**, só ganha uma view/query nova: todos os `bookings` originados de `negotiations` cujo `hiring_need.project_id` é o mesmo — "ver o projeto inteiro" sem duplicar nenhum registro |

**Por que isto continua pequeno e faseável, não um redesenho:** nenhuma tabela nova além de `hiring_projects` (uma tabela simples, ~5 colunas); nenhuma mudança em `negotiations`/`negotiation_proposals`/`negotiation_events`/isolamento bilateral/framework de ferramentas — tudo isso permanece como já desenhado. A fundadora pediu explicitamente para não tratar isto como hipotético, e a revisão responde com o mínimo que faz "projeto" parar de ser uma tag e virar um registro real com FK, sem inventar gestão de tarefas, cronograma ou qualquer outra funcionalidade de projeto que ninguém pediu.

**Consequência para a tabela da seção 10 (divisão de responsabilidades):** a decisão (a) da linha "Decisão de arquitetura pendente" está resolvida — `hiring_projects` nasce completa, não nullable-sem-FK. As decisões (b) `hirer_memories` espelhada, (c) `negotiation_events` tabela nova, e (d) reservas temporárias continuam como estavam (nenhuma delas foi revisada por esta rodada). A pergunta de (d) — se `bookings` tem algum estado de retenção/hold — já foi respondida independentemente pelo Checkpoint 0 (seção 2, ID 09): o enum real é `proposta_enviada/aceita/recusada/aguardando_pagamento/concluida/cancelada`, sem estado de hold — confirma que a hipótese de fallback original (`negotiations.status='accepted_pending_booking'` cobrir o papel sem reserva formal em `bookings`) é a leitura correta.

Nenhum schema foi tocado para escrever esta revisão — mesma regra da seção 1 original: aguardando aprovação final (fundadora + ChatGPT) antes de qualquer migration.

---

# Rodada 3 (02/12/2026) — Harmonização completa da máquina de estados, pós-revisão com ChatGPT

A fundadora aprovou conceitualmente a Rodada 2 (estrutura formal de projetos multiartista, isolamento bilateral, versionamento de proposta, reuso de bookings), mas identificou — com o ChatGPT — 9 lacunas técnicas reais antes de aprovação definitiva. Resposta ponto a ponto, todas como **revisão de desenho, nenhum schema tocado**.

## 3.1 — `accepted_pending_booking` ausente do enum (harmonização)

Achado correto: a seção 1 original já citava `negotiations.status = 'accepted_pending_booking'` como hipótese de trabalho pra "reservas temporárias", mas o enum da seção 2 nunca o incluía — inconsistência real entre duas partes do mesmo documento, não só um detalhe de nomenclatura. Corrigido, e o estado ganha um papel estrutural que a Rodada 1 não previa (ver 3.2/3.3 abaixo, onde ele deixa de ser só uma reserva e passa a ser o ponto de atomicidade do sistema inteiro):

**Enum revisado:** `candidate → availability_check_pending → (available | unavailable) → proposal_requested → proposal_received ⇄ counter_proposing → accepted_by_hirer → accepted_pending_booking → confirmed` | `declined_by_artist` | `withdrawn` | `expired` | `failed`

- `accepted_by_hirer`: o contratante aceitou a proposta vigente. Confirmação do artista/representante ainda pendente (negociação é bilateral — aceite de um lado não é aceite dos dois).
- `accepted_pending_booking` (estado novo, antes só mencionado): os DOIS lados confirmaram. É um estado transitório, nunca durável — existe só pelo tempo de uma transação (ver 3.2). Nunca deveria ficar "parado" aqui por mais que o tempo de uma chamada; se ficar, é sinal de falha a reconciliar (fila de retry, mesmo padrão do charter).

## 3.2 — Anti dupla-contratação e atomicidade (pontos 2 e 3 da fundadora, resolvidos pelo MESMO mecanismo)

A fundadora está certa: "um estado de negociação sozinho não garante reserva exclusiva". A exclusividade real nunca pode morar num campo de status comparado em dois passos separados (ler status → decidir → escrever status) — isso é exatamente a janela onde duas negociações simultâneas (inclusive de canais diferentes: uma por WhatsApp, outra pelo app, ou futuramente uma vinda do Booking Ativo) podem colidir.

**Desenho: uma única function/RPC atômica, `confirm_negotiation_and_create_booking(negotiation_id, idempotency_key)`**, chamada só na transição `accepted_by_hirer → accepted_pending_booking → confirmed`, que faz tudo abaixo **dentro da mesma transação de banco**, nunca em passos separados de aplicação:

1. `pg_advisory_xact_lock` com chave derivada de `(professional_id, data/horário do evento)` — trava real, não um campo lido e comparado; a segunda negociação concorrente pro MESMO artista e MESMA janela de tempo espera ou falha, nunca passa despercebida.
2. Checagem, dentro da mesma transação, contra a fonte canônica (`bookings` já confirmados daquele artista naquela janela) — nunca só contra outras `negotiations`. É a tabela de bookings que define "o artista está livre", não o status de uma negociação irmã.
3. Se passo 2 encontra conflito: a transação inteira é abortada, `negotiations.status` permanece `accepted_by_hirer` (nunca fica "preso" em `accepted_pending_booking` por um erro), e dispara um evento de conflito pro responsável autorizado resolver — nunca decide sozinho qual negociação vence.
4. Se passo 2 não encontra conflito: cria o `booking`, grava `negotiations.booking_id`, atualiza `negotiations.status = 'confirmed'`, e transiciona toda negociação IRMÃ do mesmo `hiring_need` (ainda não terminal) pra `withdrawn`, dentro da MESMA transação.
5. Tudo isso com `idempotency_key` único (mesmo padrão de `outbound.ts`/`inbound_events` que o charter já exige) — reexecutar a mesma chamada (retry de rede, por exemplo) nunca duplica booking nem reprocessa a withdrawal das irmãs.

Isto resolve os pontos 2 e 3 da fundadora com o MESMO mecanismo, de propósito: exclusividade e atomicidade são a mesma garantia vista de dois ângulos — se a transação é atômica e a trava é real, "dois lugares ao mesmo tempo" deixa de ser possível por construção, não por disciplina de código em múltiplos pontos.

**"Cross-canal" (parte explícita do ponto 2):** como a trava e a checagem de conflito são sobre `(professional_id, janela de tempo)` e a fonte de verdade é a tabela `bookings` em si — nunca importa se a negociação concorrente veio de WhatsApp, do app, de um fluxo futuro de Booking Ativo (seção 1 da revisão da fundadora) ou de qualquer canal ainda não imaginado. Todo caminho pra confirmar um booking passa por esta MESMA function — não há "atalho" por canal.

## 3.3 — Orçamento: soma das negociações não pode ultrapassar o teto do projeto (ponto 4)

Checagem determinística, dentro da MESMA transação do item 3.2 (ou antes, na transição `accepted_by_hirer`, pra falhar cedo sem nem chegar a pedir confirmação do artista): soma de `negotiation_proposals.payload->>'amount_cents'` de toda negociação **já aceita ou confirmada** sob o mesmo `hiring_projects.id` não pode exceder `hiring_projects.global_budget_cents`. Cálculo é agregação SQL pura (`sum()` + comparação), nunca o model julgando "isso cabe no orçamento". Se violar: transição falha com `budget_exceeded`, escalada pro contratante pra autorização explícita (aumentar orçamento ou recusar um dos papéis) — nunca ajuste silencioso.

## 3.4 — Moeda, unidades e precedência entre os três campos de orçamento (ponto 5)

Achado real ao revisar: a seção 2 original (Rodada 1) usa `hiring_needs.max_budget`; a Rodada 2 introduziu `hiring_needs.role_budget_cents` e `hiring_projects.global_budget_cents` — dois nomes pro mesmo conceito, inconsistência real entre as duas rodadas, não intencional. **Correção: `max_budget` é eliminado, `role_budget_cents` é o nome único e definitivo** (bate com a convenção `_cents` de `global_budget_cents`, nunca float).

- `hiring_projects`: `global_budget_cents integer`, `currency text` (ISO 4217, ex. `'BRL'`), não nulo.
- `hiring_needs`: `role_budget_cents integer` nullable (teto individual, quando o contratante define um pro papel específico) — **sem coluna de moeda própria**: toda `hiring_need` sob o mesmo projeto herda a moeda do projeto (constraint: nenhum projeto mistura moeda entre papéis, pré-requisito pra soma do item 3.3 fazer sentido).
- **Precedência:** `role_budget_cents`, quando definido, é o teto individual daquele papel especificamente. Quando nulo, o papel não tem teto próprio mas continua sujeito à checagem coletiva do item 3.3 contra `global_budget_cents` junto com os demais papéis do mesmo projeto.

## 3.5 — Integridade referencial de ponta a ponta (ponto 6)

`hiring_projects.hirer_id` (not null) → `hiring_needs.project_id` (nullable, FK real desde a Rodada 2) → `negotiations.hiring_need_id` (not null, FK) → `negotiation_proposals.negotiation_id` (not null, FK) → `bookings` ganha coluna nova `originated_from_negotiation_id uuid references negotiations(id)`, **unique** (1 booking por negociação, 1 negociação por booking).

Invariante garantida por constraint/trigger, não só por disciplina de código (defesa em profundidade, mesmo princípio do resto do projeto): `negotiations.status = 'confirmed'` se e somente se `negotiations.booking_id is not null` E o `booking` apontado tem `originated_from_negotiation_id` apontando de volta pra esta mesma negociação. Nunca um booking "órfão" de negociação, nunca uma negociação confirmada sem booking real.

## 3.6 — Invalidação de autorização quando a proposta muda (ponto 7)

Reaproveita o padrão de versionamento que `approval_records` já tem em produção (`(professional_id, commercial_root_id, decision_category, subject_key, version)`, "última versão vence"). Regra: cada novo `negotiation_proposals.version` (disparado por mudança de preço/data/escopo/condição) exige uma aprovação NOVA pra aquela versão específica — a transição `accepted_by_hirer`/`accepted_pending_booking` só avança se a aprovação registrada bate exatamente com a versão ATUAL da proposta, nunca uma versão anterior. Isso invalida autorizações antigas **estruturalmente** (por não-correspondência de versão), nunca por um passo manual de "lembrar de revogar".

## 3.7 — Ações internas reversíveis vs. mensagem externa já enviada (ponto 8)

Distinção explícita, nunca misturada: estado interno (`negotiations`, `negotiation_proposals`) é sempre compensável (update, nova versão, rollback de transação). Uma mensagem já entregue a um humano (WhatsApp, notificação) é fato histórico permanente — nunca "desenviada".

**Desenho:** todo `negotiation_events` que corresponde a uma mensagem de saída carrega `channel_message_id` (rastreável até o envio real). Se algo precisa ser corrigido DEPOIS de uma mensagem já ter saído (ex.: o orçamento falhou no item 3.3 depois do contratante já ter recebido uma confirmação), a compensação é um `negotiation_event` NOVO (`kind = 'correction_sent'`, referenciando o evento original) que dispara uma mensagem de correção real pro destinatário — nunca um rollback silencioso de banco que deixa um humano com informação desatualizada sem saber.

## 3.8 — Limites de rodada, custo, retry e escalonamento humano (ponto 9)

- `negotiations.counter_round_count` (incrementa a cada contraproposta), teto configurável `max_counter_rounds` (proposta: 3) — ao exceder, nunca decide sozinho: dispara o mesmo padrão de pendência (`needs_attention`) já usado em outros pontos do projeto, escalando pro responsável autorizado.
- Retry/backoff: reaproveita o padrão de fila durável já exigido pelo charter (ADR 0002) pra `inbound_events` — nenhum mecanismo de retry novo.
- Custo: toda chamada de model desta arquitetura instrumentada em `logAiUsageEvent`/`/admin/ia-custo` desde o primeiro commit (já afirmado na seção 7 original, reafirmado aqui porque a fundadora pediu explicitamente).

## 3.9 — Booking Ativo (prospecção) alimentando o mesmo motor, sem duplicação

A fundadora pediu, na mesma revisão, que a futura inteligência de prospecção ativa (Booking Ativo) possa "alimentar o mesmo motor comercial futuramente, sem duplicação". Resposta de desenho (sem implementar nada agora): `hiring_needs` ganha uma coluna `source` (`inbound_request` | `active_prospecting` | `community_marketplace`, extensível) distinguindo só a ORIGEM, nunca um motor diferente. Uma oportunidade que o Booking Ativo identifica vira uma `hiring_need` normal sob um `hiring_project` cujo `hirer_id` é o cliente/marca sendo prospectado (usando a MESMA identidade unificada da seção 0.1/item 2 do Checkpoint 0 — mesmo um contato ainda não-cliente ganha um registro na mesma tabela de identidade, nunca uma tabela paralela). Dali em diante, é a mesma `negotiation`/`negotiation_proposal`/`negotiation_events` de sempre — só a origem registrada muda.

## 3.10 — Resumo de mudanças de schema propostas (ainda NADA implementado)

| Tabela | Mudança |
|---|---|
| `hiring_projects` | `global_budget_cents integer not null`, `currency text not null` |
| `hiring_needs` | `role_budget_cents integer` (substitui `max_budget`), `source text` (novo, ver 3.9) |
| `negotiations` | `status` ganha `accepted_pending_booking` no enum; `counter_round_count integer default 0`; `booking_id uuid references bookings(id)` |
| `bookings` | `originated_from_negotiation_id uuid references negotiations(id) unique` (novo) |
| `negotiation_events` | `channel_message_id text` (novo, quando aplicável) |
| Function nova | `confirm_negotiation_and_create_booking(negotiation_id, idempotency_key)` — RPC atômica única pra toda a seção 3.2/3.3/3.5 |

Como sempre: proposta pronta pra revisão técnica final da fundadora e do ChatGPT. Nenhum schema tocado, nenhuma migration escrita.
