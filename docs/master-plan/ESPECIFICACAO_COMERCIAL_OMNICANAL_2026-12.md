# Especificação comercial omnicanal — planos Doopla

- **Branch isolada:** `commercial-catalog-spec`, a pedido explícito da fundadora.
- **Status (03/12/2026, 2ª rodada):** auditoria completa de código real entregue (seção 1). Decisões da fundadora incorporadas: Elite entra na arquitetura (§12, não ativado); Básico fica enxuto, Contratos/assinatura/prospecção ativa são Pro+/Elite definitivo, gates no backend (§6); Booker Pro renomeado "Doopla for Bookers", 3 experiências preservadas, monetização em avaliação (§11); situações de autonomia da IA documentadas separadamente pro advogado (§13); proposta de transição de Voucher Founder/Beta Fechado aguardando aprovação (§14). Screenshots e arquitetura de entitlements liberados para avançar (§8 da mensagem da fundadora).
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
2. ~~Elite não existe em nenhum lugar do código~~ — **decidido (03/12): entra na arquitetura completa, não ativado.** Ver §12.
3. ~~"Booker Pro" é um 4º eixo comercial nunca reconciliado~~ — **decidido (03/12): preservar 3 experiências distintas** (booker convidado pelo artista/Pro+, Doopla for Bookers/booker independente, Agências Enterprise), nenhuma fundida ou descontinuada. Monetização do booker independente em avaliação. Apresentação completa em §11.
4. **Termos de Uso em conflito direto com a arquitetura de autonomia já desenhada.** **Decidido (03/12):** toggle de autonomia não é considerado suficiente até definição jurídica; 7 situações documentadas separadamente em §13, prontas pra envio ao advogado.
5. ~~Contratos e prospecção ativa abertos a todos, sem gate~~ — **decisão definitiva (03/12): ambos são Pro+/Elite**, Básico fica enxuto. Gates precisam existir no backend, não só na interface — ver desenho em §6.
6. ~~Founder Voucher e Beta Fechado ausentes de documento comercial~~ — **endereçado (03/12):** mecânica completa + proposta de transição em §14, aguardando aprovação antes de qualquer mudança real.
7. **Achado novo, descoberto só ao verificar visualmente com Playwright (03/12):** `src/app/_home/home.html` tem catálogo de features **hardcoded e independente** de `PLAN_CARDS` (`plans.ts`) — só o preço é unificado via `market.ts`, não a lista de recursos. Tinha a mesma "Contratos" errada sob Básico que o achado #5 já havia corrigido em `plans.ts` — **corrigido também aqui** (commit `2ce8a81`). Fica demonstrando que "uma única fonte de verdade" (pedido repetido da fundadora) ainda não é verdade pra features, só pra preço — tratar como pendência própria antes de publicar.
8. **Achado novo, mesma verificação:** o card Pro em `home.html` anuncia "Materiais profissionais centralizados" — nenhum código de `material_version` existe (confirmado múltiplas vezes nesta auditoria). Não corrigi sozinho — é uma superclaim que pode ser intencional (texto aspiracional) ou um esquecimento; fica pra decisão da fundadora, não presumida aqui.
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
- **Migration:** adicionar `'elite'` ao enum `artist_plan`; estender `assert_artist_booking_monthly_limit` (hoje só checa `='pro'`) e qualquer outro check binário pra reconhecer Elite (§12).
- **Gates novos, decisão definitiva incorporada (03/12):** Contratos (criação/edição), assinatura digital e prospecção ativa via WhatsApp (`startWhatsappOutreachAction`) passam a checar `getArtistPlanTier() !== 'doopla'` **no backend** (trigger/RPC `SECURITY DEFINER`, mesmo padrão de `assert_artist_booking_monthly_limit` — nunca só no componente React). Benefícios/cupons (quando existirem) seguem a mesma regra. Comunidade nunca ganha gate. **Preservar em qualquer transição de plano:** consulta a contratos/histórico/obrigações de bookings já assumidos continua disponível mesmo se o plano cair pra Básico depois — o gate bloqueia só **criar** Contrato/assinatura/prospecção nova, nunca **ver** o que já existe.
- **Custo:** generalizar `ai_usage_events` → `usage_cost_events` (componente, unidade, quantidade, custo estimado), mesma disciplina append-only, pros outros 21 componentes conforme as features forem existindo.
- **Mobile:** mesma `getArtistPlanTier()` server-side consumida pelas 3 telas placeholder (Minha equipe, Materiais, Analytics) quando forem construídas — nunca uma segunda lógica de plano no cliente.
- **Doopla for Bookers / booker convidado / Agências:** três dimensões comerciais separadas, nunca fundidas num só enum — `artist_plan` (Doopla/Pro/Elite, do artista), `booker_plan` (Básico/Pro independente, do booker, ver §11), e o futuro produto Enterprise de Agências (sem schema próprio ainda). Um booker convidado por um artista nunca consulta `booker_plan` — só a autorização do artista que o convidou.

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

## 10. Ordem recomendada de implementação (atualizada pós-decisões de 03/12)

