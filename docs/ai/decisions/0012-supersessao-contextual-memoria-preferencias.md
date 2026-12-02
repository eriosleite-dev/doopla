# ADR 0012 — Supersessão contextual de memórias de preferência (task #76)

- **Data:** 2026-10-20
- **Status:** Desenho + função pura de decisão implementada e testada (sem schema/wiring). Aguardando aprovação da fundadora pra qualquer mudança estrutural (migration, pipeline).
- **Autor:** Claude Code (Principal AI Engineer), em resposta à decisão da fundadora sobre task #76.
- **Relacionado:** ADR 0004 (fundação de `memory-policy.ts`), task #72 (fluxo de confirmação, em produção), `policy-gate-post/matcher.ts` (padrão de `subjectKey` reaproveitado aqui).

## 1. O que a fundadora decidiu

> Quando uma nova preferência aprovada contradizer diretamente uma preferência anterior do **mesmo assunto e escopo**, a antiga deve ser substituída, preservando seu histórico. Mas não quero substituição indiscriminada por `kind`.
>
> - "Sempre faço 2 horas" → "Agora sempre faço 4 horas": substituir após confirmação.
> - "Faço 2 horas em bares" e "4 horas em casamentos": manter ambas.
>
> A confirmação precisa estar vinculada à proposta correta. Se houver ambiguidade, esclarecer antes de alterar.

Três requisitos distintos, tratados separadamente abaixo: (A) decidir quando é contradição real vs. coexistência legítima; (B) nunca substituir sem a profissional confirmar explicitamente aquela substituição específica; (C) quando ambíguo, esclarecer — nunca adivinhar, nunca travar em silêncio.

## 2. Conceito: `subjectKey` (reaproveitado, não inventado)

O projeto já resolve exatamente este tipo de problema em `policy-gate-post/matcher.ts` (`resolveSubjectKey`), pra decidir se uma condição comercial nova é sobre a MESMA instância de uma approval já ativa (ex.: "transporte" vs. "hospedagem" dentro de `logistics_commitment`) ou uma instância nova. A mesma forma resolve o requisito da fundadora aqui:

- Cada preferência passa a ter, além do `kind` já existente (`operational_preference`, etc.), um **`subjectKey`** opcional: um rótulo curto e livre que descreve o ESCOPO a que ela se aplica (`"bar"`, `"casamento"`, `"cliente_corporativo"`...). `null` = regra geral, sem escopo (ex.: "sempre faço 2h").
- **O model PROPÕE o rótulo, nunca decide o que fazer com ele.** Quem decide supersede/coexist/ambiguous é sempre código puro (`resolveMemorySupersessionCandidate`, já implementada) — mesmo princípio de `resolveSubjectKey`: o model nunca é autoridade sobre uma transição de estado.

## 3. O que já está implementado (código + 42 testes, `memory-policy.ts`/`memory-policy.test.ts`)

Função pura, zero I/O, não wired a nada ainda:

```ts
export type ScopedMemoryCandidate = { id: string; kind: MemoryKind; subjectKey: string | null; value: string };

export type MemorySupersessionResolution =
  | { kind: 'coexist' }
  | { kind: 'supersede_candidate'; existing: ScopedMemoryCandidate }
  | { kind: 'ambiguous'; matches: ScopedMemoryCandidate[] };

export function resolveMemorySupersessionCandidate(
  declaration: { kind: MemoryKind; subjectKey: string | null },
  existingApproved: readonly ScopedMemoryCandidate[]
): MemorySupersessionResolution
```

Regra: filtra as aprovadas do MESMO `kind`; dentro dessas, compara `subjectKey` normalizado (trim + lowercase; `null` só casa com `null`). Zero matches → `coexist`. Exatamente um → `supersede_candidate` (aponta pra ela). Dois ou mais → `ambiguous` — **nunca escolhe uma arbitrariamente**, mesmo quando isso significa não decidir.

Também implementada: `buildMemorySupersessionQuestion(newValue, oldValue)` — pergunta determinística que **menciona explicitamente** a preferência antiga (nunca substitui silenciosamente): *"Anotei que você disse: '{nova}'. Isso substitui a preferência anterior ('{antiga}'), certo? Se sim, vou atualizar."*

Isso resolve o requisito (A) por completo e prepara (B) — a pergunta já nasce vinculada à proposta E à memória que ela substituiria, nunca uma confirmação genérica.

