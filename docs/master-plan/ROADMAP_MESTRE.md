# Roadmap Mestre — Doopla

- **Criado em:** 2026-12-02, por Claude Code (Principal AI Engineer).
- **Por quê este arquivo existe:** a fundadora pediu o registro de decisões no "Roadmap Mestre" quatro vezes nesta sessão (ADR 0015 §10; `CHECKPOINT_0_RECONCILIACAO.md` §0.2/§0.3; `DISCOVERY_PRODUCT_SPEC.md` §10; ADR 0016 §6) sem confirmar onde esse documento vive. Busquei o repositório inteiro, incluindo todo o histórico do git: não existe, nem nunca existiu, nenhum arquivo com esse nome. Criei este arquivo agora pra não bloquear o registro uma quinta vez.

> ✅ **Resolvido (03/12/2026):** a fundadora enviou os dois originais citados acima — `DOOPLA_APP_MASTER_PLAN.md` (243 linhas) e `DOOPLA_AI_ENGINEERING_SCOPE.md` (67 linhas), v1.1, 01/12/2026 — nunca commitados até então. Preservados verbatim, como referência histórica, em `docs/master-plan/originais/` (ver README lá). Este arquivo (`ROADMAP_MESTRE.md`) é a única fonte de verdade viva, versionada neste repositório — os originais não são mais editados, qualquer decisão nova ou revisada entra aqui ou numa ADR/spec própria linkada daqui. Reconciliação completa dos dois originais contra o estado atual: `docs/master-plan/RECONCILIACAO_ROADMAP_MESTRE_2026-12.md`.

**Vocabulário de status, usado em toda tabela abaixo — nunca confundir:** **planejado** (decidido/especificado, nenhum código); **prototipado** (desenho navegável pra validação visual, sem backend real, pode ter heurística só demonstrativa); **implementado** (código real existe, pode não estar ligado/ativo); **validado em produção** (rodando de verdade, confirmado funcionando com tráfego real).

## Ambiente de produção

- **URL de produção:** `https://doopla.pro` (descoberta/perfil público em `https://doopla.pro/encontrar`). Confirmado pela fundadora em 03/12/2026 via dashboard da Vercel (domains `doopla.pro` e `doopla-zr9p.vercel.app`, ambos Production).
- ⚠️ O campo `homepage` nas configurações do repositório GitHub ainda aponta pra uma URL antiga e morta (`doopla-two.vercel.app`, `DEPLOYMENT_NOT_FOUND`). Esta sessão não tem permissão de escrita em configurações de repositório (bloqueado pelo proxy do GitHub) — a fundadora precisa corrigir isso diretamente em GitHub → Settings do repositório.

## Como usar este documento

Índice que aponta pras decisões permanentes já tomadas — nunca duplica o conteúdo completo de um ADR ou spec, só resume e linka. Decisão nova de arquitetura de IA → ADR própria em `docs/ai/decisions/` (ver índice lá) primeiro; entra aqui só como uma linha depois de registrada.

## Princípios permanentes de produto

