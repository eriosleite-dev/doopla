# Checkpoint 0 — Reconciliação (Doopla Master Plan v1.1)

- **Data:** 2026-12-01
- **Branch:** `feature/previa-booking-contratante` · **HEAD no momento da redação:** `f5b7d822` (commit deste documento: `59edc66`)
- **Autor:** Claude Code (Principal AI Engineer, per `docs/ai/AI_ENGINEERING_CHARTER.md`)
- **Destinatária:** fundadora Doopla · **Revisão de arquitetura de IA:** ChatGPT (Head of AI), onde aplicável
- **Gate do Master Plan que este documento satisfaz:** Fase 0 "Reconciliação" — entrega *HEAD, matriz atual, contrato API/migração, ownership, baseline*; saída = "PR de documentação aprovado; não apagar produção".
- **Metodologia:** leitura integral do pacote (`DOOPLA_APP_MASTER_PLAN.md` 243 linhas, `DOOPLA_AI_ENGINEERING_SCOPE.md` 67 linhas, auditoria `auditoria-painel-artista-doopla.md` 302 linhas), amostragem de 6 das 78 telas de referência, 5 verificações paralelas (read-only, sem alterar nenhum arquivo) contra o HEAD atual cruzando cada uma das 22 seções do plano com evidência de código real, mais spot-checks próprios sobre os achados de maior risco, mais releitura dos ADRs existentes relevantes (`docs/ai/decisions/0004`, `0012`, `0015`) antes de propor qualquer coisa nova.

---

## 0. Propósito e escopo deste documento

Este é o Checkpoint 0 exigido pelo Master Plan antes de qualquer alteração de código fora do que já está explicitamente aprovado (o novo `/encontrar` e o perfil público full-bleed, construídos nesta sessão). Ele **não autoriza** nada além de si mesmo — nenhuma migration, nenhuma ferramenta de escrita nova, nenhuma mudança de arquitetura foi tocada para produzir este documento. Reafirmando por escrito as restrições vinculantes do próprio plano, porque este checkpoint depende delas:

- **Não é autorização para reescrita big-bang.** Não recomeçar o app do zero.
- **Não substituir o backend sem alinhamento com o engenheiro de IA (Cherif/Slash AI).** Nenhum banco paralelo, nenhuma duplicação de dados.
- **Nenhuma ação externa real, cobrança, envio ou publicação em loja durante testes.** Sandbox e contas de teste sempre.
- **Preservar o que já funciona em produção.** O painel web autenticado (sidebar, mascote, olhos animados, identidade, tipografia, shell desktop) mantém paridade funcional + melhorias pontuais aprovadas — **não é redesign visual** — com a **exceção já aprovada**: o novo grid full-bleed de `/encontrar` e o layout de perfil público construídos nesta sessão ficam como estão, não revertem.
- **Toda divergência técnica ou comercial é decisão da fundadora, nunca dedução silenciosa.** Este documento sinaliza cada uma encontrada (seção 5) com uma recomendação minha — recomendação nunca substitui a aprovação dela quando necessária (migration, runtime, push, deploy).
- **As 78 telas de `03_VISUAL/` são reconstruções estáticas com dados fictícios e logo aproximado.** Usar sempre os componentes oficiais do repositório (`EyeLogo.tsx`, `Mascot`, `ProMascot`, `MascotBall.tsx`), nunca redesenhar o logo a partir das imagens, nunca tratar os dados mockados como produção.

---

## 1. Estado real de branch, commit e divergência

**Requisito do plano (item 1 do "Primeiro checkpoint"):** confirmar branch e commit realmente implantados vs. o que a auditoria de 30/11 examinou (`claude/categoria-b-supabase-env-qsbdq9` @ `07d3c5d`), sem presumir o branch antigo `claude/doopla-backend-login-db-fj5j3y` (parado desde 25/08).

### 1.1 Correção de um achado anterior desta mesma sessão

Uma verificação anterior, feita ainda durante a leitura inicial da auditoria, havia concluído "`feature/previa-booking-contratante` contém `claude/categoria-b-supabase-env-qsbdq9` como ancestral direto, 59 commits à frente, zero divergência". Essa checagem foi refeita agora, do zero, com o repositório convertido de clone raso (`shallow`) para clone completo (`git fetch --unshallow`) e cada comando validado por código de saída explícito — porque um clone raso pode produzir resultados de ancestralidade enganosos, e o número "59" não bateu na nova checagem. Registro da correção em vez de carregar a afirmação antiga adiante sem verificar:

| Comando | Resultado |
|---|---|
| `git rev-parse --is-shallow-repository` (antes) | `true` — explica a checagem anterior não confiável |
| `git fetch --unshallow` | histórico completo obtido |
| `git rev-parse origin/claude/categoria-b-supabase-env-qsbdq9` | `07d3c5d9486e9b98b9c52919c94809dd165bcdc0` — **idêntico** ao commit citado pelo plano; o branch não se moveu desde a auditoria |
| `git merge-base origin/claude/categoria-b-supabase-env-qsbdq9 HEAD` | `269ee8e2eb27b2434d899691324ad8e55f3a4993` |
| `git merge-base --is-ancestor 269ee8e... HEAD` | exit 0 → **confirmado ancestral de HEAD** |
| `git diff --stat 269ee8e... 07d3c5d^2` | **vazio** → árvore de arquivos idêntica |
| `git log --oneline 269ee8e...HEAD \| wc -l` | **36** commits |

### 1.2 O que isso significa, em português

`07d3c5d` (o commit que a auditoria examinou) é, ele mesmo, um merge commit do GitHub: *"Merge pull request #14 from feature/previa-booking-contratante"*. Ou seja, em algum momento esta mesma branch, quando estava no commit `269ee8e`, foi mesclada de volta em `claude/categoria-b-supabase-env-qsbdq9` via PR — e foi esse estado que a auditoria de 30/11 leu. Desde então, `feature/previa-booking-contratante` seguiu em frente (nunca sofreu rebase/reset) e acumulou 36 commits novos — todo o trabalho de `/encontrar` desta sessão (grid full-bleed, perfil expandido, migrations 0133–0138, correções de bugs reportados). A única coisa "não ancestral" entre os dois branches é o próprio objeto de merge commit `07d3c5d` — inevitável topologicamente (uma branch nunca é ancestral de si mesma através de um merge que a recebeu), não uma perda de trabalho.

**Conclusão (substância igual à checagem anterior, número corrigido):** zero código ou decisão que a auditoria de 30/11 examinou foi perdido, sobrescrito ou diverge do estado atual. Checkpoint 0 pode se apoiar com segurança na auditoria como linha de base, complementada pela verificação direta de código feita na seção 2.

