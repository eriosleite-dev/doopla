# Especificação comercial omnicanal — planos Doopla

- **Branch isolada:** `commercial-catalog-spec`, a pedido explícito da fundadora.
- **Status (03/12/2026):** auditoria completa de código real entregue (seção 1, 5 frentes paralelas, 16 superfícies). Screenshots ainda **[PENDENTE]** — depende de duas decisões de classificação (seção 2) antes de fotografar algo que pode mudar.
- **Base de decisão:** `docs/master-plan/MODELO_COMERCIAL_2026-12.md` (planos/preços/catálogo, matriz §2, modelo financeiro §5) e `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md` §5 (matriz de escopo contratado vs. evoluções).
- **Autorização:** documental, auditoria, especificação e prototipagem apenas. Não autoriza migration de produção, integração de pagamento, ativação de cobrança, alteração de assinatura real, automação comercial, merge ou deploy.

## 1. Auditoria completa de superfícies reais (03/12/2026)

5 frentes paralelas de auditoria de código cobrindo as 16 superfícies do inventário. Vocabulário de estado (nunca confundir): **implementado** / **parcialmente implementado** / **prototipado** / **planejado** (decidido, nenhum artefato) / **inexistente** (nem desenhado ainda — mais grave que "planejado").

### 1.1 Site institucional, cadastro, descoberta pública

| Funcionalidade | Plano | Localização | Estado real | Entitlement necessário | Dependências técnicas | Alterações necessárias | Critérios de aceitação |
|---|---|---|---|---|---|---|---|
| Home + busca de talentos | Todos (público) | `src/app/page.tsx`, `src/app/_home/*` | Implementado | Nenhum | — | Nenhuma | Preço exibido bate com a fonte única |
| Descoberta pública (`/encontrar`) | Todos (público) | `src/app/encontrar/*` | Implementado, sem gate | Nenhum (correto) | — | Nenhuma | — |
| Perfil público (`[slug]`) | Todos (público) | `src/app/[slug]/page.tsx` | Implementado, sem gate | Nenhum | — | Nenhuma | — |
| Login/Auth | Todos | `src/app/login`, `src/app/auth/*` | Implementado | Nenhum | — | Nenhuma | — |
| Convite de papel (artista→booker) | Pro+ (booker só a partir do Pro) | `src/app/convite/[token]/page.tsx` | Implementado | `invite.invitee_role`, **sem checar plano do convidante** | — | Bloquear/avisar convite de booker se convidante for Básico | Convite de booker só aceito com Pro+ |
| Orçamento/oportunidade (fluxo contratante) | Contratante (sem plano) | `src/app/orcamento/[slug]/*` | Implementado | Nenhum (correto) | — | Nenhuma | — |
| **Escolha de plano no cadastro** | Básico/Pro (Elite ausente) | `src/app/cadastro/PlanPicker.tsx`, `src/lib/plans.ts`, `src/lib/market.ts` | **Parcialmente implementado — desatualizado**, ver achado #1 | `subscriptions.artist_plan` (`'doopla'\|'pro'`, sem `'elite'`) | Migration no enum; Stripe Price IDs `null` | Preço/catálogo pro novo modelo + card Elite | 3 planos exibidos idênticos a `MODELO_COMERCIAL_2026-12.md` §2 |
| Trial de 7 dias sem cartão | Básico/Pro | Trigger `handle_new_user` | **Implementado e ativo em produção hoje** | — | — | Decidir se Elite entra | — |
| Voucher Founder (preço travado) | Qualquer plano | `PlanPicker.tsx` | Implementado, **ausente de todo documento comercial** | Campo real | — | Reconciliar com os 3 preços novos | — |
| Código de Beta Fechado (acesso completo grátis) | Qualquer plano | `PlanPicker.tsx` | Implementado, **ausente de todo documento comercial** | Campo real | — | Definir migração pro plano pago quando beta encerrar | — |
| Qualificação de Agências (funil de lead) | Agências (B2B) | `AgencyQualificationModal.tsx`, `lib/agencies/*` | Parcialmente implementado (qualificação real; produto operacional não auditado neste recorte) | — | — | — | — |

### 1.2 Dashboard do artista (núcleo de representação)