| Princípio | Registrado em |
|---|---|
| A inteligência deve reduzir interface manual (botões/comandos/etapas) sempre que puder entender contexto e agir/sugerir com segurança — nunca prometer ação operacional que não existe. Duas assinaturas visuais: estrelinhas (ação iniciada pelo usuário) e olhinhos (sugestão espontânea da IA). A IA também precisa saber quando **não** intervir. | `docs/ai/decisions/0016-principio-ux-ia-reduz-interface-manual.md` |
| Distinção consultiva (pode avançar com ferramentas de leitura) vs. operacional (depende de arquitetura aprovada — ADR 0015) pra qualquer feature de IA voltada ao contratante. | `docs/ai/decisions/0014-assistente-contratante-negociacao-agente-a-agente.md` §6 |
| Nunca implementar funcionalidade apenas visualmente, simulando que funciona sem integração real; nunca inventar % de compatibilidade, consulta ou negociação que não aconteceu. | `docs/ai/AI_ENGINEERING_CHARTER.md` §2; reafirmado pela fundadora em várias rodadas |
| **DNA da Doopla (decisão definitiva, 03/12):** não mudar o que a Doopla faz — melhorar o que ela faz. Huming e SuperAgent são referências de inteligência, representação, booking, integração de dados e operação comercial, nunca um molde a copiar. Nunca transformar a Doopla em ERP, distribuidora musical ou plataforma genérica de ferramentas. | `docs/master-plan/RECONCILIACAO_ROADMAP_MESTRE_2026-12.md` |
| **Modelo comercial (decisão definitiva, 03/12, revisado 2ª rodada):** 3 planos individuais (Doopla R$49,90 / Pro R$149,90 / Elite R$299,90) + Agências sob consulta — substituem as referências antigas (R$29,90/R$69,90) do Master Plan original. Assinatura por capacidade, sem créditos/recargas/moeda virtual/cobrança por pergunta/compra avulsa de capacidade de IA. Básico é porta de entrada receptiva por texto (até 5 bookings/mês, comunidade); booker, Minha equipe, e-mail de representação, voz/áudio, materiais assistidos, contratos inteligentes/assinatura digital, prospecção ativa, integrações avançadas e benefícios/cupons começam no Pro — **comunidade (Básico) e benefícios (Pro+) são coisas distintas**, nunca confundir. **A inteligência tem a mesma qualidade em todos os planos** — diferenças só em capacidade operacional, volume, recursos de gestão/colaboração, profundidade de análise e integrações. Sem Stripe integrado — custo excluído do cenário financeiro atual. **Modelo financeiro completo (23 componentes de custo, fontes citadas) incorporado em 03/12:** margem de contribuição simulada com preço público de IA só bate a meta de 65% no Básico (65,1%); Pro/Elite simulam ~51-52% nesse cenário. **Auditoria de código (Frente 3, 03/12) achou o preço de IA realmente configurado bem mais barato que o assumido** — recalculado: 71,9%/57,3%/57,0%. Nenhum dos dois é telemetria real; só 2 dos 23 componentes de custo são medidos hoje. Não tratar nenhum dos dois como definitivo. Limites quantitativos exatos **ainda não definidos** (pendente de medição real de custo). Custo medido internamente no Admin (`usage_cost`/`admin/ia-custo`, já existente — reusar, não duplicar), nunca exposto ao usuário. | `docs/master-plan/MODELO_COMERCIAL_2026-12.md` |
| **Pilares de inteligência incorporados dos benchmarks (03/12):** inteligência contextual compartilhada entre produtos; DNA Criativo no matching/comunidade/prospecção; importação inteligente (contatos, histórico, bookings, agendas, materiais); múltiplos formatos de trabalho/cachês/condições; conferência inteligente de contratos/propostas/riders/materiais; inteligência de relacionamento com clientes; planejamento de viagens e turnês; continuidade operacional no ciclo de booking; perfil profissional vivo e progressivo; integrações externas sugeridas por necessidade; possibilidade futura de experimentar a IA antes do cadastro. Nunca um módulo isolado por item — tudo integrado à experiência e inteligência existentes. Reconciliação item a item (o que já existe vs. o que é evolução nova) na seção 4 do documento ao lado. | `docs/master-plan/RECONCILIACAO_ROADMAP_MESTRE_2026-12.md` §4 |
| Site institucional: não reformular a home agora; preservar a busca de talentos diretamente nela; evitar o excesso de seções/informação identificado no site da Huming. A profundidade do produto não precisa virar complexidade na comunicação. | Achado da fundadora, 03/12 — sem ação pendente |
| **Preservar o painel web existente** (diretriz vinculante original, 01/12): atualizar e completar, nunca redesenhar o painel web inteiro — paridade com o app é funcional e de dados, não visual. Preservar shell, sidebar, mascote, olhos, tipografia e navegação atuais do painel do **artista**. **Exceção já decidida pela fundadora (02/12):** o painel do **booker** está liberado do tema legado bege, pode evoluir. | `docs/master-plan/originais/DOOPLA_APP_MASTER_PLAN.md` §0; exceção em `CHECKPOINT_0_RECONCILIACAO.md` linha 307 |

