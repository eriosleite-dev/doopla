# Briefing técnico para o CTO — estado real da Doopla (03/12/2026)

- **Propósito:** consolidação única, pedida pela fundadora, cobrindo arquitetura, infraestrutura, inteligência artificial, integrações, estado real do produto, riscos, dependências e roadmap aprovado — pra uso do CTO. Sintetiza o que já está espalhado em `ROADMAP_MESTRE.md`, `CONTRATO_INTEGRACAO_MIGUEL.md`, `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md`, `CHECKPOINT_0_RECONCILIACAO.md` e as ADRs — não substitui nenhum deles, cada um continua sendo a fonte de detalhe pra seu próprio assunto.
- **Autorização:** documental. Nenhuma decisão nova de arquitetura é tomada aqui — só registrada, se já tomada em outro lugar.

## 1. Legenda de estado (aplicada a todo este documento)

| Estado | Significa |
|---|---|
| **Produção** | Rodando de verdade, confirmado com tráfego real (ex.: perfil full-bleed, busca pública, WhatsApp Cloud API) |
| **Implementado** | Código real existe e funciona, mas não necessariamente validado com uso real em produção (ex.: limite de 5 bookings/mês) |
| **Interface apenas** | Tela/componente existe e renderiza, sem entitlement ou lógica real por trás (ex.: as 3 telas placeholder do app — Minha equipe, Materiais, Analytics) |
| **Especificação** | Documento/decisão existe, nenhum artefato de código (ex.: Elite, arquitetura de entitlements unificada) |

## 2. Arquitetura geral

- **Stack:** Next.js (web + rotas de API/Server Actions), Supabase (Postgres + Auth + RLS), WhatsApp Cloud API (produção, real), app nativo em Expo Router (`mobile/`).
- **Padrão central, replicado em todo gate real que existe hoje:** autoridade de entitlement/limite **sempre** em function SQL `SECURITY DEFINER` + trigger — nunca só checagem client-side. Exemplos reais: `artist_has_doopla_pro()` (migration 0074), `assert_artist_booking_monthly_limit` (migration 0073, trigger `BEFORE INSERT`), `enforce_booker_artist_limit` (migration 0032), `app_settings.billing_enabled` como kill switch (migration 0099). Esse padrão é o que a arquitetura de entitlements unificada (§6 de `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md`) generaliza — não inventa um modelo novo.
- **Camadas conceituais:** identidade única por pessoa (múltiplos papéis — artista/booker/contratante) → representação (vínculos artista↔booker↔agência) → operação (conversa → negociação → booking → pagamento) → comercial (`subscriptions`/entitlements) → Admin/custo (`usage_cost`).
- **Princípio permanente:** nenhum banco de dados paralelo, nenhuma duplicação de registro canônico, nenhuma implementação concorrente de uma regra já desenhada (reafirmado em `CONTRATO_INTEGRACAO_MIGUEL.md` §4).

## 3. Infraestrutura

| Peça | Estado | Observação |
|---|---|---|
| Supabase (banco, auth, RLS) | **Produção** | Único ambiente hoje — sem staging isolado (ver §8, risco) |
| Vercel (deploy web) | **Produção** | `doopla.pro` confirmado produção; `homepage` do repo GitHub ainda aponta URL morta — pendência de configuração, fora do alcance desta sessão |
| WhatsApp Cloud API | **Produção** | Canal real de atendimento/conversa |
| Stripe/PSP | **Não integrado** | Decisão explícita da fundadora: não iniciar agora |
| DocuSign | **Não integrado** | Zero ocorrência em todo o repositório (confirmado por grep) — maior dependência externa do pacote Miguel |
| Resend (e-mail) | **Não contratado** | Modelo financeiro usa como cenário de referência, não fornecedor real |
| App nativo (iOS/Android) | **Produção parcial** | Perfil full-bleed e busca já publicados; resto variável (ver tabela §6) |

## 4. Inteligência artificial