1. ~~Decidir Contratos/WhatsApp-outreach~~ e ~~decidir Booker Pro~~ — **resolvidos** (§6, §11). Preço corrigido em `market.ts` **preparado**, aguardando catálogo/permissões coerentes em todas as superfícies antes de qualquer merge/deploy (pedido explícito da fundadora).
2. **Migration (desenho, não aplicada):** `elite` no enum `artist_plan` + estender os checks binários existentes (§12).
3. **Generalizar `getArtistPlanTier()`** e reaplicar no único gate real hoje (Minha equipe) antes de criar gates novos.
4. **Construir os gates novos no backend** pra Contratos/assinatura digital/prospecção ativa (§6) — preservando acesso a contratos/histórico/obrigações já existentes em qualquer downgrade.
5. **`usage_cost_events`** genérico + instrumentar os componentes de maior custo primeiro (IA, DocuSign quando contratado, WhatsApp).
6. **Revisão jurídica** das 7 situações de autonomia (§13) — em paralelo, bloqueia só Booking Ativo/agente-a-agente/prospecção autorizada, não o resto do catálogo.
7. **Levantar contagem real** de vouchers Founder/códigos Beta Fechado (§14) antes de aprovar a proposta de transição.
8. **Screenshots** — liberados para avançar agora (seção seguinte).

Passos 2-7 são desenho/preparação, não implementação ativa — aguardam autorização separada pra migration/merge/deploy, conforme a fundadora reafirmou.

## 11. Doopla for Bookers — apresentação completa (decisão da fundadora, 03/12/2026, 2ª rodada)

Reaproveitando a auditoria já feita (seção 1.3) — sem repeti-la. Nome técnico no código ainda é "Booker Pro"; a fundadora decidiu renomear/posicionar como **Doopla for Bookers**, linha de produto própria pro booker independente (pessoa física, muitas vezes sem CNPJ, carteira própria), distinta do booker convidado por um artista (dentro da assinatura Pro/Elite dele) e de Doopla para Agências (Enterprise B2B).

**Como funciona hoje:**
- Plano real na própria linha de assinatura do booker (`subscriptions.booker_plan`, `'basic'|'pro'`, migration 0032) — **independente de qualquer assinatura de artista**, nunca derivado dela.
- **Único diferenciador real hoje:** 1 artista ativo por vez no Básico (R$0) vs. ilimitado no Pro (R$49/mês) — regra aplicada no backend (`enforce_booker_artist_limit`, trigger em `representations`), não só na interface.
- Todo o resto (Trabalhos, Agenda, Oportunidades, Dinheiro, Meus Artistas) é **idêntico** nos dois planos hoje.
- **O modal de upgrade já é honesto:** separa "✓ Disponível agora" (só o limite de artistas) de "Em breve no Pro" (IA ampliada pra negociações/mensagens/propostas, WhatsApp profissional, e-mail @doopla, CRM avançado, automações, analytics/performance, financeiro avançado com comissões) — nenhum desses 7 itens tem código por trás ainda.
- **Sem processador de pagamento real** — a confirmação hoje mostra "a contratação online ainda não está disponível", nunca completa um upgrade de verdade.
- **Incidente real (06/10/2026):** antes da correção, a mesma etapa chamava a RPC de upgrade de verdade e concedia `booker_plan='pro'` grátis, com a interface afirmando "cobrança mensal recorrente". Corrigido com kill switch no **backend** (`app_settings.billing_enabled='false'`, migration 0099) — bloqueia a RPC na fonte (ela é chamável direto pela API do Supabase, um bloqueio só no cliente não bastaria).
- **Downgrade** (quando o ciclo simulado de 30 dias expira): escolhe automaticamente 1 artista pra continuar operacional (prioridade: booking em andamento → booking mais recente → vínculo mais recente); os demais mantêm vínculo/histórico intactos, só bloqueiam pra operações novas. O booker troca essa escolha uma vez, na primeira entrada após o downgrade.

**Relação com a assinatura dos artistas — nenhuma hoje, por desenho:** um booker convidado por um artista Pro/Elite opera sob a autorização do **artista** (`hasDooplaPro()` do artista), nunca sob `booker_plan` do booker — dois gates completamente independentes, o que já evita a duplicidade que a fundadora quer prevenir. A mesma pessoa pode ser booker convidado grátis de um artista Pro **e**, separadamente, ter sua própria conta Doopla for Bookers pra outros artistas — nunca a mesma coisa cobrada duas vezes, porque são duas linhas de assinatura diferentes.

**Monetização — modelos a avaliar (nenhum escolhido, por pedido explícito da fundadora):**

| Modelo | Como funciona | Alinhamento com o uso | Complexidade pra construir |
|---|---|---|---|
| Assinatura fixa (atual) | R$49/mês flat, artistas ilimitados | Baixo — booker com 2 artistas paga igual a um com 50 | Já existe (só falta billing real) |
| Por faixa de carteira | Preço sobe em faixas (1-5 / 6-15 / 16+ artistas) | Médio — acompanha volume, em saltos | Média — exige recontagem periódica |
| Comissão sobre bookings | % do cachê negociado via a plataforma | Alto — Doopla ganha quando o booker ganha | Alta — depende de `payment_installment`/`obligation`, hoje ausentes (`CONTRATO_INTEGRACAO_MIGUEL.md` §1) |
| Híbrido (fixo baixo + comissão acima de um limiar) | Mistura previsibilidade com alinhamento de uso | Alto | Alta — soma as duas complexidades acima |