**Achado #1, o mais urgente de toda a auditoria:** `src/lib/plans.ts` + `src/lib/market.ts` são a **única fonte real** de preço/catálogo hoje (consumida por `PlanPicker` do cadastro e por `ProUpgradeModal` do dashboard) — e estão desatualizadas: `PlanId = 'doopla' | 'pro'` (Elite nem existe como tipo); `MARKETS.BR.pricing = { doopla: 29.90, pro: 69.90 }` (preços **antigos**, não 49,90/149,90/299,90); `PLAN_CARDS.doopla.features` inclui "Contratos e acompanhamento de pagamentos", que o modelo novo reserva ao Pro+. **Isso significa que todo cadastro novo hoje vê preço errado** — é uma divergência já ativa, não uma projeção futura.

| Funcionalidade | Plano | Localização | Estado real | Entitlement necessário | Dependências técnicas | Alterações necessárias | Critérios de aceitação |
|---|---|---|---|---|---|---|---|
| Agenda | Todos | `dashboard/agenda/*` | Implementado | Nenhum (correto) | — | Nenhuma | — |
| Booking: negociação/contraproposta/reagendar/cancelar | Todos (essencial); ilimitado é Pro+ | `dashboard/bookings/[id]/*` | Implementado | **Confirmado real e correto** — trigger `assert_artist_booking_monthly_limit` (migration 0073) já lê `artist_plan='pro'` e libera ilimitado, 5/mês senão, com lock de concorrência | `subscriptions`, `hasDooplaPro()` | Ao criar `elite`, estender esta mesma function (hoje só checa `='pro'`) | Criar booking #6/mês: Básico bloqueia, Pro/Elite não |
| Proposta de booking (`propor`) | Todos | `dashboard/propor/*` | Implementado | Mesma trigger acima | — | — | — |
| Dinheiro (acompanhamento de pagamento) | Todos (essencial) | `dashboard/dinheiro/*` | Implementado (sem wallet/saque, por decisão de produto) | Nenhum hoje | — | "Inteligência financeira avançada" (Pro+) é 100% a construir | — |
| Contratos (geração, 3 cláusulas) | **Hoje aberto a todos; modelo novo reserva a Pro+** | `dashboard/contratos/*` | Parcialmente implementado (sem pagamento/cancelamento, pendente de validação jurídica) | **Nenhum hoje — divergência real a decidir com a fundadora**, ver achado #5 | — | Decidir: geração simples fica Básico, ou tudo migra pra Pro+ junto da assinatura digital | A definir após a decisão |
| Assinatura digital | Pro+ (novo) | — | **Inexistente** — zero DocuSign em todo `src/` | A desenhar (fornecedor não contratado) | DocuSign | Maior dependência externa do pacote | Ver `CONTRATO_INTEGRACAO_MIGUEL.md` §1 (`signature_envelope`) |
| Decisões (inbox acionável) | Todos | `dashboard/decisoes/*` | Implementado (web e app, mesma RPC) | Nenhum | — | Nenhuma | — |
| Conversas (thread por booking) | Todos | `dashboard/conversas/*` | Implementado (WhatsApp Cloud API real) | Nenhum | — | "E-mail de representação"/"caixa exclusiva" (Pro+) não existem ainda | — |
| WhatsApp — contato ativo (`whatsapp-outreach-card`) | **Modelo novo diz "prospecção ativa" é Pro+; hoje aberto a todos, sem gate** | `dashboard/whatsapp/*` | Implementado, sem gate | **Nenhum hoje — divergência real a decidir**, ver achado #5 | `startWhatsappOutreachAction` | Definir antes de gatear — risco de quebrar fluxo essencial se classificado errado | A definir após a decisão |
| Oportunidades (descobrir trabalhos, favoritar) | A esclarecer (não é Network Intelligence — isso é recomendação ao contratante) | `dashboard/oportunidades/*` | Implementado | Nenhum | — | Nenhuma até decisão de plano | — |
| Trabalhos / publicar trabalho | Todos (parte do perfil) | `dashboard/trabalhos/*`, `publicar-trabalho/*` | Implementado | Nenhum | — | — | — |
| Notificações | Todos | `dashboard/notificacoes/*` | Implementado | Nenhum | — | — | — |
| Perfil e trabalho | Todos | `dashboard/perfil/dados/page.tsx` | Implementado | Nenhum | — | — | — |
| Upgrade contextual (modal Pro) | Infraestrutura | `dashboard/pro-upgrade-modal.tsx` | Implementado (padrão canônico, única fonte `lib/plans.ts`) — CTA hoje só mostra "cobrança ainda não disponível" | Lê `hasDooplaPro()` | `lib/plans.ts`/`lib/market.ts` (ver achado #1) | Só trocar `handleUpgradeClick()` quando Stripe existir — não redesenhar o modal | — |

### 1.3 Comunidade, Minha equipe, booker, benefícios, agências

| Funcionalidade | Plano | Localização | Estado real | Entitlement necessário | Dependências técnicas | Alterações necessárias | Critérios de aceitação |
|---|---|---|---|---|---|---|---|
| Comunidade (tópicos, busca, salvos) | Todos, Básico incluído | `dashboard/comunidade/**`, `admin/comunidade` | **Implementado** (busca full-text real, ranking V1) | Nenhum (sempre liberado) | — | Confirmar que nenhum gate é adicionado por engano ao evoluir outras áreas | Segue acessível no Básico sem regressão |
| Minha equipe (artista conecta 1 booker) | Pro/Elite do artista | `/dashboard/bookers`, `dashboard/actions.ts` | **Implementado e já gated de verdade** (client+backend, `hasDooplaPro()`) — mas aponta pro plano antigo "R$69,90" | `hasDooplaPro()` já funciona | `lib/plans.ts` | Só migrar preço/nome exibido pro novo catálogo | Preço exibido bate com R$149,90; gate continua real |
| Cancelar convite enviado (Minha equipe) | Mesma superfície | `/dashboard/bookers` | Inexistente (gap já documentado no próprio código) | Mesmo de Minha equipe | — | Adicionar ação de cancelamento | Usuário cancela o que enviou, sem esperar expirar |
| **"Booker Pro"** (booker gerencia múltiplos artistas) | **Não mapeado em nenhum plano atual — ver achado #3** | `dashboard/booker-pro/**` | Implementado (UI + upgrade/cancelamento/downgrade completo), cobrança bloqueada deliberadamente desde incidente real (migration 0099) | `hasProAccess()` (`booker_plan='pro'`) | — | Decisão de produto da fundadora antes de qualquer arquitetura de entitlements definitiva | Depende da decisão |
| Benefícios (cupons, descontos, parcerias) | Pro/Elite | — | **Inexistente — nenhuma menção em código, nem desenho** | A desenhar do zero | A desenhar do zero | Desenhar do zero (UI + backend de resgate/parceiro) | A desenhar do zero |
| Pipeline de aplicação de agências (B2B) | Doopla para Agências | `admin/agencias/**`, `lib/agencies/*` | **Implementado** (funil completo, já é "o programa de parceria já definido") | Nenhum (qualificação de lead) | — | Nenhuma — produto operacional (roster, Talent Scouting) segue planejado | Pipeline já cumpre critério |
| Painel do booker (perfil, representados) | Booker é papel, não plano próprio dos 3 | `bookers/[id]/*` | Implementado | N/A | — | Ligado à decisão do Booker Pro | A confirmar |

### 1.4 Admin, backend, instrumentação de custo

| Funcionalidade | Plano | Localização | Estado real | Entitlement necessário | Dependências técnicas | Alterações necessárias | Critérios de aceitação |
|---|---|---|---|---|---|---|---|
| Painel de custo de IA | N/A (interno) | `admin/ia-custo/page.tsx`, `lib/admin/ai-pricing.ts` | Implementado, mas só estima IA de texto (2 de 23 componentes) | Admin | `ai_usage_events` | Estender pros outros 22 componentes | Painel distingue estimativa vs. fatura real (já faz isso) |
| Detalhe de assinatura por usuário | N/A (interno) | `admin/usuarios/[id]/page.tsx` | Implementado, só leitura | Admin | — | Nenhuma por ora (V1 intencionalmente read-only) | — |
| Autoridade de entitlement (artista) | Doopla/Pro | `artist_has_doopla_pro()` (migration 0074) | **Implementado e real**, único lugar que decide Pro/Básico | — | `subscriptions.artist_plan/status` | **Nenhum valor `'elite'` existe no schema hoje** | Extensão pro Elite passa por esta mesma function |
| Escrita de estado comercial | Doopla/Pro/Booker Pro | `0075_subscriptions_write_authority.sql` | Implementado — só RPC `SECURITY DEFINER` grava o que importa | — | Sem PSP | Pronto pra um webhook futuro via `service_role` | — |
| Billing kill switch | Booker Pro | `app_settings.billing_enabled` (migration 0099) | Implementado — upgrade Booker Pro real **desligado hoje** | — | — | Nenhuma — reversível por 1 UPDATE | — |
| Painel de cenários de conversa | N/A (interno) | `admin/conversation-scenarios/*` | Implementado (eval de qualidade de IA, não é custo/plano) | Admin | — | Fora de escopo comercial | — |

**Instrumentação real dos 23 componentes de custo** (ver `MODELO_COMERCIAL_2026-12.md` §5.1):

| Componente | Medido hoje? | Onde | O que falta |
|---|---|---|---|
| IA texto — entrada/saída | **Parcial** | `ai_usage_events` + `ai-pricing.ts` | É estimativa de tokens, nunca fatura real; preço real (gpt-5-mini, US$0,25/US$2,00 por milhão) é mais barato que a premissa do modelo financeiro — já corrigido em `MODELO_COMERCIAL_2026-12.md` §5.2 |
| Demais 21 componentes (WhatsApp, embeddings, e-mail, voz, pesquisa, materiais, DocuSign, infra, suporte, benefícios, integrações, equipe, reserva) | **Não** | — | Nenhuma tabela/coluna grava custo — esperado, já que a maioria das features que geram esses custos (voz, equipe, materiais, assinatura, benefícios) ainda não existe |

Padrão recomendado: `ai_usage_events` já tem o desenho certo (append-only, por feature/modelo/data) — generalizar numa tabela irmã `usage_cost_events` (componente, unidade, quantidade, custo estimado) em vez de 22 soluções pontuais, ver seção 6.

### 1.5 App nativo (iOS/Android) — paridade com a web

Estrutura real: `app/(tabs)/` (Home, Agenda, Bookings, Mais) + `app/conversas/` + `app/forum/` (nome de código de "comunidade"). **Nenhuma tela verifica plano hoje** — `hasDooplaPro()` só aparece 1 vez, como badge cosmético na Home, não como gate de nenhum recurso.

| Funcionalidade | Plano | Localização (mobile/...) | Estado real | Entitlement necessário | Alterações necessárias | Critérios de aceitação |
|---|---|---|---|---|---|---|
| Home / badge de plano | Todos (cosmético) | `app/(tabs)/index.tsx` | Implementado, só visual | — | Nenhuma até decidir gating real | Badge nunca é o único controle de acesso |
| Agenda | Todos | `app/(tabs)/agenda.tsx` | Implementado | Nenhum | Nenhuma | Paridade já existe |
| Bookings | Básico (5/mês)/Pro+ (ilimitado) | `app/(tabs)/bookings/*` | Implementado | **Ausente** — nenhum limite verificado aqui | Adicionar checagem antes de criar booking | Básico bloqueado no 6º/mês |
| Perfil (edição) | Todos | `mais/configuracoes.tsx` (bottom sheet) | Implementado | Nenhum | Nenhuma funcional (divergência de navegação vs. Web, não é bug) | Paridade de dado já existe |
| Perfil público full-bleed | Todos | Portado (Task #29/#30) | Implementado, em produção | Nenhum | Nenhuma | Já validado |
| Comunidade | Básico+ (acesso)/Pro+ (benefícios ≠) | `app/forum/*` | Implementado (475 linhas, real) | Nenhum | Nenhuma funcional | Já real |
| Configurações | Todos | `mais/configuracoes.tsx` | Implementado (926 linhas) | "Plano" só exibição, sem CTA de upgrade | Adicionar CTA quando billing existir | N/A agora |
| Conversas (WhatsApp) | Básico+ | `app/conversas/*` | Implementado | Nenhum | Nenhuma | Já real |
| Financeiro | Básico (essencial)/Pro+ (avançado) | `mais/financeiro.tsx` | Implementado (stats reais, PIX) | **Ausente** — nenhuma diferenciação por plano | Definir o que "avançado" significa em dado real | A definir |
| Contratos/assinatura digital | Pro+ (novo) | — | **Inexistente** | Toda a feature é nova | Construir quando DocuSign for contratado | Ver `CONTRATO_INTEGRACAO_MIGUEL.md` §1 |
| Minha equipe | Pro+ (novo) | `mais/equipe.tsx` | **Placeholder puro**, zero lógica | Nenhum | Construir do zero | A definir |
| Materiais profissionais | Pro+ (novo) | `mais/materiais.tsx` | **Placeholder puro** | Nenhum | Construir do zero | A definir |
| Analytics / inteligência financeira | Essencial/Avançada/Estratégica | `mais/analytics.tsx` | **Placeholder puro** | Nenhum | Construir com 3 níveis desde o início | A definir |
| Benefícios | Pro+ (não confundir com "Indique e ganhe", que já é real e é outra coisa) | — | **Inexistente** | Nenhuma parceria negociada | Construir quando houver parceiro | A definir |
| Painel do booker | — | **Inexistente no app** | Decisão de escopo já registrada (`PROGRESS.md`) — app atende só o artista hoje | — | Confirmar se a nova decisão sobre Booker Pro muda isso | A decidir |

**Paridade geral:** das 15 superfícies mapeadas, 8 têm equivalente real e funcional, 3 são placeholders roteados mas vazios (Minha equipe, Materiais, Analytics), 3 são inexistentes (Contratos, Benefícios, Painel do booker), 1 é legado resolvido (Decisões → redirect).

## 2. Lacunas e achados críticos (ordenados por urgência)

1. **`plans.ts`/`market.ts` desatualizados — hoje todo cadastro novo vê preço antigo (R$29,90/R$69,90), não o aprovado.** É a única fonte real de preço no código. **Minha recomendação:** priorizar esta correção antes de qualquer outra — é a divergência mais urgente porque já afeta usuários reais hoje, não é uma projeção futura. Posso preparar o diff nesta branch; publicá-lo em produção depende da sua autorização de merge/deploy.
2. **Elite não existe em nenhum lugar do código** — nem enum, nem tipo, nem UI, nem RPC. Básico/Pro têm autoridade de entitlement real; Elite é 100% planejado.
3. **"Booker Pro" é um 4º eixo comercial real e ativo (cobrança bloqueada desde um incidente), nunca reconciliado com os 3 planos desta sessão** — não é "Minha equipe" (equipe de 1 artista) nem "Agências" (B2B sob consulta). **Minha recomendação:** decidir se ele vira parte da oferta de Agências, um plano próprio do booker, ou é descontinuado — sem essa decisão, a arquitetura de entitlements da seção 6 fica incompleta.
4. **Termos de Uso em conflito direto com a arquitetura de autonomia já desenhada** — ver seção 3. **Minha recomendação:** revisão com seu advogado antes de qualquer capacidade operacional (Booking Ativo, agente-a-agente, prospecção autorizada) ir ao ar, não só antes do lançamento comercial.
5. **Dois recursos hoje abertos a todos sem gate algum colidem com o catálogo novo:** Contratos (modelo diz Pro+, código está aberto) e prospecção ativa via WhatsApp (modelo diz Pro+, código está aberto, sem distinguir de "responder quem já contatou"). **Minha recomendação:** decidir a classificação de cada um antes de implementar qualquer gate — gatear errado quebra um fluxo que usuários reais já usam.
6. **Founder Voucher e Beta Fechado existem em código ativo, ausentes de todo documento comercial desta sessão.** Precisam de uma linha própria no modelo comercial antes da transição.
7. Preço de IA assumido no modelo financeiro era ~4x mais caro que o configurado — **já corrigido** em `MODELO_COMERCIAL_2026-12.md` §5.2 (margem recalculada 71,9%/57,3%/57,0%).
8. **Mobile não tem nenhum gate de plano real** — só um badge cosmético. 3 telas placeholder já roteadas (Minha equipe, Materiais, Analytics), prontas pra receber lógica quando a arquitetura da seção 6 existir.
9. Menores: convite de booker não confere o plano de quem convida; cancelamento de convite de equipe ainda não existe; trigger de limite de booking (0073) **já lê o plano corretamente** — boa notícia, nenhuma ação necessária além de estendê-la pro Elite.

## 3. Alinhamento jurídico (Termos de Uso e Política de Privacidade)

Extração factual de `src/app/termos/page.tsx` e `src/app/privacidade` — não é parecer jurídico, é apontamento de texto pra revisão com seu advogado:

1. Os Termos atuais (cláusulas vii, 1.5, 3.2, 3.3) dizem, em termos fortes e repetidos, que a IA "não possui autonomia decisória, volitiva ou de representação" e "não está autorizada... a aprovar, recusar, negociar ou firmar contratos em nome do USUÁRIO" sem "aprovação prévia e específica" — nenhuma proposta é enviada ao contratante sem essa aprovação.
2. **Divergência a levar ao advogado:** a arquitetura já desenhada (ADR 0015, Booking Ativo, agente-a-agente, prospecção ativa autorizada no Pro+, toggles de autonomia por capacidade) prevê a IA negociando/confirmando com graus crescentes de autonomia quando um toggle é ligado. Não fica claro se um toggle geral (ligado uma vez, por categoria) satisfaz "aprovação prévia e específica", ou se cada instância precisa de aprovação individual. **Isto precisa ser resolvido com seu advogado antes de qualquer capacidade operacional ir ao ar** — não é uma decisão de engenharia.
3. Prospecção ativa (Pro+) não tem cláusula própria — a seção 8.6 cobre o USUÁRIO fazendo marketing direto sem consentimento, mas não cobre a IA, autorizada por toggle, iniciando a abordagem.
4. Erro/alucinação de IA já tem cláusula (3.6) cobrindo o caso geral, mas não menciona booking/pagamento confirmado por engano por uma IA mais autônoma.
5. LGPD e dados sensíveis (seção IX) estão bem desenvolvidos, nada em conflito direto encontrado.
6. Política de Privacidade tem uma seção curta sobre IA, só sobre processamento de dados — alinhada, sem detalhe adicional sobre autonomia/negociação.

**Minha recomendação:** tratar o item 2 como um bloqueador específico de Booking Ativo/agente-a-agente/prospecção autorizada — não do resto do catálogo, que não depende de autonomia operacional nova.

## 4. Matriz comercial por plano

Já existe como matriz auditável em `MODELO_COMERCIAL_2026-12.md` §2 (célula Sim/Não/capacidade diferenciada pra Doopla/Pro/Elite). Falta: coluna própria pra Agências (hoje só prosa) e mapear cada linha pra uma chave real de entitlement (seção 6 abaixo) — ainda sem correspondência 1:1 documentada.

## 5. Matriz Miguel — escopo contratado vs. evoluções

Já desenvolvida em `CONTRATO_INTEGRACAO_MIGUEL.md` §5 (Network Intelligence, DNA Criativo, Career Intelligence, Booking Ativo, inteligência do contratante, negociação agente-a-agente — cada um com dependência/critério/responsabilidade próprios, nunca pagar de novo pelo que já estava contratado). Não duplicado aqui.

## 6. Arquitetura proposta de entitlements e limites

Baseada em padrões reais já comprovados em produção, não inventada do zero:

- **Tier único de verdade:** generalizar `hasDooplaPro()`/`hasProAccess()` (hoje checks binários espalhados) numa única `getArtistPlanTier()` retornando `'doopla' | 'pro' | 'elite'`, consumida por todo gate novo — nunca recalcular plano inline em um lugar diferente. "Minha equipe" já prova que esse padrão funciona (único gate real e correto encontrado na auditoria).
- **Migration:** adicionar `'elite'` ao enum `artist_plan`; estender `assert_artist_booking_monthly_limit` (hoje só checa `='pro'`) e qualquer outro check binário pra reconhecer Elite.
- **Pré-requisito, não presumir:** decidir a classificação de Contratos e WhatsApp-outreach (achado #5) antes de desenhar os gates — a arquitetura espera por essa decisão, não o contrário.
- **Custo:** generalizar `ai_usage_events` → `usage_cost_events` (componente, unidade, quantidade, custo estimado), mesma disciplina append-only, pros outros 21 componentes conforme as features forem existindo.
- **Mobile:** mesma `getArtistPlanTier()` server-side consumida pelas 3 telas placeholder (Minha equipe, Materiais, Analytics) quando forem construídas — nunca uma segunda lógica de plano no cliente.
- **Booker Pro:** fica de fora desta arquitetura até a decisão do achado #3 — não presumir que ele vira um 4º valor de `artist_plan` (ele é plano do booker, não do artista, são tabelas diferentes).

## 7. Estratégia de transição comercial

- Trial de 7 dias sem cartão está ativo — decidir se Elite compartilha o mesmo trial.
- Founder Voucher e Beta Fechado (achado #6) precisam de uma regra explícita de como migram pro catálogo novo.
- Booker Pro já tem cobrança bloqueada desde 06/10 — nenhuma ação de transição urgente aí, só a decisão de produto do achado #3.
- Assinantes em preços antigos (se algum existir em produção pelos preços R$29,90/R$69,90 do Master Plan original): nenhuma mudança retroativa sem acordo — já reafirmado em `MODELO_COMERCIAL_2026-12.md` §6.
- Correção de `plans.ts`/`market.ts` (achado #1) não é "transição" — é uma correção de um valor já errado hoje, independente de billing/Stripe.

## 8. Dependências de implementação

Alinhamento Miguel/ChatGPT sobre a arquitetura de entitlements (seção 6) · decisão da fundadora sobre achados #3 (Booker Pro) e #5 (Contratos/prospecção) antes de qualquer gate novo · revisão jurídica do achado #4 antes de qualquer capacidade operacional · medição real de custo (`usage_cost_events`) antes de fixar limites quantitativos · decisão de provedor de pagamento/billing (Stripe não integrado, Anexo C do Master Plan original).

## 9. Critérios de aceitação e testes

Upgrade/downgrade real sem perda de dado · falha de pagamento não derruba operação em andamento · mesma assinatura reconhecida em web/app/admin · preço/regra nunca hardcoded em mais de um lugar (achado #1 é exatamente essa regra sendo violada hoje) · criar booking #6/mês bloqueia no Básico e nunca no Pro/Elite (já real, só estender pro Elite) · convite de booker só aceito com Pro+ do convidante · nenhum gate novo (Contratos, WhatsApp-outreach, voz, materiais, benefícios) ativa antes da decisão de classificação correspondente · nenhuma funcionalidade planejada anunciada como disponível.

## 10. Ordem recomendada de implementação

1. **Decisão da fundadora:** Contratos e WhatsApp-outreach — Básico ou Pro+ (acha­do #5). Sem isso, nenhum gate novo pode ser desenhado com segurança.
2. **Decisão da fundadora:** Booker Pro — fundir em Agências, virar plano próprio do booker, ou descontinuar (achado #3).
3. **Corrigir `plans.ts`/`market.ts`** pro catálogo novo + tipo Elite (achado #1) — preparado nesta branch, merge/deploy aguardam autorização separada.
4. **Migration:** `elite` no enum `artist_plan` + estender os checks binários existentes.
5. **Generalizar `getArtistPlanTier()`** e reaplicar no único gate real hoje (Minha equipe) antes de criar gates novos.
6. **`usage_cost_events`** genérico + instrumentar os componentes de maior custo primeiro (IA, DocuSign quando contratado, WhatsApp).
7. **Revisão jurídica** do achado #4 — em paralelo, bloqueia só Booking Ativo/agente-a-agente/prospecção autorizada, não o resto do catálogo.
8. **Screenshots e revisão final** — só depois das decisões 1-2, pra não fotografar algo que ainda vai mudar de classificação.

Nenhum destes 8 passos foi iniciado como implementação — é a ordem recomendada pra quando a fundadora autorizar. Esta especificação é documental e de auditoria, conforme a autorização vigente.