Como evidência adicional de continuidade (não de outro commit avulso): `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md`, escrito hoje por uma sessão anterior do Claude Code dentro deste mesmo trabalho, audita o branch no commit `12d29d0` — confirmado também ancestral de HEAD, 29 commits atrás do HEAD atual. Mesma linha histórica, sem ramificação.

**Minha recomendação:** nenhuma ação necessária aqui — é puro registro. Ao citar "commits à frente" em qualquer comunicação futura (com Cherif, com ChatGPT), usar `269ee8e..HEAD` (36, crescendo) como base, não o número antigo.

---

## 2. Matriz de requisitos 01–22

**Requisito do plano (item 2):** inventariar cada seção ID 01–22 como existente / parcial / simulado / novo / dependência externa-ou-IA, com arquivo, evidência, lacuna, risco, teste e responsável.

Construída por 5 verificações paralelas e independentes, cada uma lendo o código atual diretamente (nunca só a prosa da auditoria), com instrução explícita de sinalizar qualquer achado que **contradissesse** a auditoria de 30/11 em vez de só confirmá-la. Nenhuma linha chegou a precisar do escape "não verificado diretamente" — todas as 22 têm evidência de arquivo real por trás. Nenhum arquivo de produção foi alterado para produzir esta matriz.

### 01 — Visão, identidade e abertura [V01–V03]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `src/app/page.tsx:15-64` (Home real = `_home/home.html` estático); `_home/home.html:331-370` (seção `#planos` com preços); `src/app/auth/actions.ts:37,146,244,265` (`signInWithPassword`/`signUp`/`signOut` reais); `EyeLogo.tsx` reusado em 8 arquivos |
| Lacuna | V01 pede tela minimalista (fundo escuro, olhos grandes, 1 headline, 2–3 CTAs, **sem** grid/preços); a Home real de produção é uma landing de marketing completa com seção de planos na mesma rota `/`. `/login`/`/cadastro` já usam auth real e estão mais perto do V02/V03 |
| Risco | Reconstruir V01 do zero pode quebrar conversão já calibrada da home atual; não reconstruir deixa em aberto se V01 é rota nova ou substituição |
| Teste proposto | Snapshot de `/` hoje vs. PNG V01; se a divergência for mantida, registrar decisão explícita da fundadora (ver seção 5) |
| Responsável | Claude (proposta) + **Fundadora (decisão)** |

**Achado novo (não estava na auditoria):** a divergência entre a Home de marketing real e o mock minimalista V01 não tinha sido flagrada antes — é conflito plano-vs-produção genuíno, não uma lacuna de implementação. Ver seção 5.

### 02 — Encontrar artistas [V04, V05, W01]

| Campo | Conteúdo |
|---|---|
| Classificação | **Simulado** (dados) + **parcial** (UI/UX, já aprovada como exceção) |
| Evidência | `src/app/encontrar/actions.ts:11-19` (RPC `search_booking_preview` sobre `booking_preview_profiles`, nunca `artist_profiles`); `dashboard/perfil/gallery-actions.ts:142` (`discovery_enabled` gravado em `artist_profiles`, sem nenhum consumidor); `encontrar/page.tsx:104-129` (favoritos só `localStorage`) |
| Lacuna | Grid/UX full-bleed já aprovada e implementada (exceção do plano), mas a fonte de dados é 100% fictícia; busca real sobre `discovery_enabled=true` não existe |
| Risco | V05 exige explicitamente "sem dados de demo em produção" — risco de publicar a demo pensando que já é a funcionalidade real |
| Teste proposto | Popular 100+ `artist_profiles` de teste com `discovery_enabled=true`, trocar a RPC por uma função real equivalente, validar retorno completo + paginação sem perda de posição |
| Responsável | Claude + Cherif |

**Nota:** este achado confirma integralmente a classificação que a própria auditoria já dava à descoberta pública — não é surpresa, é a base sobre a qual todo o trabalho desta sessão foi construído conscientemente como demo aprovada.

### 03 — Perfil profissional único [V06, V07, W02]

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** (canônico, real) + **parcial** (não integrado ao catálogo demo) |
| Evidência | `src/app/[slug]/page.tsx:25` (`.from('profiles')`) e `:38` (`.from('artist_profiles')`) — perfil público canônico real, **separado** do overlay construído em `encontrar/page.tsx` sobre `booking_preview_profiles` |
| Lacuna | Duas implementações de "ver perfil de artista" coexistem hoje: `/[slug]` real vs. overlay demo de `/encontrar`. O plano exige um único componente/registro (seções 03 e 22) |
| Risco | Manter as duas em paralelo além deste checkpoint gera UX divergente e manutenção duplicada |
| Teste proposto | Feature-flag apontando o overlay de `/encontrar` para dados reais de um artista de teste (`discovery_enabled=true`), validar paridade de campos/visual com `/[slug]` |
| Responsável | Claude |

### 04 — Acesso e conta de contratante [V08]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** (não implementado) |
| Evidência | `encontrar/page.tsx:633` (único elemento de auth é um ícone genérico `<Link href="/login">`, sem contexto); bloco `useDemoFavorites` (linhas 104-129) confirma favoritar funciona 100% sem login, sem nenhum intercept |
| Lacuna | V08 exige cadastro contextual que preserva artista/projeto/filtros e retoma após login; não existe nenhum intercept hoje em favoritar/comparar/solicitar proposta |
| Risco | Implementar o gate antes de resolver ID 02 (busca real) o acoplaria a dados fictícios, exigindo retrabalho |
| Teste proposto | Anônimo favorita → clica "Solicitar proposta" → deveria ver V08 com retomada exata da intenção pós-signup; hoje falha na primeira etapa (gate inexistente) |
| Responsável | Claude + **Fundadora** (decide se implementa já sobre a demo ou só após ID 02) |

**Cruzamento com ADR 0015 (seção 10 daquele documento):** esse mesmo ADR, escrito hoje por outra sessão, já atribui a Claude Code, "agora, sem esperar nada", exatamente este item — "cadastro gratuito do contratante, proteção de contato, perfil público compartilhável, controle de visibilidade". Ou seja, este gap já está endereçado como próximo passo meu em um documento paralelo aprovado para prosseguir sem bloqueio. Ver seção 4.