**Minha recomendação:** não decidir isso isoladamente — esperar o mesmo momento em que `payment_installment`/`obligation` forem desenhados (dependência já registrada em `CONTRATO_INTEGRACAO_MIGUEL.md` §3, passo 4), porque um modelo de comissão exige exatamente essa peça. Até lá, a assinatura fixa atual pode continuar sem nenhuma mudança de código — não bloqueia o resto desta especificação.

## 12. Elite — inclusão na arquitetura (especificação, não ativação)

Elite entra na arquitetura comercial completa — nunca "outro modelo de IA", só capacidade operacional superior, mais recursos e maior profundidade de gestão (reafirmado pela fundadora). Nenhuma assinatura real é ativada por esta seção.

- **Schema:** adicionar `'elite'` ao enum de `artist_plan` (hoje `check (artist_plan in ('doopla','pro'))`, migration 0074) — só o desenho, nenhuma migration aplicada.
- **Função de entitlement:** generalizar `artist_has_doopla_pro()`/`hasDooplaPro()` numa função de **tier** (`getArtistPlanTier()` → `'doopla'|'pro'|'elite'`), nunca um booleano só "é Pro". Todo check binário existente (ex. `assert_artist_booking_monthly_limit`, migration 0073) passa a reconhecer Elite como "no mínimo o que Pro libera, mais o que for exclusivo de Elite".
- **Catálogo:** já existe em `MODELO_COMERCIAL_2026-12.md` §2 — esta seção só implementa o que já está decidido, não redecide conteúdo.
- **Interfaces:** `PlanId` (`src/lib/market.ts`) ganha `'elite'`; `MARKETS.BR.pricing.elite = 299.9`; `PLAN_CARDS` (`src/lib/plans.ts`) ganha o card Elite só com itens que tiverem gate/implementação real no momento em que isso for escrito — mesma disciplina que já rejeita promessa vazia no comentário do próprio arquivo.
- **Admin:** `admin/usuarios/[id]` e `admin/ia-custo` precisam reconhecer o 3º valor em qualquer filtro/agregação por plano — hoje presumem implicitamente 2.
- **App nativo:** mesma função de tier consumida pelas 3 telas placeholder (Minha equipe, Materiais, Analytics) quando forem construídas — nenhuma lógica de plano duplicada no cliente.
- **Dependência:** nenhuma migration real antes de autorização separada — a fundadora reafirmou "não ativar assinatura real neste momento".

## 13. Situações de autonomia da IA — documentação jurídica (para envio ao advogado)

Decisão da fundadora (03/12): até haver definição jurídica, **um toggle de autonomia não é considerado suficiente** pra substituir as aprovações exigidas pelos Termos de Uso atuais (cláusulas vii, 1.5, 3.2, 3.3 — seção 3). Documentado separadamente, situação por situação. Nenhuma capacidade operacional abaixo é ativada antes da definição jurídica — o desenho conceitual continua.

| Situação | O que a IA faz (hoje ou no desenho já aprovado) | Autonomia envolvida | O que os Termos atuais exigem | Toggle sozinho resolve? |
|---|---|---|---|---|
| Atendimento informativo | Responde perguntas sobre o profissional/disponibilidade, sem compromisso | Nenhuma (consultivo) | Já coberto pela distinção consultivo/operacional (ADR 0014 §6) | N/A — não é autonomia operacional |
| Elaboração de propostas | Monta o conteúdo de uma proposta a partir do contexto | Baixa — ainda não compromete ninguém | Não especificado diretamente | A confirmar com o advogado |
| Envio de propostas | Envia a proposta elaborada ao contratante | Média — ação externa visível | Cláusula 3.3: só é enviada com aprovação prévia do usuário | **Não**, por determinação da fundadora, até definição jurídica |
| Negociação dentro de parâmetros pré-definidos | Responde contrapropostas dentro de limites já configurados (ex. cachê mínimo) | Média-alta — decide em tempo real, dentro de limites | Cláusulas vii/1.5/3.2: sem autorização pra negociar sem aprovação prévia e específica | **Não** — "dentro de parâmetros" não equivale a "aprovação prévia e específica" sem definição jurídica |
| Confirmação de bookings | Confirma um booking em nome do profissional | Alta — gera obrigação real | Mesma exigência de aprovação prévia e específica | **Não** |
| Prospecção ativa | Inicia contato com potencial contratante sem ele ter procurado primeiro | Alta — representação pró-ativa | Nenhuma cláusula própria hoje (seção 8.6 cobre o usuário prospectando, não a IA autorizada por toggle) | **Não** — precisa de cláusula nova, não só de toggle |
| Negociação agente-a-agente | Dois agentes negociam entre si, sem humano síncrono | Máxima — nenhum humano no laço em tempo real | Nenhuma previsão nos Termos atuais | **Não**, maior margem de dúvida — provavelmente exige mudança contratual |