## 4. O que NÃO está implementado — precisa da sua decisão antes de eu tocar schema/pipeline

### 4.1 Extrair `subjectKey` na declaração (mudança pequena, recomendo seguir)
Estender `recognizePreferenceDeclaration` (`preference-recognizer.ts`, já em produção) pra devolver também `subjectKey: string | null` — mesmo padrão do extractor do Policy Gate: um campo novo na instrução do model, nunca um recognizer novo. Baixo risco (aditivo, nullable, recognizer já é isolado e testado).

### 4.2 Coluna `subject_key` em `professional_memories` (migration nova)
Pra persistir o que a 4.1 extrai. Sem isso, a função pura da seção 3 não tem dado real pra comparar — hoje toda memória aprovada tem `subjectKey` implícito = `null` (porque a coluna não existe), então TUDO cairia em "mesmo escopo" indevidamente. **Preciso dessa migration antes de ligar qualquer coisa daqui.**

### 4.3 Wiring no fluxo de confirmação (`memory-confirmation-flow.ts`, task #72, já em produção atrás de flag desligada)
Antes de propor uma memória nova, consultar as aprovadas do mesmo profissional+kind, chamar `resolveMemorySupersessionCandidate`. Se `supersede_candidate`: a pergunta de confirmação passa a ser `buildMemorySupersessionQuestion` em vez da genérica; ao confirmar, aprova a nova E revoga a antiga (via `revokeMemory`, mesma transação lógica — preserva histórico, nunca apaga, exatamente como você pediu). Se `coexist`: fluxo de hoje, sem mudança.

### 4.4 O caso `ambiguous` — "esclarecer antes de alterar" (minha recomendação: não implementar ainda)
Este é o ponto genuinamente novo e em aberto. "Esclarecer" significa a Doopla fazer uma PERGUNTA ABERTA (não um simples sim/não) — ex.: *"Você tem preferências diferentes hoje: '2h em bares' e '4h em casamentos'. Isso que você disse agora é pra qual contexto, ou é uma regra geral nova?"* — e então REPROCESSAR a resposta dela pra extrair um `subjectKey` novo a partir de texto livre. Isso é uma forma de interação que não existe em nenhum fluxo atual do projeto (confirmação simples sim/não/ambíguo, sim — uma pergunta aberta com reprocessamento, não).

**Minha recomendação:** não implementar o ciclo de esclarecimento nesta rodada. Em vez disso, quando `ambiguous` (hoje, na prática, só acontece com 2+ matches — dado legado, ou extração genuinamente malfeita do `subjectKey`), tratar como `coexist`: propõe a memória nova normalmente, confirmação genérica, nunca substitui nada. Isso significa que a `ambiguous` genuína que a fundadora quer ("não sei se é geral ou só pra bares") **ainda não gera uma pergunta de esclarecimento de verdade nesta entrega** — é a limitação explícita que estou documentando, não escondendo. Se você quiser o ciclo de esclarecimento completo, é um desenho de interação separado (pergunta aberta → recognizer que extrai `subjectKey` da resposta → reprocessa a proposta original) que posso desenhar numa rodada própria, já que é maior que "só" a função de decisão.

## 5. Resumo do impacto, pra sua aprovação

