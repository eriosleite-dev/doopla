# ADR 0014 — Doopla como assistente do contratante e negociação agente-a-agente

- **Data:** 2026-12-01 (atualizado no mesmo dia — seção 6)
- **Status:** Auditoria original (seções 1–5) decidida. A fundadora aprovou formalmente a distinção consultiva/operacional (seção 6) e autorizou o desenvolvimento da ferramenta `compare-public-profiles` (consultiva, dado real, somente leitura). O motor operacional (negociação, ferramentas de escrita, memória do contratante) permanece pendente de aprovação arquitetural — desenho em ADR 0015.
- **Autor:** Claude Code (Principal AI Engineer), em resposta ao documento "DOOPLA — Evolução da inteligência de descoberta e contratação" (01/12/2026).
- **Relacionado:** `docs/ai/AI_ENGINEERING_CHARTER.md` (Fase 1 "memória com aprendizado controlado", Fase 3 "execução agêntica autorizada"); ADR 0004 (fundação de memória/preferências); ADR 0012 (supersessão de memória — padrão a reaproveitar se a Fase 1 de contratante for aprovada).

## 1. O que a fundadora pediu

Resumo das peças novas (documento completo é maior, mas estas são as que mudam arquitetura, não só UI):

1. A Doopla deve poder **agir em nome do contratante**: encontrar, comparar, consultar disponibilidade, negociar — inclusive **simultaneamente com vários artistas** — e consolidar propostas, sempre sob autorização explícita.
2. Deve existir comunicação **agente-a-agente**: a "Doopla do contratante" negocia com a "Doopla do artista", cada uma com contexto, memória, objetivos e limites comerciais isolados (ex.: orçamento máximo do contratante nunca vaza pro cachê mínimo confidencial do artista, e vice-versa).
3. A Doopla deve **aprender preferências do contratante** ao longo do tempo (categorias, estilos, orçamento, talentos favoritos), com possibilidade de editar/revogar — mesmo espírito do que já existe pro profissional.
4. Sugestões proativas e comparação de talentos devem ser conduzidas pela própria inteligência, nunca com dado inventado (ela mesma pede: nunca usar % de compatibilidade fictícia, nunca simular que uma consulta/negociação aconteceu quando não aconteceu).
5. Pediu explicitamente: auditoria das capacidades existentes, dependências técnicas, plano, critérios de aceitação, e validação em preview antes de produção.

## 2. Auditoria do estado real (código inspecionado em 01/12/2026, branch `feature/previa-booking-contratante`)

- **Não existe nenhum agente do lado do contratante.** `src/lib/intelligence/` inteiro é modelado em torno do profissional (`professional_id`); "contratante"/"hirer" só aparecem como prosa dentro de um playbook (`playbook/dj-musica.ts`) — texto que o agente *do artista* usa pra si, nunca um agente que representa quem contrata. O pedido da fundadora é 100% capacidade nova, não extensão de algo parcial.
- **O registro de ferramentas (`src/lib/intelligence/tools/index.ts`) tem hoje 7 ferramentas, todas somente leitura, todas do lado profissional** (`get-professional-profile`, `get-opportunity`, `get-booking`, `get-external-participant`, `get-professional-business-context`, `get-professional-commercial-history`, `get-professional-learned-preferences`). Não existe nenhuma ferramenta de escrita/ação. Isso confirma, com o código atual, que a Fase 3 do charter ("execução agêntica autorizada") **ainda não começou** — é pré-requisito literal pra "negocie com esses três artistas" funcionar de verdade.
- **Memória de profissional já existe de verdade em produção** (migrations 0115/0119/0125/0126/0127): tabela `professional_memories` com `status` em `proposed/approved/rejected/revoked`, RPCs `propose_professional_memory`/`review_professional_memory`, e o padrão de supersessão desenhado na ADR 0012. Isso é uma boa notícia: dá um modelo pronto e já testado em produção pra copiar — mas é **scoped e RLS'd pro profissional**, não serve pro contratante sem uma tabela paralela (`hirer_memories` ou equivalente) e uma ADR própria pra ela.
- **Negociação não é uma entidade distinta.** Nenhuma migration tem algo como `negotiations`; negociação hoje é implícita (mensagens de conversa + transição de status de booking/oportunidade), guardada pelo `policy-gate`/`approval`. "Negociar simultaneamente com 3 artistas pra 1 vaga, e encerrar as outras quando uma fechar" (pedido §5/§7/§8) não tem onde pendurar hoje — precisa de uma entidade nova que agrupe N candidaturas sob 1 necessidade de contratação, com estado de "qual foi escolhida" e desistência controlada das demais.
- **Favoritos são lista plana** (migration 0029, chave primária `user_id + favorited_user_id`, sem `collection_id`). "Coleções privadas" (pedido anterior, §5) e "salvei 3 fotógrafos, quer que eu compare" (este pedido, §3) não têm onde se apoiar sem schema novo.
- **Perfil público compartilhável já existe e já é público, sem exigir cadastro**: `src/app/[slug]/page.tsx`, padrão `doopla.pro/[slug]` (não `/artista/nome` — reaproveitar o que existe, não inventar um segundo), gated pela própria flag `artist_profiles.public_enabled` que já é o controle de visibilidade do artista. **Isso já resolve o pedido §12 inteiro, pra artista real — não depende de nada do catálogo fictício do `/encontrar` e não precisa de nenhuma mudança.** Única ação pendente: quando `/encontrar` passar a usar artista real (Fase 3/4 do plano anterior), o botão "compartilhar perfil" deve apontar pra cá em vez de gerar um link de volta pro `/encontrar`.
- **Painel de custo de IA já existe** (`/admin/ia-custo` + `src/lib/admin/ai-pricing.ts`) — relevante porque qualquer chamada de IA nova do lado do contratante entra na mesma instrumentação, não cria um custo invisível.