- **Modelo em produção:** gpt-5-mini (`src/lib/admin/ai-pricing.ts`), único modelo real hoje — `gpt-5.6-terra` existe só na tabela de preços pro golden-suite de avaliação, nunca em produção.
- **Custo:** medido parcialmente (`ai_usage_events`, só IA de texto, estimativa de tokens — nunca fatura real). Ver §7 (riscos) e a memória de cálculo completa em `MODELO_COMERCIAL_2026-12.md` §5.2.1.
- **DNA Criativo** (`docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md`): **especificação** — proposta documental revisada em várias rodadas, sem implementação própria neste repositório ainda. Taxonomia de 7 dimensões (natureza/domínio/origem-evidência/confiança/estado/escopo-validade/permissão-visibilidade), condicionada à revisão do modelo completo pelo ChatGPT e Miguel.
- **Network Intelligence** (`recommendation`): **especificação**, pilar próprio (não confundir com DNA Criativo — ver ADR 0017 §9). Depende do motor de busca real de `/encontrar` (produção) + DNA Criativo como sinal de entrada. Nunca um motor de matching paralelo.
- **Motor de negociação agêntica** (ADR 0015): **especificação completa, não aprovada**. Bloqueia toda capacidade operacional (consultar disponibilidade, negociar, confirmar booking) — é a peça mais central e mais arriscada de toda a arquitetura de IA pendente.
- **`memory-policy.ts`** (`src/lib/intelligence/learning/`): **implementado, chamado em tráfego real**, mas lê `app_settings.professional_memory_confirmation_enabled` (migration 0125, valor `'false'`, nunca alterado) e retorna sem escrever — ligado e executando, no-op antes de qualquer escrita real. Nenhuma migration de `professional_memories` existe.
- **Autonomia:** distinção consultivo/operacional (ADR 0014 §6) já é princípio aplicado; 8 capacidades de autonomia **prototipadas** (`ONBOARDING_MASTER_UPGRADE_2026-12.md` §G/§H), nenhuma capacidade operacional ativa. Toggle de autonomia **não substitui** aprovação exigida pelos Termos de Uso até definição jurídica (ver `ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md`, documento próprio).

## 5. Integrações — estado real

| Integração | Estado |
|---|---|
| WhatsApp Cloud API | **Produção** |
| Supabase | **Produção** |
| Stripe/qualquer PSP | **Inexistente**, não iniciar agora (decisão da fundadora) |
| DocuSign | **Inexistente**, zero código |
| Resend | **Inexistente** como fornecedor contratado (só referência de cenário no modelo financeiro) |
| Busca/pesquisa externa | **Inexistente** |

## 6. Estado real do produto por área