### 05 — Contratação inteligente [V09–V13]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** (ciclo booker↔artista existente) + **novo** (fluxo contratante-facing V09–V13) |
| Evidência | `src/lib/supabase/types.ts:5` (`UserRole = 'artista'\|'booker'\|'agencia'`, sem `contratante`); `:192-198` (`BookingStatus`: proposta_enviada/aceita/recusada/aguardando_pagamento/concluida); `dashboard/propor/propose-form.tsx:11-182` (proposta = booker escolhe artista próprio, sem projeto/papéis múltiplos); `dashboard/bookings/[id]/counter-form.tsx:7-40` (contraproposta = só % de comissão) |
| Lacuna | Não existe papel/conta de contratante, comparação de candidatos (V10), comparação de propostas versionadas (V11) nem projeto/papéis múltiplos (V12) — zero `project_id` no schema atual |
| Risco | Construir V09–V13 sem reconciliar com a máquina de estados atual de `BookingStatus` cria duas regras de negócio paralelas — proibido pelo plano (seção 0) |
| Teste proposto | Projeto fictício em sandbox com 2 papéis (DJ+fotógrafo) para o mesmo cliente; confirmar 2 bookings vinculados a um projeto comum e comparação exibindo valores reais |
| Responsável | Cherif (papel contratante, `project_id`, estados) + Claude (UI) + Fundadora (aprovar criação do papel) |

**Isto já tem desenho técnico pendente de aprovação — não propor do zero.** `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md` (hoje, mesma branch, commit de auditoria `12d29d0`, 29 commits atrás do HEAD atual) já cobre exatamente este domínio: tabelas novas `hiring_needs`/`negotiations`/`negotiation_proposals`/`negotiation_events`, isolamento bilateral contratante↔artista estrutural (não por prompt), reuso do framework de ferramentas/approval/policy-gate existente. É **proposta, não implementação** — está explicitamente aguardando aprovação da fundadora e revisão do ChatGPT (Head of AI), e o próprio ADR registra que não foi conferido contra o Master Plan (que não existia quando foi escrito). Cruzamento feito agora, pela primeira vez:

- **Alinhamento forte:** a divisão de responsabilidades do ADR 0015 (seção 10) — Claude = UI/descoberta/frontend; futuro engenheiro de IA = schema/máquina de estados/isolamento — bate com a do Master Plan (seção 22) e com `DOOPLA_AI_ENGINEERING_SCOPE.md`, escritos de forma independente. Convergência, não coincidência forçada.
- **Pergunta em aberto do ADR 0015, respondida por esta verificação:** o ADR levanta como hipótese não confirmada se `bookings` já tem um estado tipo "hold"/tentativo que `negotiations` poderia reaproveitar para reservas temporárias. A verificação desta seção (ver ID 09 abaixo) confirma que **não** — o enum real de `bookings` é só proposta_enviada/aceita/recusada/aguardando_pagamento/concluida/cancelada, sem estado de retenção. A hipótese de fallback do próprio ADR 0015 (`negotiations.status='accepted_pending_booking'` cobrir o papel sem reserva formal em `bookings`) é a leitura correta dado o schema real.
- **Ponto de tensão genuíno a levar à fundadora:** o ADR 0015 recomenda **não** criar `casting_projects` agora (`hiring_needs.project_id` fica nullable, sem tabela própria, por ser "complexidade prematura sem caso de uso real"). O V12 do Master Plan, porém, descreve projeto multiartista com papéis múltiplos e orçamento por papel como parte explícita do MVP de contratação. Não é contradição de fato — é uma escolha de sequenciamento que precisa ser confirmada à luz do plano agora disponível. **Minha recomendação:** manter a fase do ADR 0015 (nullable agora, tabela completa só quando houver uso real) — o próprio Anexo D do Master Plan pede trabalho faseado e desaconselha big-bang; o projeto multiartista pode nascer como "2+ negociações com o mesmo `hiring_need`/tag informal de projeto" sem a tabela dedicada, e evoluir depois.

**Contradição vs. a prosa resumida da auditoria:** a frase "Bookings: Ciclo web real; mobile só leitura" é verdadeira mas descreve o fluxo booker→artista (comissão sobre booking já combinado), não o fluxo contratante-facing de descoberta→proposta→comparação que V09–V13 pede. Uma leitura rápida da auditoria pode subestimar quanto da seção 05 é, na prática, `novo`.

### 06 — Onboarding do artista [V14–V17]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `cadastro/preparar/PrepareForm.tsx:9-19` (correção de 15/09/2026 documentada no próprio código: etapa de canal removida, `SUBSTEPS=3`); `:33-45` (`ConversationalField`: textarea único, aviso honesto de que captura de áudio real não existe); hidden inputs `:155-160` (`stageName, profession, local, bio, link, negotiationNotes` — `profession` no singular) |
| Lacuna | Onboarding conversacional real já existe, mas captura 1 profissão só; não há etapa "Como funciona sua carreira hoje?" (booker/agência/equipe) como multi-seleção |
| Risco | Migrar `profession` de valor único para múltiplo tem raio de impacto amplo (perfil público, busca, booking) se não escopado com cuidado |
| Teste proposto | Completar onboarding declarando 2 profissões (DJ+fotógrafo) e confirmar que perfil público e `/encontrar` refletem ambas sem perder a primeira |
| Responsável | Cherif (schema profissões múltiplas) + Claude (fluxo) + Fundadora (aprovar textos/etapas finais) |

### 07 — Home do artista e chat [V18–V20]

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** (parcial, Home/pendências) + **simulado-ou-parcial** (inbox/vínculo conversa↔booking) |
| Evidência | `dashboard/pro-home-cache.ts:61` (`getCachedPendencyRows`, fonte única, consumida igualmente em `layout.tsx:160`, `notification-bell.tsx:69`, `notificacoes/page.tsx:27` — sem fórmula duplicada, confirma a auditoria); `dashboard/bookings/[id]/page.tsx:28` e `pro-booking-detail-view.tsx:64` (comentário do próprio código confirma: `related_booking_id` "sempre retornava null na prática"); `dashboard/conversas/` só contém `[conversationId]/`, sem página-índice |
| Lacuna | Não há inbox pesquisável com paginação (V20); vínculo conversa↔booking existe como coluna mas nunca é escrito |
| Risco | Lançar uma "inbox real" sem antes consertar o write-path de `related_booking_id` cria uma nova superfície simulada disfarçada de real |
| Teste proposto | Enviar WhatsApp vinculado a um booking confirmado em sandbox; confirmar que o vínculo é gravado e a Home reflete a pendência sem duplicar |
| Responsável | Cherif (write-path do vínculo) + Claude (UI de inbox/Home) |

### 08 — Carreira: central integrada [V21]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** (hub/roteamento sobre dados existentes) |
| Evidência | `src/app/dashboard` lista `trabalhos/bookers/dinheiro/contratos/comunidade/agenda/...` como rotas irmãs independentes; nenhuma ocorrência de "Carreira" em `dashboard/**/*.tsx`; nenhum diretório `dashboard/carreira` |
| Lacuna | Hub não existe; 2 dos 7 itens que deveria linkar (Clientes=seção 11, Inteligência de carreira=seção 15) também não existem ainda como domínios |
| Risco | Lançar o hub antes de 11/15 existirem arrisca links mortos ou placeholders — proibido explicitamente pelo plano |
| Teste proposto | Navegar ao hub e abrir cada item hoje disponível (Bookings, Contratos, Minha equipe) confirmando que abre o registro canônico sem duplicar dado; itens não implementados ficam **fora** do hub, nunca desabilitados como engano |
| Responsável | Claude (hub, escopo inicial reduzido) + Fundadora (aprovar ordem de entrega parcial) |