**Minha recomendação:** levar esta tabela ao advogado pedindo 2 respostas específicas: (1) o que tecnicamente conta como "aprovação prévia e específica" — confirmação por instância, ou autorização antecipada por categoria sob certas condições; (2) se prospecção ativa e negociação agente-a-agente exigem reescrita dos Termos ou só interpretação do texto atual. Sem essas 2 respostas, nenhuma das linhas de "envio de propostas" em diante deveria sair do desenho conceitual.

## 14. Transição: Voucher Founder e Beta Fechado (proposta, aguardando aprovação)

Mecânica real levantada da auditoria de código — nenhuma alteração ainda, só o levantamento e a proposta pedidos pela fundadora.

**Voucher Founder — como funciona hoje:** tabela `founder_vouchers` (código único, `locked_price_cents` padrão R$19,90 — da primeira estrutura de preço do produto), concedido manualmente pela fundadora artista por artista, direto no banco, nunca anunciado publicamente. Resgatado uma vez no cadastro, trava `price_rule='founder_locked'` **na própria linha de assinatura**. **Proteção já embutida no desenho:** a cobrança recorrente sempre lê o preço gravado na assinatura, nunca recalcula de um preço público global — mudar o preço público (como já fizemos) nunca afeta retroativamente quem já tem voucher resgatado.

**Beta Fechado — como funciona hoje:** código validado via RPC própria (`redeem_beta_code`), concede `status='active'` + plano Pro + flag `is_beta_free`, nunca toca billing real. Acesso completo e permanente durante o beta (não é trial de 7 dias, não tem cobrança).

**Números reais (consulta read-only autorizada pela fundadora, 03/12/2026 — só `SELECT`/`count`, nenhuma escrita):**
- **Voucher Founder: 0 vouchers emitidos, 0 resgatados.** O mecanismo existe, funciona, nunca foi usado — impacto financeiro real hoje é **zero**.
- **Beta Fechado: 1 código ativo** (`DOOPLABETA`, sem limite de uso, sem expiração), **1 resgate**, **1 assinatura real com `is_beta_free=true`** (cruzamento bate exato) — ativa desde 07/10/2026, hoje há quase 2 meses, sem nenhuma data de expiração declarada em código ou documento.

**Proposta de transição:**

| Item | Benefício já concedido | Elegibilidade | Prazo de validade | Migração futura | Controle administrativo | Impacto financeiro (número real) |
|---|---|---|---|---|---|---|
| Voucher Founder | R$19,90/mês travado, recorrente, enquanto a assinatura ficar ativa | Concedido manualmente, 1 por pessoa, sem emissão pública nova | Sem prazo hoje — "enquanto a assinatura ficar ativa" | Proposta: manter o preço travado indefinidamente (é o compromisso já feito, embora ainda não exercido por ninguém); se no futuro alguém resgatar e depois pedir upgrade pra Pro/Elite, decide-se então se um desconto equivalente se preserva | Hoje nenhum — proposta: painel Admin read-only listando vouchers emitidos/resgatados/valor travado | **R$ 0 — nenhum voucher foi emitido nem resgatado até hoje** |
| Beta Fechado | Acesso completo Pro, grátis, permanente durante o beta | Código de convite válido, reaproveitável, 1 resgate por pessoa | **Indefinido** — ativo há quase 2 meses, sem data de fim declarada | Proposta: definir data/critério de fim de beta **agora**, já que há 1 pessoa real nessa condição há quase 2 meses; comunicar com antecedência, nunca cobrança sem aviso | Hoje nenhum — mesma proposta de painel read-only | **1 assinatura Pro grátis/mês** (R$149,90 de receita não capturada no cenário de preço atual, ou R$69,90 no histórico — glossário de referência, não cobrança retroativa) |

**Minha recomendação:** Voucher Founder não tem nenhuma urgência (zero uso real) — pode ficar exatamente como está. Beta Fechado já tem impacto real e crescente (1 pessoa há ~2 meses, sem fim declarado) — recomendo definir agora uma data ou critério de encerramento do beta (ex. "primeiros N usuários" ou "até dd/mm"), mesmo que a transição real (cobrar ou não depois) só seja decidida quando Stripe existir.

**Decisão da fundadora (07/12):** acesso da pessoa que já resgatou o Beta é **preservado, sem nenhuma alteração retroativa** — nenhuma mudança de código necessária, nada foi tocado. Como o Founder nunca foi emitido nem resgatado, a estratégia desse mecanismo **pode ser redesenhada livremente, sem impacto em ninguém** — nenhum redesenho proposto ainda, fica disponível quando for prioridade.

## 15. Materiais profissionais centralizados — o que essa funcionalidade significa (especificação, não implementação)