## 3. Por que não dá pra implementar isso agora, nem em preview, sem fingir

As peças mais visíveis do pedido — "Negocie para mim", "Compare os talentos", sugestão proativa depois da busca, consolidação de propostas — **dependem logicamente** da execução agêntica (ferramentas de escrita, autorização, idempotência) e da entidade de negociação, que a auditoria acima confirma que não existem. Construir a *tela* dessas ações agora seria exatamente o que a própria fundadora proibiu na rodada anterior (regra 17: "não implemente funcionalidades apenas visualmente, simulando que estão funcionando sem integração real") e o que o charter proíbe explicitamente ("nunca informe que uma consulta, negociação ou confirmação foi realizada quando ela ainda não aconteceu"; "no self-modifying production intelligence"). Não vou construir um botão "Negocie para mim" que não negocia nada.

## 4. Mapeamento pras fases do charter

| Pedido novo | Fase do charter | Está construído? |
|---|---|---|
| Doopla negocia/consulta/confirma em nome do contratante, com múltiplos artistas (§1, §5, §7, §8, §15 casting) | **Fase 3 — execução agêntica autorizada** | Não. 0 ferramentas de escrita hoje. |
| Comunicação isolada entre "Doopla do contratante" e "Doopla do artista", orçamento/cachê confidenciais (§6) | **Fase 3**, com uma camada nova de isolamento de contexto entre dois agentes (inédito — hoje só existe 1 agente, o do profissional) | Não. |
| Memória de preferências do contratante (§14) | **Fase 1 — memória com aprendizado controlado**, mas pro contratante (tabela nova, mesmo padrão de `proposed/approved/rejected/revoked`) | Não (equivalente do profissional existe; do contratante, não). |
| Sugestão proativa / comparação inteligente (§2, §3, §4, §9) | Depende das duas linhas acima pra ser honesta — senão é só copy estática fingindo inteligência | Não construível isoladamente sem fingir. |
| Interface conversacional integrada à descoberta (§10) | Depende das anteriores pra ter o que conversar sobre | Não construível isoladamente sem fingir. |
| Indicadores de descoberta no painel do artista (§13) | Precisa de tabela de analytics/eventos (já apontado como ausente na auditoria anterior) | Não. |
| Perfil público compartilhável / press kit (§12) | Produto, não IA | **Já existe e já funciona** (`/[slug]`). |
| Favoritos, cadastro contextual, proteção de contato (reafirmados aqui, já mapeados na resposta anterior) | Produto/auth, Fase 2 do plano anterior | Parcial — mesma resposta de antes. |

## 5. Minha recomendação