### 09 — Bookings e negociações [V22–V25]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `supabase/migrations/0003_bookings.sql:8-14` (enum: proposta_enviada/aceita/recusada/aguardando_pagamento/concluida); `0024_cancelamento_reembolso_estrutural.sql:16` (+cancelada); `mobile/app/(tabs)/bookings/[id].tsx:159` ("Aceitar, recusar, cancelar, remarcar e marcar como pago ainda não estão disponíveis pelo app — use o painel web"); `mobile/src/lib/data/bookings.ts:67-112` (só `.select()`, zero writes) |
| Lacuna | 6 estados reais vs. ciclo de 11 estágios do plano; sem agrupamento projeto/múltiplos-papéis (V12) |
| Risco | Paridade mobile do "Aceite" (ciclo completo no app) exige novas write actions reais — risco de virar reescrita se não escopado como adição |
| Teste proposto | Criar 2 negociações paralelas para o mesmo cliente via 2 oportunidades→bookings, confirmar transições independentes; E2E mobile reusando a mesma server action do web |
| Responsável | Claude (mobile UI + wiring) + Cherif (se houver matching/IA na contraproposta) |

### 10 — Agenda [V26–V28]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** |
| Evidência | `dashboard/agenda/page.tsx` (291 linhas) + `calendar.ts` (138 linhas) — mês/semana/lista reais; grep por drag/Google/Apple/Outlook/iCal: zero resultados |
| Lacuna | Sem integração de calendário externo (já listado como pendência no Anexo C do plano); sem drag/drop de reagendamento |
| Risco | Fuso horário e horário cruzando meia-noite (caso citado explicitamente no plano) não verificado nesta checagem |
| Teste proposto | Criar evento cruzando meia-noite em fuso não-UTC, confirmar dia correto em mês/semana/lista; testar que drag-reagendamento de evento vinculado a booking roteia para fluxo de remarcação em vez de mutar silenciosamente |
| Responsável | Claude |

### 11 — Clientes inteligentes [V29–V30]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** (entidade CRM) + **parcial** (dados já existem, só não estruturados) |
| Evidência | Nenhum `CREATE TABLE public.clients` em `supabase/migrations/*.sql` (grep completo, vazio); `client_name`/`client_contact` como texto livre, duplicados em **três caminhos de entrada independentes**: `0022_contract_generator.sql:15` (`bookings.client_name`, alimentado manualmente pelo booker ao gerar contrato); `0023_perfil_completo_e_orcamento.sql:68-69` + `0082_public_link_conversation.sql:208-209` (`opportunities.client_name`/`client_contact`, alimentado pelo formulário público `/orçamento/[slug]`); `0051_runtime_orchestrator.sql:953-961` (`opportunities.client_name`, alimentado automaticamente a partir de `external_participants.name` quando uma oportunidade nasce de uma conversa de WhatsApp) — e depois copiado de `opportunities` para `bookings` na confirmação direta (`0087_direct_booking_no_booker.sql:121-128`, `0090_direct_booking_subject_key_fix.sql:84-88`) |
| Lacuna | Sem ID estável, sem dedup, sem histórico cross-booking; migração precisa reconciliar valores já duplicados em **2 tabelas alimentadas por 3 caminhos diferentes**, não é "criar tabela nova" isolado |
| Risco | Plano proíbe explicitamente "fundir por nome similar" — maior ambiguidade do cluster: heurística errada funde duas Marinas diferentes ou falha em unir a mesma cliente entre canais (WhatsApp/formulário público/booker manual) |
| Teste proposto | Semear 2 clientes "Marina" distintas (telefones diferentes) nas 3 linhas-origem; rodar backfill; confirmar 2 registros canônicos distintos, zero fusões incorretas, fila de revisão para casos abaixo de um limiar de confiança |
| Responsável | Cherif (resolução de identidade/dedup + script de migração) + Claude (UI lista/detalhe/busca) + **Fundadora** (aprovar backfill irreversível antes de produção) |

**Infraestrutura adjacente já existente, não confundir com isto:** `docs/ai/decisions/0004-roadmap-contatos-memoria-relacionamento.md` (Rodada 3, aprovada e implementada) já traz `professional_contact_memories` (migration 0115) — memória de contato do **artista** ("fala com a Marina" no WhatsApp: nome, telefone normalizado, consentimento em duas camadas, exclusão física real sob pedido). É uma peça de identidade/contato madura e testada, mas resolve um problema diferente do CRM desta seção: não tem booking/financeiro/histórico comercial vinculado, é escopada à memória pessoal do artista, não ao relacionamento comercial da plataforma. **Minha recomendação:** ao desenhar `clients` (seção 11), reaproveitar o padrão de normalização de telefone e o modelo de consentimento em duas camadas de `professional_contact_memories` (mesma função `normalizeWhatsappPhone`, mesmo princípio de nunca inferir consentimento comercial da simples existência do registro) — mas como peça de infraestrutura compartilhada, nunca fundindo as duas tabelas em uma só, já que seus ciclos de vida e titularidade de dado são genuinamente distintos.

### 12 — Financeiro [V31–V33]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** (campos de recebimento existentes) + **novo** (modelo de parcela/vencimento) |
| Evidência | `supabase/migrations/0046_payment_details.sql:29-44` (tabela é só dados de recebimento Pix — pix_key/holder_name/status, não rastreio de transação); `dashboard/dinheiro/page.tsx:37` (comentário no próprio código: "auto-reportados, nunca uma confirmação de terceiro/gateway"); grep por parcela/vencimento/installment como coluna real: zero resultados |
| Lacuna | Nenhum schema de parcelamento (50/50, 7/30/60 dias, data customizada) existe — módulo inteiramente novo; campos `invoice_*` existem mas sem emissão de NF (achado positivo: comportamento atual já está em conformidade com "não emitir sem integração", que é exatamente o que o plano pede) |
| Risco | A regra aprovada de cobrança automática no vencimento exige o schema novo de parcela/vencimento **e** integração com outreach WhatsApp **e** com o Approval/Policy Gate existente — fácil subestimar como "só adicionar colunas" |
| Teste proposto | Booking confirma com 2 parcelas de datas customizadas; simular relógio atingindo o 1º vencimento; confirmar exatamente 1 cobrança gerada (idempotente, no padrão de `0111_inbound_outbound_idempotency.sql`) e que marcar 1 parcela como paga manualmente não afeta o cronograma da 2ª |
| Responsável | Cherif (schema + wiring de automação ao Approval Engine/outreach) + Claude (UI) + **Fundadora** (validar redação final da política de auto-cobrança antes de habilitar em produção) |

