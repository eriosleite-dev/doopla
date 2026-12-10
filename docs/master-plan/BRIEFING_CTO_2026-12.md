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
- **Network Intelligence** (`recommendation`): **especificação**, pilar próprio (não confundir com DNA Criativo — ver ADR 0017 §9). Depende do motor de busca real de `/encontrar` (produção) + DNA Criativo como sinal de entrada. Nunca um motor de matching paralelo. **Correção da fundadora (08/12): busca e recomendação podem evoluir independentemente das capacidades operacionais de negociação** — Network Intelligence **não** está bloqueado pela aprovação da ADR 0015 (ao contrário do motor de negociação, booking ativo, confirmação automática etc.); sua única dependência real é `/encontrar` + DNA Criativo, ambos endereçáveis em paralelo.
- **Motor de negociação agêntica** (ADR 0015): **especificação completa, não aprovada**. Bloqueia toda capacidade operacional (consultar disponibilidade, negociar, confirmar booking) — é a peça mais central e mais arriscada de toda a arquitetura de IA pendente.
- **`memory-policy.ts`** (`src/lib/intelligence/learning/`): **implementado, chamado em tráfego real**, mas lê `app_settings.professional_memory_confirmation_enabled` (migration 0125, valor `'false'`, nunca alterado) e retorna sem escrever — ligado e executando, no-op antes de qualquer escrita real. Nenhuma migration de `professional_memories` existe.
- **Autonomia:** distinção consultivo/operacional (ADR 0014 §6) já é princípio aplicado; 8 capacidades de autonomia **prototipadas** (`ONBOARDING_MASTER_UPGRADE_2026-12.md` §G/§H), nenhuma capacidade operacional ativa. Toggle de autonomia **não substitui** aprovação exigida pelos Termos de Uso até definição jurídica (ver `ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md`, documento próprio).

### 4.1 A reconstrução conduzida por Miguel (pedido da fundadora: detalhar)

O que a fundadora chama de "a reconstrução conduzida pelo Miguel" é, tecnicamente, a ADR 0015 — o desenho completo do motor de negociação agêntica, que substitui o fluxo de booking de hoje (ad hoc, sem estados formais de negociação) por uma máquina de estados própria:
- **`negotiations`**: estado da negociação em si (enum fechado de estados), isolando o contexto do contratante do contexto do artista — nenhum dos dois vê o raciocínio interno do agente do outro lado.
- **`negotiation_proposals`**: cada proposta versionada, `payload jsonb` estruturado (nunca texto livre) — permite comparar/auditar propostas sucessivas.
- **`negotiation_events`**: log append-only de tudo que aconteceu na negociação, nunca sobrescrito.
- **`hiring_projects`**: estrutura formal de projeto multiartista (orçamento global e por papel), pra quando um contratante precisa de mais de 1 profissional pro mesmo evento.
- O `booking` existente (6 estados, já em produção) permanece o alvo final — `negotiations.status='confirmed'` vira um booking real, **nunca um booking paralelo**.

**Estado real:** desenho revisado em 3 rodadas (a mais recente incorporou a estrutura de projetos multiartista), **não aprovado ainda** — é a peça que bloqueia toda capacidade operacional de booking/negociação automatizado. Aprovar a ADR não autoriza implementar tudo de uma vez (decisão explícita da fundadora, 03/12) — cada capacidade que ela habilita (Network Intelligence, Booking Ativo, hirer intelligence, agente-a-agente) tem dependência e critério de aceitação próprios, documentados em `CONTRATO_INTEGRACAO_MIGUEL.md` §5.

### 4.2 Memória

Dois ADRs, estados bem diferentes:
- **ADR 0004 + ADR 0012** (memória de contato/opt-in de outreach + supersessão de preferência): **implementadas e testadas localmente** (`memory-policy.test.ts`, `memory-confirmation-flow.test.ts` passam) — `memory-confirmation-flow.ts` é chamado em tráfego real (`runtime/pipeline.ts`), mas o primeiro passo lê uma flag desligada (ver §4 acima) e retorna sem escrever. Executando, mas no-op.
- **ADR 0017** (DNA Criativo, 7 dimensões — natureza/domínio/origem-evidência/confiança/estado/escopo-validade/permissão-visibilidade): **proposta documental, zero implementação própria**. Diferente das outras duas, não tem suíte de teste porque não há código seu pra testar — nunca descrever como "testada localmente" junto das outras.

