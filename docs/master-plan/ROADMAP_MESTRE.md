# Roadmap Mestre — Doopla

- **Criado em:** 2026-12-02, por Claude Code (Principal AI Engineer).
- **Por quê este arquivo existe:** a fundadora pediu o registro de decisões no "Roadmap Mestre" quatro vezes nesta sessão (ADR 0015 §10; `CHECKPOINT_0_RECONCILIACAO.md` §0.2/§0.3; `DISCOVERY_PRODUCT_SPEC.md` §10; ADR 0016 §6) sem confirmar onde esse documento vive. Busquei o repositório inteiro, incluindo todo o histórico do git: não existe, nem nunca existiu, nenhum arquivo com esse nome. Criei este arquivo agora pra não bloquear o registro uma quinta vez.

> ⚠️ **Isto provavelmente não é "o" Roadmap Mestre.** `CHECKPOINT_0_RECONCILIACAO.md` cita um pacote lido integralmente numa sessão anterior — `DOOPLA_APP_MASTER_PLAN.md` (243 linhas) e `DOOPLA_AI_ENGINEERING_SCOPE.md` (67 linhas) — e **nenhum dos dois está neste repositório nem nunca esteve** (conferido via `git log --all`). Ou seja: esses documentos foram enviados direto numa conversa anterior, nunca commitados aqui. É bem provável que "Roadmap Mestre" seja um desses (ou equivalente) — um documento que a fundadora já tem, fora deste repositório (local, Notion, Google Docs, ou só na conversa com outra sessão). **Se for esse o caso, o ideal é a fundadora enviar/commitar o arquivo real aqui**, pra decisões ficarem versionadas junto do código que elas descrevem, em vez de duplicadas neste índice. Até lá, este arquivo é só um índice vivo, não uma substituição do documento original.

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

## Direções de produto aprovadas (em andamento ou já em produção)

| Direção | Status | Registrado em |
|---|---|---|
| Perfil individual + grid de descoberta: full-bleed editorial, foto como fundo literal da interface | Em produção nos 3 formatos (mobile web, desktop web, app nativo) — 03/12/2026 | `docs/product/DISCOVERY_PRODUCT_SPEC.md` §10 |
| Unificação de perfil público + comunidade + `/encontrar` (uma identidade, múltiplos papéis) | Decidido, implementação faseada | `CHECKPOINT_0_RECONCILIACAO.md` §0.1 (decisão 2) |
| Estrutura formal de projeto multiartista (`hiring_projects`, orçamento por papel) | Desenho revisado (Rodada 2), aguardando aprovação final + Miguel | `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md` |
| Infraestrutura de busca compartilhada (`/encontrar` real → Network Intelligence, comunidade, Career Intelligence, Talent Scouting) | Sequenciamento aprovado, `/encontrar` real é pré-requisito dos demais | `CHECKPOINT_0_RECONCILIACAO.md` §0.1 (decisão 4) |
| Master Upgrade do Onboarding (identidade, universo criativo, objetivos, materiais, estratégia comercial, autonomia, voz, contratos, calibração) — premissa conversacional (uma pergunta por vez, nunca formulário de cards/checkboxes), núcleo curto + configuração progressiva, web primeiro, nativo com cadastro próprio depois (nunca limitado ao site) | **Aprovado pela fundadora para design/especificação/prototipagem** (não autoriza migration, implementação estrutural, alteração de billing, merge ou deploy). DocuSign decidido como fornecedor de assinatura. [Onboarding conversacional](https://claude.ai/artifact/RNp9fAeJnEyPgjsF7aZkEc) — **direção visual aprovada, refinamento estético encerrado**. [Primeiro acesso e autonomia](https://claude.ai/artifact/McGtSAeuF3667ibwhLkkDp) — reconstruído dentro do dashboard real, ainda em refinamento. Próxima entrega (rodada 4): os 7 fluxos restantes como experiência integrada, incorporando achados dos benchmarks Huming/SuperAgent | `docs/master-plan/ONBOARDING_MASTER_UPGRADE_2026-12.md` §F/§G/§H |
| DNA Criativo: memória de afinidade criativa/estética/profissional (sete dimensões: natureza/domínio/origem-evidência/confiança/estado/escopo-validade/permissão-visibilidade), alimenta matching/recomendação/prospecção futuros | Arquitetura revisada (Rodada 2) após correção da fundadora sobre natureza vs. confiança — aprovada conceitualmente, condicionada à revisão do modelo completo pelo ChatGPT e Miguel | `docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md` |

## Arquitetura de IA pendente de revisão (ChatGPT / Head of AI)

| Item | Status |
|---|---|
| Motor de negociação agêntica (ferramentas de escrita, isolamento de contexto entre agentes, memória do contratante) | Desenho técnico proposto, **não aprovado** — bloqueia toda capacidade operacional (consultar disponibilidade, negociar, confirmar booking). A UX de autonomia (8 capacidades independentes, identificar ≠ abordar, toggle não pré-autoriza) já prototipada em `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G/§H — referência de produto pra quando este motor for desenhado |
| Alinhamento com a arquitetura de inteligência do Miguel | Pendente — depende de atualizar e enviar `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md` (Task #25 da sessão) |
| DNA Criativo: extensão de `MemoryKind`, reconciliação da taxonomia de 5 categorias, checklist derivado de prospecção ativa (ADR 0004 não tinha nenhum, ao contrário do que o título da Task #24 presumia) | Desenho proposto, **não aprovado** — nenhuma migration, nenhum dado real coletado ainda | `docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md` |

## Índices relacionados (não duplicados aqui)

- ADRs de arquitetura de IA: `docs/ai/decisions/` (ler o diretório — nomes de arquivo são autoexplicativos, sem índice separado ainda)
- Checkpoint de reconciliação do Master Plan: `docs/master-plan/CHECKPOINT_0_RECONCILIACAO.md`
- Especificação de produto da descoberta/perfil: `docs/product/DISCOVERY_PRODUCT_SPEC.md`
- Contrato de integração com Miguel: `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md`