**Contradições vs. a auditoria neste cluster (09–12):** nenhuma — todos os achados corroboram a auditoria de 30/11. O único refinamento é a extensão real do dado de cliente duplicado (seção 11, acima).

### 13 — Contratos inteligentes + DocuSign [V34–V37]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** + **dependência externa** |
| Evidência | `supabase/migrations/0022_contract_generator.sql:1-30` (gera só cláusulas de escopo/partes/evento; pagamento/cancelamento explicitamente pendentes no próprio comentário); `0013_booking_contract_url.sql:1-11` ("sem geração nem assinatura eletrônica de verdade ainda"); `0091_contract_upload_bucket.sql` (upload real existe); `mobile/app/(tabs)/bookings/[id].tsx:124-128` (mobile = só link "Ver contrato", read-only); grep repo-wide por "docusign" = **0 resultados**, confirmado nesta checagem também por grep próprio independente |
| Lacuna | Zero assinatura eletrônica em qualquer lugar do sistema; geração cobre só 3 módulos de cláusula; **não existe a tela central "Contratos"** com busca/paginação que o plano pede — hoje são só ações soltas por booking individual |
| Risco | Maior risco do pacote inteiro: DocuSign não contratado (API, preço/envelope, modelo multiusuário, revisão jurídica tudo pendente) — qualquer prazo é frágil até isso fechar |
| Teste proposto | Sandbox DocuSign ponta-a-ponta (2 assinantes, webhook duplicado/fora de ordem, idempotência) + regressão: contratos antigos (link manual) continuam abrindo depois que a central existir |
| Responsável | Cherif (webhook/segredos) + **Jurídico** (cláusulas/modelo) + **Externo** (DocuSign) + Claude (UI central/busca) |

**Nuance vs. a auditoria:** a frase "texto parcial sem certas cláusulas e sem assinatura" **subestima** a lacuna real — não existe sequer a tela central que a seção 13 do plano exige.

### 14 — Materiais inteligentes [V38–V41]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** |
| Evidência | Nenhuma pasta "materiais" em `dashboard/`; `0015_profile_photo_and_public_link.sql:36` (`portfolio_url` = 1 coluna texto, não biblioteca); grep por `insert into storage.buckets` em todas as migrations → só 3 buckets existem (`avatars`, `contracts`, `artist-gallery`) — nenhum de materiais/press-kit |
| Lacuna | Nenhuma tabela, bucket ou rota existe hoje — 100% a construir (categorias, versionamento, permissões por tipo de dado, fluxo "atualizei o rider no WhatsApp") |
| Risco | Fácil subestimar o esforço por parecer "só upload" — versionamento não-retroativo em booking já confirmado e permissões por sensibilidade (bancário/pessoal) não são triviais |
| Teste proposto | Upload de rider novo via WhatsApp → booking já confirmado mantém versão antiga, booking novo usa versão nova; arquivo privado não vaza por link direto |
| Responsável | Claude (schema+UI) + Cherif (classificação do material) |

**Nuance vs. a auditoria:** "Placeholders" **superestima** o que existe — não há nem placeholder de rota; é ausência total de domínio.

### 15 — Career Intelligence [V42–V44]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** |
| Evidência | `src/lib/intelligence/tools/get-professional-commercial-history.ts:8-12` — comentário no próprio código de produção: "zero 'cachê médio'/padrão (isso é Career Intelligence, **fora de escopo**)"; nenhuma rota "carreira" em `dashboard/` |
| Lacuna | Depende de CRM (seção 11) e Financeiro confiável (seção 12, hoje autodeclarado) existirem primeiro — o próprio plano reconhece isso |
| Risco | Implementar antes da hora gera insight que não reconcilia com os números reais, violando o próprio critério de aceite da seção; tentação de preencher gráfico vazio com estimativa, que o plano proíbe |
| Teste proposto | Usuário com 0 bookings não recebe gráfico (texto natural, não estimativa); usuário com histórico vê "cachê médio" batendo exatamente com soma/contagem do Financeiro |
| Responsável | Cherif (agregação/denominador) + Claude (UI/estados vazios) + Fundadora (aprovar objetivos do multi-select) |

**Achado positivo não mencionado na auditoria:** o código já exclui deliberadamente "cachê médio" com comentário explícito — não há lógica errada para desfazer, só ausência limpa, o que facilita a implementação futura.

### 16 — Comunidade e Doopla Network Intelligence [V45–V49]

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** (Comunidade) + **novo** (Network Intelligence) |
| Evidência | `0059_community_core.sql:35-218` (`community_categories`/`tags`/`profiles`/`topics`/`topic_tags`/`posts`/`mentions`/`saved_topics`/`notifications` reais); busca em `src/lib/intelligence/tools/` (8 arquivos) → nenhum de matching cross-profissional; `policy-gate-post/matcher.ts:8-15` é matching de **política de mensagem**, não de profissionais |
| Lacuna | Network Intelligence exige motor novo cruzando especialidade/portfólio entre 2 perfis — hoje só existe busca fictícia (`/encontrar` demo) e busca textual da comunidade, nenhuma faz correspondência por relação profissional |
| Risco | O plano pede reusar "a mesma busca/matching que Encontrar" — mas Encontrar real (seção 02) também não existe ainda; risco de construir 2 motores de busca sem perceber, proibido pelo próprio plano |
| Teste proposto | Regressão Comunidade: tópico+5 tags+menção+notificação real; Network: DJ pede fotógrafo de press kit, sistema retorna com evidência real de portfólio, não lista genérica |
| Responsável | Claude (UI Comunidade) + Cherif (motor Network Intelligence) + **Fundadora** (decidir ordem seção 02 vs 16) |

**Achado novo, não estava na auditoria:** dependência cruzada não documentada entre seção 02 (Encontrar real) e seção 16 (Network Intelligence) — ambas quereriam ser "a primeira" a construir o motor de matching. Ver seção 5.

### 17 — Minha equipe [V50–V54]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** + **novo** |
| Evidência | `0005_invites.sql:31-41` (`representations`: só `artist_profile_id, booker_profile_id, created_via_invite_id` — zero coluna de permissão); `0094_agenda_entries_update_policy.sql:24-35` (RLS: qualquer `representation` dá acesso total de UPDATE à agenda, tudo-ou-nada) |
| Lacuna | Zero modelo de permissão granular por capacidade, papel, território, exclusividade ou comissão — o vínculo hoje é binário |
| Risco | Introduzir granularidade sobre uma tabela hoje binária exige reescrever TODAS as RLS que já confiam em "representation existe" (agenda, bookings, financeiro) na mesma migração — risco real de vazamento se feito parcialmente |
| Teste proposto | Vincular booker↔artista com permissão só de "agenda" (sem financeiro); chamar RPC financeiro direto via API Supabase (contornando a UI) e confirmar bloqueio |
| Responsável | Cherif (schema/RLS) + Claude (UI) |