## Direções de produto aprovadas (em andamento ou já em produção)

| Direção | Status | Registrado em |
|---|---|---|
| Perfil individual + grid de descoberta: full-bleed editorial, foto como fundo literal da interface | Em produção nos 3 formatos (mobile web, desktop web, app nativo) — 03/12/2026 | `docs/product/DISCOVERY_PRODUCT_SPEC.md` §10 |
| Unificação de perfil público + comunidade + `/encontrar` (uma identidade, múltiplos papéis) | Decidido, implementação faseada | `CHECKPOINT_0_RECONCILIACAO.md` §0.1 (decisão 2) |
| Estrutura formal de projeto multiartista (`hiring_projects`, orçamento por papel) | Desenho revisado (Rodada 2), aguardando aprovação final + Miguel | `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md` |
| Infraestrutura de busca compartilhada (`/encontrar` real → Network Intelligence, comunidade, Career Intelligence, Talent Scouting) | Sequenciamento aprovado, `/encontrar` real é pré-requisito dos demais | `CHECKPOINT_0_RECONCILIACAO.md` §0.1 (decisão 4) |
| Master Upgrade do Onboarding (identidade, universo criativo, objetivos, materiais, estratégia comercial, autonomia, voz, contratos, calibração) — premissa conversacional (uma pergunta por vez, nunca formulário de cards/checkboxes), núcleo curto + configuração progressiva, web primeiro, nativo com cadastro próprio depois (nunca limitado ao site) | **Aprovado pela fundadora para design/especificação/prototipagem** (não autoriza migration, implementação estrutural, alteração de billing, merge ou deploy). DocuSign decidido como fornecedor de assinatura. [Onboarding conversacional](https://claude.ai/artifact/RNp9fAeJnEyPgjsF7aZkEc) — **direção visual aprovada, refinamento estético encerrado**. [Primeiro acesso e autonomia](https://claude.ai/artifact/McGtSAeuF3667ibwhLkkDp) — reconstruído dentro do dashboard real, aguardando validação final. [Desenvolvimento progressivo do perfil](https://claude.ai/artifact/D2FpJeZrwLpoKoSnkLZhYs) — novo, dentro de "Perfil e trabalho" real. Restam 6 fluxos | `docs/master-plan/ONBOARDING_MASTER_UPGRADE_2026-12.md` §F/§G/§H |
| DNA Criativo: memória de afinidade criativa/estética/profissional (sete dimensões: natureza/domínio/origem-evidência/confiança/estado/escopo-validade/permissão-visibilidade), alimenta matching/recomendação/prospecção futuros | Arquitetura revisada (Rodada 2) após correção da fundadora sobre natureza vs. confiança — aprovada conceitualmente, condicionada à revisão do modelo completo pelo ChatGPT e Miguel | `docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md` |
| **Network Intelligence — pilar próprio aprovado**, agora formalizado com entregáveis/dependências/critérios de aceitação (não confundir com DNA Criativo): DNA Criativo é o *sinal* (memória de afinidade); Network Intelligence é o *motor* que consome esse sinal pra recomendar entre profissionais (ex. da fundadora: fotógrafo que faz press kit pra DJs → sugerir a DJs que precisam atualizar o press kit). Compartilha a mesma busca/matching de `/encontrar` e do Booker — nunca três motores paralelos. | Planejado — formalizado em 03/12, ainda sem desenho técnico próprio, bloqueado por `/encontrar` real + revisão do ChatGPT/Miguel | `docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md` §9 |

## Fases do projeto (estrutura original, App Master Plan §22)

Nenhum documento vivo registrava em qual fase o projeto está — corrigido em 03/12 pela reconciliação (`RECONCILIACAO_ROADMAP_MESTRE_2026-12.md` §3).

| Fase | Entrega | Situação real (03/12) |
|---|---|---|
| 0 — Reconciliação | HEAD, matriz atual, contrato API/migração, ownership, baseline | **Substancialmente concluída** — `CHECKPOINT_0_RECONCILIACAO.md` + múltiplas rodadas de ADR |
| 1 — Fundação | Design tokens, shell, identidade/roles, links, APIs e estados, CI mobile | **Iniciada só no nível de design** — protótipos de onboarding usam os tokens/shell reais, nada implementado em produção ainda |
| 2 — Representação | Conversas↔booking, CRM, memória, política/autonomia, agenda, paridade de ciclo de booking | Planejado — depende do motor de negociação (ADR 0015, não aprovado) |
| 3 — Operação | Financeiro, cobranças, contratos DocuSign, materiais, equipe, notificações | Planejado |
| 4 — App/descoberta | Perfil único, busca real, contratação multiartista, comunidade integrada, booker | Parcial — perfil full-bleed e `/encontrar` já em produção; restante planejado |
| 5 — Billing/launch | Assinatura, admin mínimo, segurança, observabilidade, testes nativos e lojas | Planejado — modelo comercial definitivo já fixado (ver princípios permanentes), preços/limites exatos seguem pendentes |
| 6 — Avançado | Career/Network recomendação proativa, multiartista ampliado, Business Intelligence, editorial | Planejado |

## Arquitetura de IA pendente de revisão (ChatGPT / Head of AI)

| Item | Status |
|---|---|
| Motor de negociação agêntica (ferramentas de escrita, isolamento de contexto entre agentes, memória do contratante) | Desenho técnico proposto, **não aprovado** — bloqueia toda capacidade operacional (consultar disponibilidade, negociar, confirmar booking). A UX de autonomia (8 capacidades independentes, identificar ≠ abordar, toggle não pré-autoriza) já prototipada em `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G/§H — referência de produto pra quando este motor for desenhado |
| Alinhamento com a arquitetura de inteligência do Miguel | Pendente — depende de atualizar e enviar `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md` (Task #25 da sessão) |
| DNA Criativo: extensão de `MemoryKind`, mapeamento do modelo de sete dimensões (ADR 0017 §2 Rodada 2 — corrigido em 03/12; referência anterior a "5 categorias" estava desatualizada) contra o que já existe, checklist derivado de prospecção ativa (ADR 0004 não tinha nenhum, ao contrário do que o título da Task #24 presumia) | Desenho proposto, **não aprovado** — nenhuma migration, nenhum dado real coletado ainda. Ver `docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md` |

## Índices relacionados (não duplicados aqui)

- ADRs de arquitetura de IA: `docs/ai/decisions/` (ler o diretório — nomes de arquivo são autoexplicativos, sem índice separado ainda)
- Checkpoint de reconciliação do Master Plan: `docs/master-plan/CHECKPOINT_0_RECONCILIACAO.md`
- Especificação de produto da descoberta/perfil: `docs/product/DISCOVERY_PRODUCT_SPEC.md`
- Contrato de integração com Miguel: `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md`
- Master Upgrade do Onboarding (auditoria, protótipos, benchmarks): `docs/master-plan/ONBOARDING_MASTER_UPGRADE_2026-12.md`
- Modelo comercial definitivo (planos, preços, catálogo, unit economics): `docs/master-plan/MODELO_COMERCIAL_2026-12.md`
- **Especificação comercial omnicanal — auditoria de código real completa (03/12, branch `commercial-catalog-spec`):** 9 achados críticos (`plans.ts`/`market.ts` desatualizados, Elite ausente do schema, "Booker Pro" é 4º eixo comercial não reconciliado, Termos de Uso em conflito com a autonomia planejada, Contratos/prospecção ativa sem gate), arquitetura de entitlements proposta, ordem recomendada de implementação. Screenshots pendentes de decisão da fundadora. `docs/master-plan/ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md`
- Documentos originais (histórico, não editados): `docs/master-plan/originais/`
- Reconciliação completa dos originais (03/12): `docs/master-plan/RECONCILIACAO_ROADMAP_MESTRE_2026-12.md`