1. **Não abrir nenhuma UI nova de "assistente/negociação" em `/encontrar` nesta rodada.** O único item honesto e sem dependência nova do documento de hoje é confirmar que §12 já está resolvido em produção (nenhuma ação) — fiz isso acima.
2. **Tratar §1, §5, §6, §7, §8, §14, §15 como uma iniciativa de arquitetura única** ("motor de negociação agêntica", Fase 3 do charter) que precisa de desenho formal antes de qualquer linha de código: schema de `negotiations` (agrupando N candidaturas sob 1 necessidade), registro de ferramentas de escrita com classes de risco/idempotência/auditoria (hoje só leitura existe), tabela de memória do contratante (mesmo padrão da ADR 0012), e o protocolo de isolamento entre os dois agentes. Isso é trabalho de várias semanas, não um "próximo preview" — e o charter atribui essa revisão de arquitetura ao ChatGPT como Head of AI antes de eu implementar, não só a você.
3. **Sequência que recomendo, se você aprovar:**
   - (a) Eu escrevo o desenho técnico completo (schema de `negotiations`, contrato das primeiras ferramentas de escrita, protocolo de isolamento de contexto) como ADR própria, pra revisão sua e do ChatGPT — sem tocar banco.
   - (b) Só depois de aprovado o desenho: migrations + ferramentas, atrás de feature flag desligada, sem nenhuma superfície visível pro contratante ainda.
   - (c) Só depois disso testado e com dado real fluindo: a UI de sugestão/comparação em `/encontrar`, porque aí ela não estaria fingindo nada.
   - Isso empurra "sugestões contextuais" e "comparação inteligente" pra FORA da sua "prioridade imediata" (§18) — eles dependem logicamente do que está em "próxima etapa operacional" na sua própria lista, não o contrário. Recomendo resequenciar.
4. Itens do §18 "prioridade imediata" que **não** dependem de nada disso (favoritos reais, cadastro contextual, proteção de contato, perfil público) continuam exatamente como mapeados na resposta anterior — seguem válidos e são o que eu buildaria primeiro quando você quiser retomar o Fase 2 do plano anterior.

Me diz se aprova essa leitura e a sequência — principalmente o ponto 3(a), que é o único próximo passo de IA que eu proporia tocar, e mesmo esse eu escrevo como desenho pra revisão, não como código.

## 6. Atualização (01/12/2026) — decisão da fundadora: distinção formal consultiva/operacional

A fundadora aprovou a leitura acima e formalizou uma distinção que a seção 3 só sugeria implicitamente. Fica registrada como critério de decisão permanente pra esta e futuras features de IA do contratante, não só pra este documento:

### Inteligência consultiva (pode avançar agora, com ferramentas de leitura e contexto temporário)
Busca inteligente; interpretação de linguagem natural; refinamento contextual; comparação de perfis; recomendações; explicação de relevância; sugestões contextuais.

### Inteligência operacional (depende da arquitetura ainda não construída — ADR 0015)
Consulta ativa de disponibilidade; contato com artistas; solicitação de propostas; negociação (simultânea ou não); comunicação entre agentes; execução de ações autorizadas; confirmação e acompanhamento de bookings.

**Critério de corte:** consultiva é tudo que só lê e interpreta dado já existente e autorizado, sem comprometer nada nem iniciar contato externo. Operacional é tudo que muda estado do mundo real (contata alguém, reserva, confirma, compromete). A linha não é "tem IA ou não" — as duas usam IA — é "a ação é reversível/inofensiva por natureza (consultiva) ou gera um efeito que precisa de autorização e rastro de auditoria (operacional)".

Isso muda a linha 39 da tabela da seção 4: **comparação de talentos e recomendações contextualizadas NÃO dependem mais de esperar a Fase 3** — só precisam de uma ferramenta de leitura nova (dado real, autorizado, sem canais de contato) e podem usar o contexto temporário da busca atual em vez de memória persistente. Sugestão proativa de comparação também entra na consultiva, com um critério: só dispara quando há contexto real suficiente (ex.: 2+ favoritos da mesma categoria), nunca em toda busca, e nunca prometendo ação operacional ("negocie para mim", "consulte disponibilidade") enquanto essa capacidade não existir.

**Aprovado nesta atualização:** desenvolvimento da ferramenta `compare-public-profiles` (ver especificação completa e decisões de implementação na resposta da mesma data — reaproveita `ToolDefinition`/Zod/`getReviewSummary`, só dado público real e autorizado, zero canal de contato, zero invenção, zero veredito de "artista geneticamente melhor").

**Continua pendente, sem mudança:** tudo em "inteligência operacional" acima, e tudo o que a ADR 0015 cobre (negociação, ferramentas de escrita, memória do contratante, comunicação agente-a-agente) — aguardando revisão do ChatGPT e aprovação arquitetural explícita antes de qualquer migration ou ferramenta de escrita.