### 4.3 Comunicação multiagente (Booking Ativo e negociação agente-a-agente)

- **Booking Ativo** — camada operacional do "Comparar com outros talentos" do contratante (ver ADR 0016 §8): consultar disponibilidade, negociar condições, apresentar propostas automaticamente. **É a mesma peça de arquitetura de `negotiations`/`availability`** da ADR 0015, nunca uma funcionalidade paralela — herda os mesmos critérios de aceitação.
- **Negociação agente-a-agente** (dois agentes, representando partes diferentes, negociando entre si sem humano síncrono): **não existe em nenhuma das 28 interfaces originais**, nem no desenho atual da ADR 0015 (que já prevê aprovação humana antes de agir). É a capacidade de maior risco de todo o pacote — exige ADR própria revisada pelo ChatGPT antes de qualquer protótipo, e está sujeita à mesma pendência jurídica das demais capacidades autônomas (`ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md`).

### 4.4 Autorizações

Padrão já estabelecido no lado do profissional: `resolveRequiresProfessionalReviewBeforeSend` decide quando uma mensagem precisa de revisão humana antes de sair. A ADR 0015 propõe generalizar esse mesmo padrão pro lado do contratante (`HIRER_DECISION_CATEGORIES`) — **nunca um segundo sistema de aprovação paralelo**. Autonomia é sempre por capacidade (8 categorias já prototipadas), nunca um interruptor único "liga tudo" — e nenhum toggle, hoje, substitui a aprovação que os Termos de Uso exigem (§4 acima).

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

## 8. Proposta de ambiente de staging isolado (pedido da fundadora, 2ª rodada — custos, estrutura, configuração e acesso de Miguel)

**Problema concreto que motivou o pedido:** nesta sessão, eu só consegui screenshotar superfícies **públicas** (home, cadastro etapa 1) porque o único ambiente disponível é produção real — qualquer navegação autenticada (dashboard, booker-pro, comunidade, Admin) exigiria criar uma conta de verdade no banco de produção, o que não está autorizado. A fundadora também quer testar todas as jornadas (artista, contratante, booker, agência, comunidade, Admin, planos/permissões) sem esse risco.

### 8.1 Custos (fonte: supabase.com/pricing, consultado 07/12/2026)

| | Free | Pro |
|---|---|---|
| Preço | **US$0/mês** | A partir de **US$25/mês** (inclui US$10/mês de crédito de computação, cobre 1 instância Micro) |
| Banco de dados | 500 MB | 8 GB, depois US$0,125/GB |
| Usuários ativos/mês (MAU) | 50.000 | 100.000, depois US$0,00325/MAU |
| Egress | 5 GB + 5 GB em cache | 250 GB + 250 GB em cache, depois US$0,09/US$0,03 por GB |
| Armazenamento de arquivos | 1 GB (upload máx. 50 MB) | 100 GB, depois US$0,0213/GB |
| Pausa por inatividade | **Sim — pausa após 1 semana sem uso**, retomada manual | Não pausa |
| Projetos ativos simultâneos | Limite de 2 (o próprio FAQ do Supabase sugere "1 dev + 1 produção" como uso típico) | Sem esse limite de 2 |
| Backups | — | 7 dias |

**Minha recomendação:** começar pelo **Free** — um ambiente de staging usado por QA/testes intermitentes (não tráfego real 24/7) cabe tranquilamente em 500 MB e 50 mil MAU simulados. O único custo real é operacional, não financeiro: pausa depois de 1 semana sem acesso, exigindo retomada manual (1 clique no painel Supabase) antes de cada rodada de testes — aceitável pro uso proposto. Migrar pra Pro (US$25/mês) só se isso incomodar na prática, ou se precisarmos rodar staging com mais frequência/volume do que o Free aguenta. Existe também "branching" (ambientes efêmeros dentro do próprio projeto de produção, US$0,01344/branch/hora, só em Pro+) — mencionado por completude, mas não é o que a fundadora pediu ("completamente separado da produção"); branching fica mais perto de produção do que um projeto à parte.

### 8.2 Estrutura proposta