| Item | Tipo de mudança | Risco | Já feito? |
|---|---|---|---|
| Função pura de decisão + pergunta de supersessão | Código, zero I/O, zero schema | Nenhum (não wired) | ✅ Sim, testado (42 testes) |
| `subjectKey` no recognizer de declaração | Código, campo novo nullable | Baixo (aditivo) | ❌ Não |
| Coluna `subject_key` em `professional_memories` | **Migration** | Médio (schema de produção) | ❌ Não |
| Wiring supersessão no fluxo de confirmação | Pipeline (`memory-confirmation-flow.ts`) | Médio (já atrás da flag desligada de task #72) | ❌ Não |
| Ciclo de esclarecimento pra `ambiguous` real | Desenho de interação novo | Alto (padrão de conversa inédito) | ❌ Não — recomendo não fazer ainda |

**Minha recomendação de sequência, se você aprovar:** 4.1 → 4.2 (migration, você roda) → 4.3 (wiring, ainda atrás da MESMA flag desligada de task #72 — nada muda em produção até você ligar os dois juntos) → 4.4 só depois, como entrega separada.

Me diz se aprova essa sequência, ou quer ajustar algo antes de eu tocar o recognizer/migration.

---

## 6. Revisão da fundadora (02/12/2026, pós-revisão com ChatGPT) — não aprovo "ambiguous = coexist automático"

A fundadora revisou este ADR junto com o Checkpoint 0 e o ADR 0015, e rejeitou explicitamente a recomendação da seção 4.4 ("tratar `ambiguous` como `coexist`, confirmação genérica, nunca substitui nada"). Razão dada, com exemplo próprio: *"uma preferência sobre duração de apresentação não deve substituir outra sobre logística simplesmente porque ambas pertencem à mesma categoria e contexto."* — meu desenho original comparava só `kind`+`subjectKey`; o exemplo dela mostra um caso que bate nos dois (mesmo kind, mesmo subjectKey) mas é sobre um ASSUNTO diferente dentro do mesmo escopo — a seção 4.4 original não tinha como distinguir isso de uma contradição real, e por isso caía na saída mais simples (`coexist` silencioso). A revisão abaixo fecha exatamente essa lacuna.

### 6.1 — Terceira dimensão de comparação: `aspect`

`resolveMemorySupersessionCandidate` ganha um campo novo, além de `kind`/`subjectKey`: **`aspect`** — descrição curta do que a preferência é especificamente sobre (ex.: `"duração"`, `"logística"`, `"forma de pagamento"`, `"tom de comunicação"`). Mesmo princípio de `subjectKey`: **o model PROPÕE o rótulo, nunca decide o que fazer com ele** — comparação continua sendo código puro.

**Lógica revisada** (substitui a tabela da seção 2, mantendo os mesmos 3 tipos de retorno + 1 novo):

| Situação | Resultado |
|---|---|
| `kind` diferente, OU `subjectKey` diferente | `coexist` — sem mudança, nunca era o caso ambíguo |
| Mesmo `kind` + mesmo `subjectKey` + mesmo `aspect`, exatamente 1 match | `supersede_candidate` — like antes, sempre com confirmação explícita nunca automática |
| Mesmo `kind` + mesmo `subjectKey` + mesmo `aspect`, 2+ matches | `ambiguous` — nunca escolhe, mesmo comportamento de antes |
| **Mesmo `kind` + mesmo `subjectKey` + `aspect` DIFERENTE, exatamente 1 match** | **`clarify_aspect_difference` (resultado novo)** — é exatamente o caso do exemplo da fundadora, e é o caso que a seção 4.4 original escondia dentro de `coexist` |

### 6.2 — O ciclo de esclarecimento completo (a seção 4.4 original recomendava NÃO construir isto — revertido por instrução direta)

Quando `clarify_aspect_difference`: pergunta aberta determinística (nunca geração livre) — *"Você já tinha dito: '{valor_antigo}' (sobre {aspect_antigo}). O que você disse agora ('{valor_novo}') é sobre {aspect_novo_proposto}, ou é a mesma coisa dita de outro jeito?"*

- Resposta processada por um recognizer isolado e de schema fechado (mesmo padrão de `delegated-contact/recognizer.ts` — nunca o Planner interpretando livre), que devolve só uma de duas opções: `same_thing` ou `different_things` — nunca uma terceira leitura ambígua sem reperguntar.
- `same_thing` → trata como `supersede_candidate` de verdade a partir daqui (pergunta de confirmação de substituição, revoga a antiga ao confirmar).
- `different_things` → `coexist`, mas agora CONFIRMADO explicitamente pela profissional, nunca assumido por default do sistema.
- Resposta que o recognizer não reconhece → repergunta, nunca assume nenhum dos dois lados.

### 6.3 — Confirmação vinculada à versão correta da memória (resolve "proteção contra confirmações antigas ou simultâneas" ao mesmo tempo)

Toda `professional_memories` ganha uma coluna `version integer` (incrementa a cada mudança aprovada). Toda pergunta de confirmação/esclarecimento gerada carrega `{memory_id, version_no_momento_da_pergunta}`. Ao processar uma resposta: se a versão atual da memória não bate mais com a versão carregada na pergunta (alguém mudou no meio tempo, ou é uma resposta duplicada/atrasada a uma pergunta já superada), a confirmação é **rejeitada como obsoleta** — nunca aplicada contra estado desatualizado — e o fluxo repergunta do zero se ainda fizer sentido. Isto é, ao mesmo tempo, a resposta a "confirmação vinculada à proposta e versão correta" E "proteção contra confirmações antigas ou simultâneas" — mesmo mecanismo (concorrência otimista por versão), nunca dois sistemas separados.

### 6.4 — Atomicidade (reafirmada, agora com o gate de versão acoplado)

A transação de aplicar uma confirmação é: checar versão (6.3) → se bate, revogar a antiga (quando for `same_thing`) + aprovar a nova + incrementar versão, tudo na MESMA transação → se não bate, aborta sem aplicar nada. Preferências compatíveis (`different_things`/`coexist` de `subjectKey` diferente) nunca são tocadas.

### 6.5 — Exclusão de TODAS as recuperações futuras, inclusive resumos/caches/contextos derivados (ponto novo, ainda não coberto em nenhuma rodada anterior)

`selectContextMemories` já lê direto da tabela viva — uma revogação já reflete imediatamente ali, sem ação extra. **O risco real que a fundadora aponta é outro**: se algum código, em algum ponto, copiar o TEXTO de uma memória pra dentro de um artefato derivado e persistido (um resumo de conversa, um snapshot de contexto, um cache de prompt) — esse artefato derivado não desaparece nem se atualiza sozinho quando a memória-fonte é revogada. Nenhuma rodada anterior deste ADR mapeou se isso já acontece em algum lugar do código hoje.

**Proposta, pendente de uma auditoria de código que não fiz nesta rodada (fora do escopo de uma revisão de arquitetura, é tarefa de implementação):** todo artefato derivado que incorpora texto vindo de memória deve carregar a proveniência (`source_memory_id` + `source_memory_version`), igual a todo o resto do projeto já exige para evidência. Ao ler um artefato derivado, o código SEMPRE confere se a memória-fonte ainda está `approved` e na MESMA versão antes de confiar no conteúdo — se não estiver (revogada, ou superada por uma versão nova), o artefato é tratado como obsoleto (regenerado ou descartado), nunca servido como se fosse atual. **Antes de ligar a flag de confirmação em produção, uma auditoria específica precisa confirmar se o Conversation State Ledger (migration 0128) ou qualquer outro snapshot já persiste texto de memória hoje** — se confirmar que sim, a correção acima vira pré-requisito, não só recomendação.

### 6.6 — Taxonomia de 5 categorias (fatos, preferências, observações, contatos, autorizações)

Mapeamento do que já existe contra o que a fundadora pediu — **2 das 5 já têm casa própria e correta, não precisam de redesenho**:

| Categoria pedida | Onde já vive hoje | Ação |
|---|---|---|
| Contatos | `professional_contact_memories` (ADR 0004, tabela própria) | Já correto, nenhuma mudança |
| Autorizações | `approval_records`/Policy Gate (sistema determinístico já existente) | Já correto — nunca deveria se misturar com "memória" no sentido deste ADR, e não se mistura hoje |
| Preferências | `MemoryKind`: `communication_style`/`operational_preference`/`commercial_preference`/`commercial_restriction` | Já modelado, mecanismo de supersessão desta seção se aplica aqui |
| **Fatos** (novo, hoje misturado dentro de `operational_preference`) | — | Proposta: distinguir um fato declarado objetivo ("atendo em São Paulo e Rio") de uma preferência subjetiva — raramente precisa de reconfirmação/supersessão, pela própria natureza de ser um fato, não uma escolha |
| **Observações** (novo, não modelado hoje) | — | Proposta: algo que o SISTEMA infere do comportamento (nunca que a profissional declarou) — sempre confiança menor que fato/preferência declarados, e **nunca pode virar preferência/autorização sozinha** — no máximo, pode gerar uma PROPOSTA de preferência pra confirmação explícita, nunca se promove silenciosamente |

### 6.7 — Flag de confirmação continua desligada até dois pré-requisitos (reafirmando item 6 da revisão da fundadora)

`professional_memory_confirmation_enabled` permanece `false` até: (a) o desenho desta seção 6 estar implementado e testado em sandbox, E (b) a fundadora confirmar, via a consulta SQL read-only preparada em paralelo (`docs/master-plan/CONSULTA_DIAGNOSTICO_PRODUCAO.sql`), o estado real de produção — nunca ligar a flag antes das duas condições, mesmo que uma delas já esteja pronta.

**Nada disto foi implementado nesta rodada** — desenho de arquitetura, mesma regra de sempre: aguardando aprovação final da fundadora + revisão do ChatGPT antes de qualquer migration/recognizer/wiring.