### 18 — Painel do Booker [V55–V59]

| Campo | Conteúdo |
|---|---|
| Classificação | **Parcial** + **novo** |
| Evidência | `dashboard/page.tsx:19-27` (comentário explícito: Home nova é "da superfície profissional, nunca Booker"); `booker-home-view.tsx:56-60` ("Home LEGADA... mesmo visual bege"); `data.ts:581-602` (`getBookerArtistRelationships` sem paginação — carrega todas as representations de uma vez) |
| Lacuna | Booker nunca vê o shell/mascote/nav novos — preso à interface bege legada; lista "meus artistas" não pagina server-side |
| Risco | Com 100+ artistas vinculados (critério de aceite do plano), a Home do booker hoje faz fetch completo sem paginação — risco de payload/timeout real, não teórico |
| Teste proposto | Seed de 100 `representations` para um booker; medir tempo/payload de `/dashboard` e `/dashboard/artistas`; deve paginar, não estourar |
| Responsável | Claude (shell/paginação) + Cherif (RPC otimizada se preciso) |

**Achado novo:** o booker ficar permanentemente preso ao shell legado (nunca alcança a Home nova) não tinha linha dedicada na auditoria herdada — vale decisão explícita da fundadora sobre timing de paridade visual do booker (distinto da diretriz de preservar o shell do artista).

### 19 — Configurações, memória e autonomia [V60–V66]

| Campo | Conteúdo |
|---|---|
| Classificação | **Simulado** + **novo** |
| Evidência | `memory-policy.ts:1-30` (cabeçalho documenta: módulo 100% isolado, zero conexão com runtime/Classifier/Planner, `revokeMemory` nunca apaga fisicamente); `pro-configuracoes-view.tsx:136-206` (accordions reais: Assinatura/Conta/Perfil/Notificações/Canais/Privacidade/Ajuda — nenhum "Minha Doopla"); `planner/invariants.ts:429-431` (reconfirmado: só `consult_professional` e `answer_with_known_information` exigem revisão humana) |
| Lacuna | Não existe tela "Minha Doopla"; o módulo de memória nem está ligado ao runtime de produção |
| Risco | O plano presume "remoção impede uso futuro"; mas `revokeMemory` (de preferência) só muda status, nunca apaga fisicamente — se a UI prometer "exclusão" sem isso, cria promessa de LGPD não cumprida |
| Teste proposto | Ligar `memory-policy.ts` a uma tabela real, gravar preferência, chamar `revokeMemory`, confirmar via SELECT direto que o dado físico ainda existe |
| Responsável | Cherif (ligar ao runtime + decidir exclusão física) + Fundadora (política LGPD) + Claude (UI) |