1. **Projeto Supabase separado** ("doopla-staging"), com as mesmas migrations aplicadas (replay completo de `supabase/migrations/`) — nunca um clone de dados de produção, só schema.
2. **Dados semente (seed) sintéticos:** perfis de teste por papel — artista Básico/Pro/Elite (quando existir), booker Básico/Pro (Doopla for Bookers), contratante, agência em qualificação — com senhas conhecidas, documentados num arquivo próprio (`supabase/seed-staging.sql`) — nunca dado real de usuário.
3. **Deploy próprio** (Vercel preview ou ambiente dedicado), apontando pras variáveis de ambiente do projeto de staging — nunca as mesmas chaves de produção.
4. **Isolamento de canais externos:** WhatsApp Cloud API precisa de um número de teste próprio (sandbox da Meta) — nunca o número real de produção; e-mail/Resend, se usado, com domínio de teste.

### 8.3 Configurações necessárias

- Variáveis de ambiente próprias: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` do projeto de staging (nunca os de produção).
- `app_settings.billing_enabled` e qualquer outro kill switch: replicar o mesmo estado de produção (desligado), pra testar os mesmos caminhos honestos (sem fingir billing real).
- Seeds cobrindo os 3 planos de artista + Básico/Pro de booker + ao menos 1 conta de cada papel (artista/booker/contratante/agência) pra exercitar toda jornada pedida.

### 8.4 Como Miguel usaria esse ambiente

Miguel (externo, Slash AI) trabalha na arquitetura de inteligência (motor de negociação, memória, Network Intelligence) — ele precisaria de: (a) acesso de colaborador ao projeto Supabase de staging (papel de desenvolvedor, nunca as chaves de produção), pra testar schema/migrations novas antes de propor pra produção; (b) acesso ao repositório (já tem, via GitHub) pra rodar a aplicação localmente contra esse projeto. **Nunca** acesso a produção — todo o desenho/validação dele acontece em staging primeiro, mesma disciplina que já rege o resto do produto ("nenhuma migration de produção sem aprovação separada").

### 8.5 Passo a passo exato (aprovado pela fundadora: começar no Free)

**Antes de começar:** confirme quantos projetos Free você já tem ativos na sua conta Supabase — o Free permite só 2 projetos ativos simultâneos por organização. Se produção já ocupa 1, sobra exatamente 1 vaga pro staging; se já são 2, um precisa ser pausado antes.

1. **Criar o projeto:** em [supabase.com/dashboard](https://supabase.com/dashboard), dentro da mesma organização (ou uma nova, se preferir isolar ainda mais), clique em "New project". Nome sugerido: `doopla-staging`. Guarde a senha do banco gerada — ela mesma nunca deve ir pra nenhum documento ou commit, só pro seu gerenciador de senhas.
2. **Aplicar as migrations:** com a Supabase CLI instalada localmente (`npm install -g supabase`), rode `supabase link --project-ref <ref-do-staging>` e depois `supabase db push` na raiz do repositório — isso aplica todo o histórico de `supabase/migrations/` no projeto novo, do zero.
3. **Pegar as chaves:** em Project Settings → API, copie `Project URL`, `anon public key` e `service_role key` **só pra uso local** — nunca cole essas 3 em nenhum arquivo que vá pro Git.
4. **Guardar as chaves com segurança:** crie um arquivo `.env.local` na raiz do projeto (já está no `.gitignore` — confirmado, nunca é commitado) com `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` apontando pro staging. Se for usar deploy (Vercel), cadastre as mesmas 3 variáveis direto no painel do projeto de staging na Vercel (nunca no repositório).
5. **Canal de teste do WhatsApp:** crie (ou peça à Meta) um número de teste separado no WhatsApp Business/Cloud API — nunca o número real de produção. Sem isso, não habilitar nenhum fluxo de conversa no staging.
6. **Replicar os kill switches de produção:** rodar manualmente, no SQL Editor do projeto de staging, o mesmo estado de segurança de produção — `update app_settings set value='false' where key='billing_enabled';` (ou o nome exato da chave, conferir a migration 0099) — garante que nenhuma cobrança simulada vire real por engano.
7. **Permissões restritas:** convide colaboradores (ex.: Miguel) em Project Settings → Team, com o papel mínimo necessário (Developer, nunca Owner/Admin) — nunca compartilhe a `service_role key` pessoalmente por mensagem; cada colaborador usa seu próprio login Supabase.
8. **Seed sintético:** depois do passo 2, me avise — eu preparo e aplico `supabase/seed-staging.sql` com perfis de teste fictícios (nunca dado real).

**Nenhuma credencial real aparece em nenhum documento deste repositório** — os passos acima descrevem onde cada chave vai (variável de ambiente local ou painel da Vercel), nunca o valor em si.

Sources: [Supabase Pricing](https://supabase.com/pricing)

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

## 11. Visão futura de produto e expansão para outras verticais

**DNA da Doopla, guardrail permanente (decisão definitiva já registrada em `RECONCILIACAO_ROADMAP_MESTRE_2026-12.md`):** não mudar o que a Doopla faz — melhorar o que ela faz. Huming e SuperAgent são referências de inteligência/representação/booking, nunca um molde a copiar. **Nunca** virar ERP, distribuidora musical ou plataforma genérica de ferramentas — qualquer expansão futura (vertical, geografia, categoria) passa por esse filtro primeiro.

**Expansão de categoria criativa (já decidida, ainda não executada):** a estratégia de entrada é DJs e músicos; a expansão pra outras categorias criativas (fotógrafos, outros artistas de performance, produtores de evento etc.) é decisão de GTM/CMO (`MODELO_COMERCIAL_2026-12.md` §3), não uma mudança de arquitetura. Evidência concreta: `category`/`style_tags`/`work_types` já são campos genéricos no schema (`artist_profiles`), nunca hardcoded pra música — a Doopla já representa qualquer categoria tecnicamente, falta só o playbook de aquisição e as provas de retenção por categoria nova, mencionados mas não feitos ainda.

**Expansão de verticais B2B (confirmado, 08/12):** **Doopla for Agencies é o Enterprise** — operação empresarial multiartista, condições personalizadas. **Doopla for Bookers atende o booker independente**, inclusive pessoa física sem CNPJ, monetização em avaliação (`ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §11). São as duas frentes de expansão de modelo de negócio já formalizadas nesta rodada, além dos 3 planos individuais. Nenhuma vertical nova além dessas foi proposta ou decidida — este documento não presume nenhuma.