Tabela completa (16 superfícies, por funcionalidade — plano/localização/estado/entitlement/dependências/critérios de aceite) já existe em `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §1 — não duplicada aqui. Resumo executivo dessa auditoria:

- **Único gate de plano real e correto encontrado em toda a auditoria:** "Minha equipe" (`hasDooplaPro()`, client + backend) e o limite de 5 bookings/mês (`assert_artist_booking_monthly_limit`, backend).
- **Elite: 0% implementado** — nem enum, nem tipo, nem UI, nem RPC.
- **21 de 23 componentes de custo: não medidos.** Os 2 medidos (IA texto) são estimativa, nunca fatura.
- **App nativo:** 8 de 15 superfícies mapeadas com equivalente real; 3 são placeholders roteados mas vazios (Minha equipe, Materiais, Analytics); 3 são inexistentes (Contratos, Benefícios, Painel do booker — este último por decisão de escopo deliberada, não lacuna acidental). Nenhuma tela verifica plano de verdade — `hasDooplaPro()` usado só como badge cosmético.
- **Divergências reais encontradas e já corrigidas nesta rodada** (branch `commercial-catalog-spec`, não mergeada): preço desatualizado em `market.ts` e em `home.html` (dois catálogos hardcoded independentes — ver achado #7 da especificação omnicanal); "Contratos" removido do catálogo público do Básico em ambos.
- **Divergências reais encontradas, ainda sem correção** (aguardando decisão/escopo): "Materiais profissionais centralizados" anunciado em `home.html`/Pro sem nenhum código de `material_version` por trás (ver especificação completa do que essa funcionalidade significaria, seção 9 abaixo); "Booker Pro" nunca tinha sido reconciliado com os 3 planos (resolvido conceitualmente nesta rodada — 3 experiências distintas, ver `MODELO_COMERCIAL_2026-12.md`).

## 7. Riscos

| Risco | Severidade | Mitigação já em curso |
|---|---|---|
| Termos de Uso em conflito com autonomia operacional planejada (toggle não cobre "aprovação prévia e específica") | **Alto** — bloqueia Booking Ativo, agente-a-agente, prospecção autorizada | Documento jurídico próprio já preparado pra advogada (`ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md`) |
| Sem ambiente de staging — todo teste de fluxo autenticado hoje cairia em produção real | **Alto** — já bloqueou screenshots de superfícies autenticadas nesta sessão | Proposta de staging isolado nesta seção (§8) |
| 21/23 componentes de custo não medidos; margem Pro/Elite não bate a meta de 65% mesmo com preço de IA corrigido | **Médio-alto** — decisão de preço já aprovada e pública, sem visibilidade real de custo | `usage_cost_events` genérico proposto (`ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §6) |
| "Booker Pro" rodou ~2 meses sem reconciliação com o modelo de 3 planos; 1 usuária real em Beta Fechado sem data de expiração declarada | **Médio** — já resolvido conceitualmente, nenhuma correção retroativa aplicada ainda | Proposta de transição em `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §14, aguardando aprovação |
| Preço/catálogo duplicado em `plans.ts` e `home.html`, sem fonte única — achado só nesta rodada, ao verificar visualmente | **Médio** — risco de nova divergência silenciosa cada vez que um dos dois for editado sem o outro | Corrigido nos dois, arquitetura de fonte única proposta (`ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md`) |
| Incidente histórico de grant indevido (`confirm_booker_pro_upgrade`, 06/10) | **Baixo hoje** — já corrigido com kill switch no backend | Nenhuma ação adicional — padrão (`app_settings` boolean, checado server-side) deveria ser o modelo pra qualquer novo gate |

## 8. Proposta de ambiente de staging isolado (pedido da fundadora)

**Problema concreto que motivou o pedido:** nesta sessão, eu só consegui screenshotar superfícies **públicas** (home, cadastro etapa 1) porque o único ambiente disponível é produção real — qualquer navegação autenticada (dashboard, booker-pro, comunidade, Admin) exigiria criar uma conta de verdade no banco de produção, o que não está autorizado.

**Proposta:**
1. **Projeto Supabase separado** ("doopla-staging" ou equivalente), com as mesmas migrations aplicadas (replay do histórico completo de `supabase/migrations/`) — nunca um clone de dados de produção, só schema.
2. **Dados semente (seed) sintéticos:** alguns perfis de teste por papel (artista Básico/Pro, booker Básico/Pro, contratante, agência em qualificação) com senhas conhecidas, documentados num arquivo próprio (`supabase/seed-staging.sql` ou equivalente) — nunca dados reais de usuário.
3. **Deploy próprio** (Vercel preview ou ambiente dedicado) apontando pras variáveis de ambiente do projeto Supabase de staging — nunca as mesmas chaves de produção.
4. **Quem usa:** qualquer teste de fluxo autenticado (screenshots, QA manual, scripts de Playwright como os desta sessão), sem nenhum risco de tocar dado real.
5. **O que não muda:** staging nunca recebe tráfego real de usuário, nunca é anunciado publicamente, nunca compartilha banco com produção.

**O que preciso de você (fundadora) pra avançar:** autorização pra criar o projeto Supabase de staging (ação em conta externa, fora do que esta sessão pode fazer sozinha sem suas credenciais/aprovação) — ou, se preferir, as credenciais de um projeto já criado por você, e eu aplico as migrations e preparo o seed a partir daí. Nenhuma ação de infraestrutura tomada até essa decisão.

## 9. Dependências cruzadas (consolidado)

- Revisão do ChatGPT (Head of AI) do modelo de 7 dimensões (DNA Criativo) — bloqueia Network Intelligence sair de especificação.
- Aprovação do ADR 0015 — bloqueia toda capacidade operacional de negociação/booking automatizado.
- Definição jurídica sobre autonomia — bloqueia Booking Ativo, agente-a-agente, prospecção autorizada (não bloqueia o resto do catálogo).
- `client` (CRM) desenhado — bloqueia Financeiro-com-contexto, Career Intelligence, hirer intelligence.
- DocuSign contratado — bloqueia qualquer código real de assinatura digital.
- Ambiente de staging (§8) — bloqueia validação visual/funcional de qualquer superfície autenticada sem tocar produção.
- Contagem real de uso (`usage_cost_events`) — bloqueia qualquer limite quantitativo definitivo por plano.

## 10. Roadmap aprovado

Fases 0-6 completas em `ROADMAP_MESTRE.md` ("Fases do projeto") — não duplicadas aqui. Estado resumido: **Fase 0 (Reconciliação) substancialmente concluída; Fase 1 (Fundação) iniciada só em design/protótipo; Fase 2 (Representação) planejada, depende do motor de negociação; Fase 4 (App/descoberta) parcial, perfil e busca já em produção; Fase 5 (Billing/launch) planejada, modelo comercial definitivo já fixado, limites quantitativos pendentes.**