Pedido da fundadora: explicar exatamente o que "Materiais profissionais centralizados" (hoje anunciado em `home.html`/Pro, seção 1.2, achado #8 — sem nenhum código por trás) contemplaria. Nenhum código é escrito nesta seção.

**O que é, em termos de produto:** um lugar único onde o profissional mantém os materiais que usa pra ser contratado — e que a Doopla usa pra responder por ele. Mapeia diretamente pra interface `material_version`, uma das 28 interfaces conceituais originais do escopo de IA (`DOOPLA_AI_ENGINEERING_SCOPE.md` §2), **ausente total** hoje (confirmado por grep — nenhuma tabela, bucket ou rota, ver `CONTRATO_INTEGRACAO_MIGUEL.md` §1).

**Tipos de material contemplados** (já citados em documentos anteriores, nunca reunidos num só lugar):
- Bio / apresentação curta (já existe como campo de texto simples no perfil — isso NÃO muda, "materiais" é sobre os outros formatos)
- Press kit
- Portfólio (fotos/áudio/vídeo de trabalhos anteriores)
- Apresentação/deck comercial
- Rider técnico (equipamento, condições de palco/evento)

**Duas capacidades distintas, que não devem ser confundidas:**
1. **Armazenamento centralizado** — upload/organização/versionamento desses arquivos num só lugar, acessível no perfil, no WhatsApp (a Doopla anexa quando um contratante pede), e nas propostas. Isso sozinho já seria um recurso real, sem precisar de nenhuma IA nova — é majoritariamente um problema de `material_version` (schema) + storage (bucket) + UI.
2. **Criação/atualização assistida** — a IA ajuda a escrever/montar/atualizar esses materiais (ex.: gerar um rascunho de press kit a partir do que já está no perfil) — isso é a parte que depende de inteligência nova, não só armazenamento.

**"Centralizados" especificamente significa:** um artista com booker/equipe (Pro+) e os colaboradores dele veem e usam a mesma versão, sem cada pessoa guardar sua própria cópia desatualizada — resolve o problema real já documentado de duplicidade de informação entre colaboradores.

**Dependências técnicas:** `material_version` (schema novo, desenho do zero) · bucket de armazenamento (Supabase Storage, já usado pra outras coisas no produto, reaproveitável) · "conferência inteligente de documentos" (já prevista no App Plan original, App Plan §14) pode revisar automaticamente se um material está desatualizado (ex. rider menciona um equipamento que o profissional não usa mais).

**Por que é Pro+ e não Básico:** a criação assistida e a centralização entre colaboradores só fazem sentido pra quem tem mais de uma pessoa ou mais de um material pra gerenciar — Básico mantém só a bio simples (já existe, não muda).

**Critério de aceitação, quando desenhado de verdade:** upload/versionamento funcionando sem perda de arquivo anterior · material correto anexado automaticamente quando pedido via WhatsApp · colaboradores (Minha equipe) veem a mesma versão · nunca anunciado como "assistido por IA" até a parte 2 (criação assistida) ter código real — a parte 1 (armazenamento) pode ser anunciada assim que existir, mesmo antes da parte 2.

**Minha recomendação:** separar isso em duas entregas — armazenamento centralizado primeiro (mais simples, sem depender de nenhuma decisão de IA nova), criação assistida depois (compartilha infraestrutura com DNA Criativo/conferência inteligente de contratos, já em discussão). Corrigir a copy de `home.html` pra não prometer as duas de uma vez só enquanto nenhuma existir — fica registrado como pendência do achado #8, não resolvido aqui.

### 15.1 Como infraestrutura de carreira (2ª rodada, 07/12) — materiais por categoria criativa

A fundadora pediu pra tratar isto como **infraestrutura de carreira**, não um recurso isolado, e cobrir categorias além de música. Os mesmos dois eixos da seção acima (armazenamento × criação assistida) se aplicam a todas — o que muda é **qual material importa pra cada categoria**:

| Categoria | Materiais centrais | Observação |
|---|---|---|
| DJs/produtores musicais | Press kit, portfólio de áudio (sets/mixes), rider técnico (equipamento de cabine) | Foco de entrada da Doopla — já tem mais contexto real hoje (categoria/estilo já no perfil) |
| Bandas/músicos ao vivo | Portfólio de vídeo (apresentações), rider técnico (palco/som/luz), press kit | Rider aqui é mais extenso que o de DJ — vale schema flexível, não um formulário fixo |
| Fotógrafos | Portfólio de fotos (coleções temáticas), biografia/abordagem, tabela de pacotes | Portfólio é o material dominante — pouco rider, pouca apresentação comercial separada |
| Maquiadores/estilistas | Portfólio de fotos antes/depois, lista de produtos/marcas usadas | Rider quase não se aplica; "o que uso" substitui |
| Palestrantes/mestres de cerimônia | Reel de vídeo, one-pager de temas/trajetória, apresentação comercial | Apresentação comercial pesa mais aqui que portfólio solto |

Conclusão de arquitetura: **o schema (`material_version`) precisa de um campo de tipo aberto (enum extensível), nunca 5 campos fixos pensados só pra música** — cada categoria usa um subconjunto diferente dos mesmos tipos genéricos (documento, imagem, áudio, vídeo, texto estruturado), nunca um tipo de material exclusivo de uma categoria só. Isso é consistente com o que já vale pro resto do produto (`category`/`style_tags` genéricos, nunca hardcoded — ver `BRIEFING_CTO_2026-12.md` §11).

### 15.2 Como a IA usaria esses materiais durante atendimento e negociação (respeitando permissão do artista)

**Pedido da fundadora:** entender como a Doopla usaria os materiais na conversa com o contratante, sempre respeitando o que o artista autoriza.

- **Durante atendimento informativo** (nenhuma autonomia operacional envolvida, ver `ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md` situação 1): a Doopla pode **mencionar que materiais existem** ("tenho o press kit e o portfólio dele, quer que eu envie?") sem enviar nada sozinha.
- **Envio do material em si**: seria uma ação equivalente a "envio de propostas" (situação 3 do documento jurídico) — por ora, **sempre com aprovação do artista antes de cada envio**, até a definição jurídica sobre autonomia sair. Não é diferente, em risco, de enviar uma proposta — tratar com a mesma régua.
- **Modelo de permissão por material** (proposta, não implementado): cada material ganha um nível —
  - **Compartilhar livremente** (ex.: portfólio público, press kit) — a Doopla pode anexar sem perguntar de novo a cada conversa, uma vez que o artista autorizou esse material como "livre".
  - **Perguntar antes de cada envio** (ex.: rider técnico com informação de equipamento que o artista prefere controlar por evento) — default mais seguro.
  - **Nunca compartilhar automaticamente** (ex.: versão de trabalho/rascunho ainda não aprovada) — só o próprio artista envia, a Doopla nunca.
- **Conferência antes de usar**: antes de anexar/citar um material, a Doopla deveria confirmar que não está desatualizado (ex. rider menciona equipamento que não existe mais) — mesma "conferência inteligente de documentos" já prevista no App Plan original, aplicada aqui.

**Minha recomendação:** desenhar o modelo de permissão por material (3 níveis acima) junto com a arquitetura de entitlements da seção 6 — é a mesma disciplina de autorização, não uma estrutura nova. Ainda não implementado.

### 15.3 Protótipo rodada 2 — aprovado conceitualmente (fundadora, 08/12)

O [protótipo de Materiais profissionais](https://claude.ai/artifact/HrdtFMdg6bQi9APAX842KA) (rodada 2, dentro do dashboard real) foi aprovado conceitualmente pela fundadora, sujeito à validação visual final dela — histórico completo das 2 rodadas em `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G ("Protótipo 3 — Materiais profissionais"). Ao aprovar, ela acrescentou 6 requisitos de implementação definitiva (não resolvidos no protótipo, que não tem backend real — registrados na íntegra em §G do documento acima, resumidos aqui por serem especificação, não só histórico de rodada):

1. **Múltiplos materiais do mesmo tipo**, adaptados a diferentes públicos/oportunidades (ex.: press kit pra festival × press kit pra evento corporativo) — o schema `material_version` (§15 acima) precisa suportar N por tipo, cada um com público-alvo declarado, não 1:1 tipo→arquivo.
2. **Seleção inteligente de materiais conforme o contexto da negociação** — qual dos N usar depende do contexto (tipo de cliente/evento), não escolha manual a cada envio.
3. **Sugestões de atualização** quando novas informações de carreira tornariam um material existente desatualizado (olhinhos — proposta, nunca edição silenciosa).
4. **Interpretação de materiais existentes pra enriquecer o conhecimento individual**, mediante confirmação do profissional — upload de material pronto pode alimentar memória/perfil, mas só como proposta a confirmar.
5. **Validação de informações obrigatórias antes de aprovar/exportar** — no fluxo de criação assistida, campos essenciais não podem ficar em branco na exportação final (o protótipo demonstra o rascunho com placeholders, mas não bloqueia).
6. **Histórico de versões e controle de compartilhamento por material** persistidos de fato (não só simulados) — incluindo qual permissão valia em cada envio histórico, pra auditoria.

## 16. Catálogo único — arquitetura de sincronização (pedido da fundadora: preços, funcionalidades, benefícios, limites e permissões numa só fonte)

**Diagnóstico, confirmado nesta rodada:** hoje existem **duas fontes de catálogo independentes**, não uma — `src/lib/plans.ts` (`PLAN_CARDS`, consumido por `PlanPicker.tsx` e `ProUpgradeModal.tsx`) e `src/app/_home/home.html` (texto estático, só o preço vem de `market.ts`, as features são hardcoded à parte). Achado #7 já documentou isso; ambos tinham a mesma informação errada (Contratos sob Básico) até esta rodada — prova de que duas fontes divergem silenciosamente.

**Arquitetura proposta (especificação — implementação de fundo ainda não feita, além da correção pontual já aplicada):**

1. **Uma função, um módulo:** `PLAN_CARDS` (`plans.ts`) vira a única fonte de dados de catálogo (preço via `market.ts`, já unificado; features/benefícios/limites centralizados ali). Elite entra como 3º item do array quando a especificação da seção 12 for implementada.
2. **`home.html` para de ter texto próprio:** os `<li>` de feature do bloco `.plan-features` passam a ser **gerados a partir de `PLAN_CARDS`** no momento em que `page.tsx` monta `HOME_HTML` (mesmo mecanismo que já substitui `__PRICE_DOOPLA__`/`__PRICE_PRO__` — generalizar pra um placeholder por `PLAN_CARDS[i].features`/`moreFeatures`, com um replace por `<ul>` inteira em vez de só o preço).
3. **Limites quantitativos** (5 bookings/mês, 1 artista no booker Básico etc.) hoje vivem só nas funções SQL que os aplicam (`assert_artist_booking_monthly_limit`, `enforce_booker_artist_limit`) — não há hoje nenhum lugar no código que LÊ esse número pra exibir ("até 5 bookings") fora de texto hardcoded também. Proposta: uma constante compartilhada (`PLAN_LIMITS`, ao lado de `PLAN_CARDS`) que tanto o texto de marketing quanto a function SQL referenciam (a function SQL não pode importar TS diretamente — a disciplina aqui é garantir que o número só muda em um lugar documentado, com os dois lados testados contra ele).
4. **Benefícios e permissões:** ainda não têm nenhum código (achado §2/§14) — quando existirem, entram no mesmo `PLAN_CARDS`, nunca como uma 3ª fonte separada.
5. **Admin e app nativo:** leem do mesmo `PLAN_CARDS`/`PLAN_LIMITS` (hoje o app nativo tem sua própria cópia de `src/lib/subscription.ts`, espelhada manualmente do Web — oportunidade de um pacote compartilhado, não urgente agora).

**O que já foi feito nesta sessão (não é esta arquitetura inteira, só a correção pontual mais urgente):** preço e o item "Contratos" corrigidos nas duas fontes manualmente, branch isolada, não mergeado. A unificação estrutural (itens 1-5 acima) é trabalho novo, ainda não iniciado — é "implementação estrutural" no sentido que a fundadora reservou pra autorização própria, não uma correção de texto.

**Achado ao tentar implementar o item 2 agora (03/12):** o conteúdo das duas fontes **não é idêntico**, só o preço e o bug do "Contratos" eram — `home.html` tem uma lista "ver mais" bem mais rica (9 itens no Básico: WhatsApp, link de orçamento, dados de recebimento, suporte etc.) do que `PLAN_CARDS.moreFeatures` (4 itens). Unificar mecanicamente agora **cortaria conteúdo real da home** sem necessidade — isso deixou de ser um refactor técnico simples e virou uma decisão de conteúdo (qual lista é a "oficial"). **Não fiz essa fusão** — fica como está, as duas fontes continuam existindo, só sem a divergência factual que já foi corrigida (preço e Contratos).

**Minha recomendação:** antes do item 2, alguém (eu ou você) precisa decidir qual conjunto de bullets é o definitivo — provavelmente a lista mais rica de `home.html`, com `PLAN_CARDS` crescendo até igualá-la — só depois disso a geração automática faz sentido sem perder conteúdo. Recomendo tratar isso como parte do mesmo trabalho que vai gatear Contratos/prospecção de verdade (§6), já que ambos mexem na mesma superfície.

### 16.1 As duas listas completas, lado a lado, por plano (pedido da fundadora, 07/12)

Vocabulário desta tabela: **implementado** (código real funcionando) · **parcial** (existe algo, incompleto) · **inexistente** (zero código — nunca deveria estar à venda).

#### Doopla (Básico)

| Item | Em `home.html`? | Em `plans.ts`? | Estado real | Minha recomendação |
|---|---|---|---|---|
| Até 5 bookings/mês | Sim ("Até 5 bookings por mês") | Sim ("Até 5 novos bookings por mês") | **Implementado** (trigger real, migration 0073) | Manter nos dois — já idêntico em substância |
| Atendimento/negociação com clientes | Sim | Sim ("atende, negocia e acompanha") | **Implementado** | Manter |
| Acompanhamento de pagamentos | Sim (corrigido nesta sessão) | Sim (corrigido nesta sessão) | **Parcial** (tela Dinheiro real, sem wallet/saque) | Manter, já corrigido nos dois |
| Agenda e organização dos bookings | Sim | **Não aparece como item próprio** | **Implementado** (Agenda real) | **Adicionar a `plans.ts`** — é real, por que esconder |
| Comunidade Doopla | Só no "ver mais" (item 8 de 9) | Já é item principal (1 de 4) | **Implementado** | **Promover pra item principal em `home.html` também** — é uma das 5 coisas que a fundadora definiu como o Básico essencial, não deveria estar enterrada |
| Atendimento pelo WhatsApp | Sim ("ver mais") | Sim ("ver mais", "canal principal") | **Implementado** | Manter em um dos dois, item duplicado em espírito |
| Orçamentos e condições de trabalho | Sim ("ver mais") | **Não** | **Implementado** (propor/actions) | Manter em `home.html`; opcional adicionar a `plans.ts` |
| Follow-ups com clientes | Sim | Sim ("Follow-up de cada negociação") | **Implementado** | Manter |
| Aprovação antes de decisões importantes | Sim | Sim ("respeitando suas regras e aprovações") | **Implementado** (padrão Approval Gate já existe) | Manter — é um bom diferencial honesto, mostra que a IA não age sozinha |
| Histórico de conversas e bookings | Sim | **Não** | **Implementado** | Manter em `home.html` |
| Link individual para receber pedidos de orçamento | Sim | Sim ("Perfil, link e canais de booking") | **Implementado** (slug/orçamento) | Manter |
| Dados de recebimento centralizados | Sim | **Não** | **Parcial** — é basicamente a mesma coisa que "Acompanhamento de pagamentos" acima, duplicado dentro do próprio `home.html` | **Remover a duplicidade** — escolher um dos dois textos, não os dois |
| Suporte Doopla | Sim | **Não** | **Implementado** (suporte é "Padrão" em todos os planos, não é overclaim) | Manter |

#### Doopla Pro

| Item | Em `home.html`? | Em `plans.ts`? | Estado real | Minha recomendação |
|---|---|---|---|---|
| Bookings ilimitados | Sim | Sim | **Implementado** (mesma trigger, `v_is_pro` libera) | Manter |
| Minha equipe / gestão compartilhada | Sim ("Gestão compartilhada com sua equipe", "Colaboração com bookers...") | Sim ("Minha equipe") | **Implementado e gated de verdade** — único gate real e correto de toda a auditoria | Manter — é o melhor item do catálogo inteiro, o mais honesto |
| E-mail de representação profissional | Sim (item principal + "ver mais") | **Não** | **Inexistente** — zero código de caixa/e-mail de representação | **Continua no catálogo planejado do Pro/Elite** (correção da fundadora, 08/12) — só não deveria ser **anunciado em `home.html` como já disponível** até existir. Mover pra uma seção "em breve"/"catálogo planejado", nunca remover da estratégia |
| Materiais profissionais centralizados | Sim (item principal + "ver mais") | **Não** | **Inexistente** — zero `material_version` (ver §15, revisado 2ª rodada) | **Continua no catálogo planejado do Pro/Elite** — mesma correção do item acima. `home.html` deveria marcar como "em breve", não remover a menção |
| "Tudo o que vem no Básico" | Sim | Sim | Herança lógica, não uma feature | Manter, redação livre |

**Resumo, usando o vocabulário de 3 conceitos (`MODELO_COMERCIAL_2026-12.md` §1):** nenhum item sai do **catálogo planejado** — "Agenda" e "Comunidade" (Básico, catálogo vigente) deveriam **subir** pra lista principal ou entrar em `plans.ts`, porque são reais e bons; "E-mail de representação" e "Materiais profissionais centralizados" **continuam no catálogo planejado do Pro/Elite**, só precisam sair da **comunicação pública** (`home.html` anunciando como já disponível) até terem código real — nunca da estratégia. Tudo o mais é questão de organização/duplicidade, não de honestidade.

## 17. Estratégia comercial — protótipo rodada 2, correções da fundadora (08/12)

O [protótipo de Estratégia Comercial](https://claude.ai/artifact/VSg28zxc9h1X4f3u6cZBYw) (rodada 2) corrigiu a rodada 1 depois de 8 pontos de feedback — histórico completo em `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G ("Protótipo 4"). Dois achados relevantes pra este documento, registrados aqui por serem de catálogo/arquitetura comercial, não só histórico de rodada:

**Inteligência comercial essencial já está correta no catálogo do Básico (confirmado, não precisou de correção).** A fundadora pediu explicitamente para "não criar uma inteligência inferior para o Básico" — verificado contra `MODELO_COMERCIAL_2026-12.md` §2: o Básico já lista "negociação de cachês e condições" e "inteligência comercial e financeira essencial" na íntegra; Pro adiciona "inteligência comercial e financeira **avançada**"; Elite adiciona "em nível **estratégico**" com análise de mercados/territórios. A progressão já é profundidade/capacidade operacional, nunca uma versão "capada" no Básico — nenhuma mudança de catálogo foi necessária.

**Correção de arquitetura — nunca um motor comercial paralelo.** A fundadora foi explícita: a inteligência de negociação (múltiplos fatores — cachê de referência, histórico comercial, posicionamento, perfil/relacionamento do cliente, tipo/relevância da oportunidade, data/disponibilidade, despesas, condições de pagamento, objetivos de carreira, potencial de relacionamento futuro — nunca só "aceitar acima do mínimo confidencial") e o aprendizado progressivo (a partir de conversas privadas, negociações anteriores, bookings concluídos, propostas aceitas/recusadas, correções do profissional, histórico de relacionamento com clientes) **usam a arquitetura e taxonomia já existentes, nunca um sistema novo e paralelo**:
- **Negociação de valores** → ADR 0015 (motor de negociação), não um motor próprio de "estratégia comercial".
- **Conhecimento aprendido** → ADR 0017, taxonomia real já desenhada: `nature` (`declared_fact`/`declared_preference`/`behavioral_observation`/`model_inference`), `kind` (`commercial_preference`/`commercial_restriction`, ADR 0004), `scope`+`valid_from`/`review_by` (dimensão 6 — é exatamente aqui que mora a distinção "exceção pontual × regra permanente" que a fundadora pediu: uma `behavioral_observation` isolada nunca sobrescreve um `commercial_restriction` de `scope` permanente).
- **Contatos/clientes** → entidade de CRM própria (`CONTRATO_INTEGRACAO_MIGUEL.md` linha 29), nunca memória.
- **Autorização de negociar/fechar sozinha** → política determinística de autonomia (Nível 2 do charter, "Autonomia da representante"), nunca memória — conhecer uma condição comercial não é o mesmo que estar autorizada a agir sobre ela.
- **Contextos de trabalho são exemplos, não categorias fixas** — o protótipo usa festivais/casamentos/moda/internacional/curadoria (exemplo do DJ da fundadora) só como ilustração; o modelo real precisa de N contextos extensíveis por profissional, combináveis, inclusive com condições conflitantes entre si.

Nenhuma implementação definitiva ou ativação operacional autorizada — autonomia demonstrada no protótipo continua conceitual até o alinhamento jurídico (`ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md`).