**Muito mais maduro do que "zero código" sugeriria — não repropor do zero.** `docs/ai/decisions/0012-supersessao-contextual-memoria-preferencias.md` já tem uma função pura testada (`resolveMemorySupersessionCandidate`, 42 testes) para o caso "nova preferência contradiz uma antiga do mesmo assunto/escopo", com sequência de implementação já proposta e parcialmente aprovada em princípio pela fundadora (4.1 extrair `subjectKey` → 4.2 migration → 4.3 wiring, ainda atrás de flag desligada da task #72 → 4.4 ciclo de esclarecimento, deliberadamente adiado). `docs/ai/decisions/0004` (Rodada 3) também já implementou e testou, para o caso específico de contatos do WhatsApp, o padrão de exclusão física real + consentimento em duas camadas que a seção 19 do plano precisa generalizar. **Minha recomendação:** a tela "Minha Doopla" do plano deveria nascer consumindo esses dois mecanismos já prontos (supersessão + exclusão física), não reinventá-los — o trabalho que falta é principalmente wiring + UI, não desenho novo.

### 20 — Assinaturas e ativação [V67–V69]

| Campo | Conteúdo |
|---|---|
| Classificação | **Simulado** + **dependência externa** |
| Evidência | `market.ts:49-88` (`stripePriceIds: null` em todo plano/mercado); `pro-upgrade-modal.tsx:28-35` ("sem Real Billing/Stripe ainda"); `0099_billing_kill_switch.sql:1-20` — **incidente de segurança real já ocorrido**: `confirm_booker_pro_upgrade` tinha grant a `authenticated`, permitindo qualquer booker se autoconceder o plano pago de graça; já corrigido via kill switch |
| Lacuna | Nenhum PSP integrado; preços no código são placeholders |
| Risco | **Já houve um incidente real deste tipo exato** — qualquer nova superfície de assinatura precisa nascer atrás do mesmo guard `billing_enabled` ou repete o furo |
| Teste proposto | Chamar a RPC de upgrade direto via API Supabase com `billing_enabled=false` (deve falhar) e `=true` (deve conceder) |
| Responsável | Cherif/Externo (PSP) + Fundadora (aprovação de preço antes de cobrar) |

**Risco padrão a levar explicitamente à seção 5:** qualquer código novo de billing/entitlement deve, por regra, nascer atrás do mesmo `billing_enabled` guard — não assumir que "é só uma tela nova" é seguro.

### 21 — Doopla Control Center [A01–A06]

| Campo | Conteúdo |
|---|---|
| Classificação | **Existente** + **novo** |
| Evidência | Rotas reais: `src/app/admin/{agencias,conversation-scenarios,comunidade,usuarios,ia-custo}`; `conversation-scenarios/{Panel.tsx,actions.ts,page.tsx}` (711 linhas, painel real, mas grep por "baseline"/"golden" vazio); grep por `network.?intelligence\|business.?intelligence` em todo `src/` vazio |
| Lacuna | `conversation-scenarios` é a peça mais próxima de "Intelligence Core" mas sem versionamento/baseline nem bloqueio automático de release; não há kill switch geral de ação externa (só o de billing); zero Network/Business Intelligence |
| Risco | A fundadora pode supor que `conversation-scenarios` já cobre "bloquear release com violação crítica" — **não cobre**, é importante deixar isso explícito |
| Teste proposto | Rodar um cenário que hoje "passa" e confirmar manualmente que nada impediria deploy mesmo se o resultado fosse uma falha crítica |
| Responsável | Cherif (Intelligence Core/baseline) + Claude (UI) + Fundadora (prioridade) |

### 22 — Arquitetura unificada, entrega e validação [W03, A01]

| Campo | Conteúdo |
|---|---|
| Classificação | **Novo** + **existente** |
| Evidência | Grep vazio para `event_bus\|outbox\|event_log\|domain_event` em todo o repo; `0065_beta_instrumentation.sql:43,69,259-306` (`idempotency_key` real + índice único + RPC idempotente `record_product_event` — mas escopo é analytics de produto, não domínio); `supabase/env.ts:17-19` (confirmado: `SUPABASE_SERVICE_ROLE_KEY` só lida em arquivos server-only, nunca em Client Component) |
| Lacuna | Nenhum event bus/outbox de domínio existe para propagar estado entre bookings/pagamentos/contratos/conversas — cada domínio escreve direto via Server Actions/RPCs isoladas |
| Risco | Construir do zero sem reaproveitar o padrão já testado de `record_product_event` arrisca reinventar pior; usar o padrão de analytics como está, sem redesenho, é igualmente arriscado |
| Teste proposto | PoC: usar o padrão de `record_product_event` para um evento de domínio real ("booking confirmado") entregue 2x (webhook duplicado simulado), confirmar zero duplicação de efeito colateral |
| Responsável | Cherif (arquitetura) + Claude (consumo frontend) |

**Constraint do plano confirmada respeitada:** `service_role` nunca exposto client-side — zero exposição encontrada nesta checagem, nem na anterior desta sessão.

---

## 3. Proposta de contrato de integração com Cherif (Slash AI)

**Requisito do plano (item 3):** autenticação, IDs, API, eventos, estados e erros, permissões, migração, armazenamento, versionamento e rollback — sem novo backend paralelo ou duplicação de dados.

### 3.1 O que já está desenhado e não deve ser reproposto

`DOOPLA_AI_ENGINEERING_SCOPE.md` já lista as interfaces conceituais necessárias (seção 2 daquele documento: `profile`, `visibility`, `client`, `project`, `role_requirement`, `candidate`, `conversation`, `negotiation`, `proposal_version`, `booking`, `availability`, `contract_version`, `signature_envelope`, `payment_installment`, `obligation`, `task`, `material_version`, `membership`, `permission`, `memory_item`, `authorization`, `notification`, `activity_event`, `subscription_entitlement`, `recommendation`, `evaluation_run`, `incident`, `usage_cost`). Cruzando cada uma com o que a seção 2 deste documento encontrou no código real **hoje**, e com o que já existe como design pendente de aprovação (ADRs 0004/0012/0015):

| Interface | Estado real hoje | Design já pendente de aprovação | Ação para Cherif |
|---|---|---|---|
| `profile` | Existente (`artist_profiles`, `profiles`) | — | Reusar, não recriar |
| `visibility` | Parcial (`discovery_enabled`, sem consumidor) | — | Ligar ao motor real de busca (seção 02) |
| `client` | **Ausente** (texto livre em 2 tabelas, 3 caminhos de entrada) | — | Desenhar do zero (maior risco de dedup do pacote) |
| `project` / `role_requirement` / `candidate` | Ausente | ADR 0015 propõe adiar `project` formal (nullable por ora); `candidate` ≈ `negotiations` em estado inicial | Revisar e aprovar ADR 0015 antes de desenhar algo concorrente |
| `conversation` | Existente, real (WhatsApp) | — | Reusar; consertar write-path de `related_booking_id` |
| `negotiation` / `proposal_version` | Ausente | **ADR 0015 já cobre em detalhe** (`negotiations`, `negotiation_proposals` versionadas, `negotiation_events` append-only) | Revisar ADR 0015, não redesenhar |
| `booking` | Existente, real (6 estados) | — | Reusar como alvo final de `negotiations.status='confirmed'`, nunca booking paralelo (ADR 0015 já assume isso) |
| `availability` | Parcial (agenda real, sem distinção hold/confirmado) | ADR 0015 resolve com `negotiations.status`, sem precisar de estado novo em `bookings` | Confirmar esta leitura antes de implementar |
| `contract_version` / `signature_envelope` | Parcial / **ausente total** (zero DocuSign) | — | Maior dependência externa do pacote — ver seção 5 |
| `payment_installment` / `obligation` / `task` | Ausente | — | Desenhar do zero, ligado ao Approval/Policy Gate existente |
| `material_version` | **Ausente total** | — | Desenhar do zero |
| `membership` / `permission` | Parcial (binário, sem granularidade) | — | Granularizar sem quebrar RLS existente (ver seção 2, ID 17) |
| `memory_item` | Simulado/isolado (nunca ligado ao runtime) | **ADR 0004 (contato) e ADR 0012 (supersessão) já cobrem partes** — ambos testados, nenhum em produção | Priorizar wiring do que já existe antes de desenhar algo novo |
| `authorization` | Parcial (`resolveRequiresProfessionalReviewBeforeSend` cobre só envio de mensagem) | ADR 0015 propõe `HIRER_DECISION_CATEGORIES` espelhando o vocabulário já existente | Generalizar o padrão, não criar um segundo sistema de aprovação |
| `notification` | Existente, real (`getCachedPendencyRows`) | — | Reusar |
| `activity_event` | Parcial (`record_product_event`, escopo analytics) | — | Avaliar extensão para domínio ou motor novo — decisão de arquitetura real, ver seção 2 ID 22 |
| `subscription_entitlement` | Existente, real; billing não integrado | — | Reusar; todo código novo atrás do mesmo `billing_enabled` guard (incidente já ocorrido) |
| `recommendation` | **Ausente total** (Network Intelligence) | — | Desenhar do zero, compartilhando motor com busca real (seção 02) — nunca 2 motores |
| `evaluation_run` | Parcial (`conversation-scenarios`, sem baseline/versionamento) | — | Estender, não é "Intelligence Core" ainda |
| `incident` | Parcial (kill switch só de billing) | — | Generalizar |
| `usage_cost` | Existente, real (`admin/ia-custo`) | — | Reusar |

### 3.2 Recomendação de prioridade para o onboarding de Cherif

A ação de maior alavancagem antes de qualquer linha de código nova do engenheiro de IA é **a aprovação formal do ADR 0015** (founder + ChatGPT/Head of AI) — ele já cobre, em desenho técnico pronto para revisão, a fatia mais arriscada e mais central de `DOOPLA_AI_ENGINEERING_SCOPE.md` (negociação bilateral, isolamento contratante↔artista, versionamento de proposta). Aprovar ou pedir ajustes nele agora evita que o onboarding de Cherif comece redesenhando algo que já tem uma proposta madura parada à espera de revisão. Em paralelo, os dois ADRs de memória (0004, 0012) já têm sequências de implementação pequenas e de baixo risco pendentes só de autorização (seção 2, ID 19) — também valem priorização antes de desenho novo.

**Minha recomendação de sequência para Cherif, nesta ordem de dependência:**
1. Revisar e, com ChatGPT, aprovar/ajustar ADR 0015 (negociação) e as pendências do ADR 0012 (memória de preferência).
2. `client` (CRM) — é a dependência bloqueante de Financeiro-com-contexto, Career Intelligence e do hub Carreira.
3. `payment_installment`/`obligation` (Financeiro) — depende de `client` existir para ter dono.
4. `signature_envelope` (DocuSign) — depende de decisão comercial/jurídica externa (seção 5), pode correr em paralelo às anteriores assim que o fornecedor estiver contratado.
5. `recommendation` (Network Intelligence) — só depois do motor de busca real (seção 02) existir, para não duplicar infraestrutura de matching.

---

## 4. Plano faseado de PRs pequenos

**Requisito do plano (item 4):** branch de trabalho, PRs pequenos, screenshots, antes/depois, IDs atendidos por PR, dependências pendentes, migração/rollback. Nenhuma ação externa real durante testes.

Referência: a tabela de fases oficial do próprio plano (Fase 0 Reconciliação → 1 Fundação → 2 Representação → 3 Operação → 4 App/descoberta → 5 Billing/launch → 6 Avançado). Este documento **é** a entrega da Fase 0. Abaixo, PRs concretos e pequenos para o início da Fase 1, sequenciados por dependência real encontrada na seção 2 — não uma tentativa de planejar as 6 fases em detalhe, o que seria presumir um sequenciamento que "deve ser reordenado por dependência comprovada" (palavras do próprio plano).

| # | PR proposto | IDs atendidos | Responsável | Depende de |
|---|---|---|---|---|
| 1 | Corrigir write-path de `related_booking_id` (popular de verdade quando uma conversa gera um booking confirmado) | 07 | Cherif | nada — pode começar já |
| 2 | Papel `contratante` + schema mínimo de conta (sem UI de produto ainda) | 04, 05 | Cherif + Claude | nada — pode começar já |
| 3 | CI mobile (Expo/EAS: lint/typecheck/test/build) | 09, critério T14 do anexo Cherif | Claude | nada — pode começar já |
| 4 | Aprovação formal de ADR 0015 (negociação) e sequência 4.1–4.3 do ADR 0012 (memória) | 05, 19 | Fundadora + ChatGPT + Cherif | nada — é revisão, não código |
| 5 | Entidade `clients` real + migração reconciliando os 3 caminhos de `client_name`/`client_contact` com fila de revisão | 11 | Cherif (schema/migração) + Claude (UI) | PR 2 (ter um papel contratante ajuda a modelar o lado "quem é o cliente de quem") |
| 6 | Hub "Carreira" com escopo reduzido — linkar só o que já existe hoje (Bookings, Contratos, Minha equipe) | 08 | Claude | nada — pode começar já, com escopo deliberadamente incompleto |
| 7 | Cadastro gratuito contextual do contratante sobre o `/encontrar` demo (favoritar/comparar/solicitar proposta preservando intenção pós-login) | 04 | Claude | PR 2 |

Cada PR, ao ser aberto, deve seguir o processo que o próprio plano exige (seção 0, "Checkpoint obrigatório antes de modificar o web"): screenshots antes/depois, mapa de rotas afetadas, IDs do plano atendidos, componente reutilizado, teste de regressão visual e funcional incluindo mascote/olhos, nenhuma promessa de ação externa real durante testes.

---

## 5. Pendências explícitas que dependem da fundadora

Combinação do Anexo C do próprio Master Plan com os achados novos desta verificação — cada uma com minha recomendação, nunca só a pergunta em aberto.

| # | Pendência | Minha recomendação |
|---|---|---|
| 1 | **Home real (`/`) diverge do mock V01** (landing de marketing com preços vs. tela minimalista) | Manter a Home de marketing em produção como está — não reconstruir uma rota que já converte; se V01 for desejado, nasce como experiência nova, não substituição, até haver dado de que a atual está com problema |
| 2 | **Duas implementações de "perfil de artista" coexistindo** (`/[slug]` real vs. overlay demo de `/encontrar`) | Aceitável durante a fase demo de `/encontrar`; precisa de prazo explícito para unificação antes da Fase 4 (App/descoberta) do plano, quando a busca real substituir o catálogo fictício |
| 3 | **Migração do CRM toca 3 caminhos de intake e é irreversível uma vez rodada em produção** | Rodar primeiro em ambiente de teste com clientes sintéticos ambíguos (seção 2, ID 11); só aprovar o backfill de produção depois de revisar a fila de casos abaixo do limiar de confiança manualmente |
| 4 | **Memória (`memory-policy.ts`) nunca ligada ao runtime; `revokeMemory` não apaga fisicamente** | Decidir antes de qualquer tela "Minha Doopla" prometer "exclusão": ou implementar exclusão física (ADR 0004 já estabeleceu esse padrão para contatos de terceiros) ou ajustar a copy da futura UI para nunca prometer mais do que o sistema cumpre |
| 5 | **Incidente de segurança já ocorrido em billing** (`confirm_booker_pro_upgrade` self-grant, corrigido) | Qualquer nova superfície de assinatura/entitlement nasce atrás do mesmo guard `billing_enabled` por padrão de projeto, não por lembrete caso a caso |
| 6 | **Booker permanentemente preso ao shell legado "bege"** | Decidir timing de paridade visual do booker — é uma decisão distinta de "preservar o shell do artista" (que é vinculante); o booker pode ganhar o shell novo sem violar a diretriz do plano, mas é trabalho de UI adicional não estimado ainda |
| 7 | **Dependência cruzada não resolvida entre seção 02 (busca real) e seção 16 (Network Intelligence)**, ambas querendo "o motor de matching" | Sequenciar: busca real de `/encontrar` primeiro (é a infraestrutura mais básica), Network Intelligence a reaproveita depois — nunca o inverso |
| 8 | **ADR 0015 (negociação) e ADR 0012 (memória) ainda não aprovados** | Tratar a aprovação deles como item de maior alavancagem da Fase 1 — ver seção 3.2 |
| 9 | Pendências originais do Anexo C do plano (preços/limites definitivos, modelos jurídicos de contrato, viabilidade oficial de grupos de WhatsApp/DocuSign multiusuário, recuperação do logo/fontes oficiais) | Seguem abertas, sem novidade desta verificação — nenhuma foi resolvida nem piorou |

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
```

Metodologia da seção 2: 5 agentes paralelos, cada um com acesso somente-leitura ao HEAD atual de `feature/previa-booking-contratante`, instruídos a (a) nunca alterar nenhum arquivo, nunca rodar migrations, nunca iniciar servidores; (b) citar arquivo:linha real para cada afirmação; (c) sinalizar explicitamente qualquer contradição com a prosa da auditoria de 30/11 em vez de só confirmá-la. Nenhum encontrou razão para usar o escape "não verificado diretamente" — todas as 22 linhas têm evidência de primeira mão. Spot-checks adicionais próprios (grep por "docusign" em todo o repo; grep por `client_name`/`client_contact` em todas as migrations) confirmaram e, no caso de `client_name`/`client_contact`, refinaram os achados dos agentes.