**Expansão de idioma/país/moeda — fundação já existe em código, não precisa ser criada do zero:** `src/lib/market.ts` já define `Locale` (pt-BR/en), `Region` (BR/US/EU/GB/INTL) e `Currency` (BRL/USD/EUR/GBP), com preço por mercado — o próprio arquivo documenta o que falta (detecção de idioma/região do navegador, seletor na interface, persistência da escolha na conta, catálogo de traduções) como trabalho futuro deliberado, não uma lacuna acidental. **Capacidade prevista no schema não é capacidade validada no produto** (distinção que a fundadora pediu pra manter sempre clara, aqui e em qualquer lugar deste documento): essa fundação de internacionalização está no código e pronta pra crescer, mas nenhuma dessas 4 peças (detecção/seletor/persistência/traduções) está implementada ou validada ainda.

**Aplicativo nativo completo e experiência nativa de booker — planejamento preservado, nunca deprioritizado (confirmado, 08/12):** o estado real hoje (painel do booker ausente no app, só o artista é atendido — ver §6) é uma **decisão de escopo documentada em `PROGRESS.md`**, não um abandono do plano. A visão de produto continua sendo o app nativo completo, incluindo a experiência do booker, ao lado do painel web — a ordem de construção (web primeiro) não é a mesma coisa que a ambição final.

**O que a arquitetura já aguenta sem redesenho, quando essas expansões forem autorizadas:** múltiplos papéis por pessoa (identidade única), múltiplas categorias por perfil, múltiplos planos comerciais paralelos (artista/booker/agência como dimensões independentes, não um único enum), fundação de internacionalização (acima). **O que exige desenho novo quando chegar a hora:** Elite (schema ausente, §6/§12 da especificação omnicanal), Doopla for Bookers (monetização não definida), painel do booker no app nativo (ainda não desenhado), qualquer vertical fora de representação artística (fora do escopo do DNA da Doopla, portanto não planejada).
