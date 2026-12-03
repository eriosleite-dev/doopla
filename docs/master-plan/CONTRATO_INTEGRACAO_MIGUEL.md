# Contrato de integração proposto — Miguel (Slash AI)

- **Data:** 2026-12-02
- **Autor:** Claude Code (Principal AI Engineer, per `docs/ai/AI_ENGINEERING_CHARTER.md`)
- **Contexto:** extraído da seção 3 de `docs/master-plan/CHECKPOINT_0_RECONCILIACAO.md`, para envio direto a Miguel (Slash AI) e revisão do ChatGPT (Head of AI), conforme decisão da fundadora de 02/12/2026 (item 9: "antes de alterações estruturais, apresentar o contrato de integração e obter alinhamento com Miguel").
- **Escopo exigido pela fundadora:** a arquitetura deve contemplar representação B2C, artistas com equipes próprias, marketplace, comunidade, Network Intelligence e operações B2B multiartista. **Nenhum backend paralelo, duplicação de dados ou implementação concorrente.**
- **Documentos relacionados, leitura obrigatória antes de qualquer schema novo:**
  - `docs/ai/AI_ENGINEERING_CHARTER.md` — acordo-mãe entre ChatGPT (Head of AI) e Claude Code
  - `docs/ai/decisions/0015-motor-negociacao-desenho-tecnico-proposta.md` — desenho completo do motor de negociação bilateral (Rodada 1) + revisão de projetos multiartista (Rodada 2, 02/12)
  - `docs/ai/decisions/0012-supersessao-contextual-memoria-preferencias.md` — supersessão de memória de preferência
  - `docs/ai/decisions/0004-roadmap-contatos-memoria-relacionamento.md` — memória de contatos do artista, proteção de opt-in de outreach
  - `docs/master-plan/CHECKPOINT_0_RECONCILIACAO.md` — matriz completa das 22 seções do Master Plan com evidência de código, estado real de branch/produção, baseline de testes
  - `DOOPLA_AI_ENGINEERING_SCOPE.md` (fornecido separadamente pela fundadora) — escopo de engenharia original, lista de interfaces conceituais na seção 2

Este documento **não é uma autorização de implementação**. É a proposta de contrato a ser revisada e alinhada antes de qualquer migration ou código estrutural novo — mesma regra do Checkpoint 0.

> **Pendência registrada em 02/12/2026 (ainda não desenvolvida neste documento — ver Task #25 da sessão):** a fundadora pediu que a ação "Comparar com outros talentos" (estrelinhas, perfil individual de `/encontrar` — ver `docs/ai/decisions/0016-principio-ux-ia-reduz-interface-manual.md` §8), incluindo sua camada operacional (consultar disponibilidade, negociar condições, apresentar propostas), seja alinhada com a arquitetura de inteligência do Miguel. Isto não é uma decisão de engenharia unilateral — já está coberto, em princípio, pelas linhas `negotiation`/`availability`/`recommendation` da matriz da seção 1 abaixo (todas apontando pra ADR 0015), mas precisa de uma seção própria quando este contrato for atualizado com o pilar "Booking Ativo", pra deixar explícito que o "Comparar" do contratante é a mesma peça de arquitetura, não uma funcionalidade paralela.

---

## 1. O que já está desenhado e não deve ser reproposto

Cruzamento entre as interfaces conceituais já listadas em `DOOPLA_AI_ENGINEERING_SCOPE.md` (seção 2 daquele documento), o estado real de código hoje (verificado por leitura direta, documentado no Checkpoint 0 seção 2) e os ADRs que já têm desenho técnico pendente de aprovação:

| Interface | Estado real hoje | Design já pendente de aprovação | Ação para Miguel |
|---|---|---|---|
| `profile` | Existente (`artist_profiles`, `profiles`) | Decisão da fundadora (02/12): unificar com perfil de comunidade/`/encontrar`; uma identidade por pessoa, múltiplos papéis por permissão (nunca cadastro separado por papel) | Reusar como base da identidade única |
| `visibility` | Parcial (`discovery_enabled`, sem consumidor) | — | Ligar ao motor real de busca quando este existir |
| `client` | **Ausente** (texto livre em 2 tabelas — `bookings.client_name`, `opportunities.client_name`/`client_contact` — alimentadas por 3 caminhos de entrada independentes: booker manual, formulário público, WhatsApp) | — | Desenhar com sandbox, dedup conservadora, trilha de auditoria, revisão manual de casos ambíguos, backup e estratégia de recuperação — requisitos explícitos da fundadora, não opcionais. Nenhuma migration de produção sem aprovação separada |
| `project` / `role_requirement` / `candidate` | Ausente | **ADR 0015 Rodada 2 (02/12)**: tabela `hiring_projects` nova (real, com FK) + `hiring_needs.project_id` como FK real (não nullable-sem-FK como a Rodada 1 original propunha) + orçamento global e por papel | Revisar ADR 0015 **completo** (Rodada 1 + Rodada 2), não redesenhar do zero — a fundadora já rejeitou explicitamente a alternativa de tags informais |
| `conversation` | Existente, real (WhatsApp Cloud API) | Decisão da fundadora (02/12): continuidade app↔WhatsApp com deep link de volta à tela correspondente, para artista, contratante **e equipe** | Reusar a conversa existente; consertar o write-path de `related_booking_id` (confirmado nunca escrito hoje); desenhar o deep link |
| `negotiation` / `proposal_version` | Ausente | ADR 0015 cobre em detalhe: `negotiations` (estados, enum fechado), `negotiation_proposals` (versionadas, `payload jsonb` estruturado, nunca texto livre), `negotiation_events` (append-only) | Revisar ADR 0015, não redesenhar |
| `booking` | Existente, real (enum de 6 estados: proposta_enviada/aceita/recusada/aguardando_pagamento/concluida/cancelada) | — | Reusar como alvo final de `negotiations.status='confirmed'` — nunca um booking paralelo, instrução explícita do próprio ADR 0015 |
| `availability` | Parcial (agenda real mês/semana/lista; sem estado de "hold"/retenção temporária) | ADR 0015 resolve com `negotiations.status`, sem precisar de estado novo em `bookings` | **Confirmado** pelo Checkpoint 0: o schema real de `bookings` não tem estado de retenção — a hipótese de fallback do próprio ADR 0015 é a leitura correta, pode prosseguir sem essa dúvida em aberto |
| `contract_version` / `signature_envelope` | Parcial (geração cobre só 3 módulos de cláusula, sem pagamento/cancelamento) / **ausente total** (zero DocuSign em todo o repositório, confirmado por grep) | — | Maior dependência externa do pacote inteiro — ver seção 2 |
| `payment_installment` / `obligation` / `task` | Ausente (schema de recebimento hoje é só Pix autodeclarado) | — | Desenhar do zero, ligado ao Approval/Policy Gate já existente — nunca um sistema de aprovação paralelo |
| `material_version` | **Ausente total** (nenhuma tabela, bucket ou rota) | — | Desenhar do zero |
| `membership` / `permission` | Parcial (`representations`: vínculo binário, zero coluna de permissão; RLS hoje é tudo-ou-nada) | — | Granularizar sem quebrar as RLS existentes que já confiam em "representation existe" — mudança de risco real se feita parcialmente |
| `memory_item` | Parcial, e mais preciso do que a versão anterior deste contrato afirmava (fundadora pediu reconciliação em 03/12, ver ADR 0017 §2 Rodada 2): `memory-policy.ts` vive em `src/lib/intelligence/learning/` (caminho corrigido), importado por 4 arquivos reais (não 7 — os demais citados antes eram testes ou só comentários mencionando o nome). `memory-confirmation-flow.ts` é **chamado de verdade em tráfego real** (`runtime/pipeline.ts:351`, dentro de `processInboundEvent`, alcançável de pontos de entrada reais, gated por uma condição de runtime genuína) — não é código morto. Mas o primeiro passo dentro dele lê `app_settings.professional_memory_confirmation_enabled` (migration 0125, único lugar que toca essa chave, valor `'false'`, nunca alterado) e retorna sem escrever — **ligado e executando, mas no-op antes de qualquer escrita**. Nenhuma migration de `professional_memories` existe. | ADR 0004 (memória de contato do artista) e ADR 0012 (supersessão de preferência) têm suíte de teste real e passando localmente (`memory-policy.test.ts`, `memory-confirmation-flow.test.ts`). **ADR 0017 (DNA Criativo) é proposta documental sem implementação própria neste repositório** — não tem suíte de teste porque não há código seu pra testar; não deve ser descrita como "testada localmente" junto das outras duas | Decidir quando ligar a flag. **Taxonomia de 5 categorias — modelo revisado na ADR 0017 §2 Rodada 2** após a fundadora apontar que fatos/preferências/observações são naturezas de conhecimento distintas, não graus de confiança da mesma reivindicação: sete dimensões ortogonais por reivindicação (natureza, domínio, origem/evidência, confiança, estado, escopo/validade, permissão de uso/visibilidade), mais autorizações (nunca memória, política determinística) e contatos (entidade `client`/CRM própria, linha `client` acima) fora do enum. O que sobra (nicho/estética/posicionamento/objetivos/afinidades) é extensão direta do enum (`creative_reference`/`aesthetic_positioning`/`career_ambition`/`professional_affinity`, ADR 0017 §3), condicionada à revisão do modelo completo |
| `authorization` | Parcial (`resolveRequiresProfessionalReviewBeforeSend` cobre só a decisão de revisar antes de enviar mensagem) | ADR 0015 propõe `HIRER_DECISION_CATEGORIES`, espelhando o vocabulário já existente do lado do profissional | Generalizar o padrão existente — nunca um segundo sistema de aprovação paralelo |
| `notification` | Existente, real (`getCachedPendencyRows`, fonte canônica confirmada sem duplicação) | — | Reusar |
| `activity_event` | Parcial (`record_product_event`: idempotente, testado, mas escopo é analytics de produto, não domínio) | — | Decisão de arquitetura real e ainda aberta: estender esse padrão para eventos de domínio, ou desenhar um mecanismo novo — nenhuma das duas opções deve ser presumida |
| `subscription_entitlement` | Existente, real; billing não integrado; placeholders de preço no código | — | Decisão da fundadora (02/12): `billing_enabled` sozinho **nunca** concede entitlement pago — exige confirmação de pagamento (webhook do PSP, quando existir) OU autorização administrativa auditada. Já houve um incidente real do tipo oposto (`confirm_booker_pro_upgrade` com grant indevido a `authenticated`, corrigido) |
| `recommendation` | **Ausente total** (Network Intelligence) | ADR 0017 (DNA Criativo) define o *sinal* de entrada (memória de afinidade criativa/estética/profissional) que este motor vai consumir quando existir | Decisão da fundadora (02/12): reusar o motor de busca real de `/encontrar` assim que existir — nunca um motor de matching próprio e paralelo. DNA Criativo não é esse motor — é dado que o alimenta |
| `evaluation_run` | Parcial (`conversation-scenarios`, painel admin real de 711 linhas, mas sem baseline/versionamento/bloqueio automático de release) | — | Estender esse painel — ele não é ainda o "Intelligence Core" que o Master Plan descreve, é importante não presumir que já cobre isso |
| `incident` | Parcial (kill switch existe, mas só para billing) | — | Generalizar para outras classes de incidente |
| `usage_cost` | Existente, real (`admin/ia-custo`) | — | Reusar |

## 2. Maior risco do pacote: DocuSign

Zero integração hoje (confirmado por grep em todo o repositório — nenhuma ocorrência da palavra em código, config, ou dependências). API, preço por envelope, modelo multiusuário e revisão jurídica dos templates de contrato são todos pendências comerciais/jurídicas antes de qualquer linha de código, não um problema de engenharia a resolver primeiro. Recomendo tratar a contratação do fornecedor como bloqueador paralelo, não sequencial — o schema de `contract_version`/`signature_envelope` pode ser desenhado em paralelo à negociação comercial, mas nenhum código de integração real começa antes do fornecedor estar contratado e o ambiente sandbox liberado.

## 3. Recomendação de sequência para o onboarding

1. **Revisar e aprovar (com ChatGPT) o ADR 0015 completo** — Rodada 1 original + Rodada 2 de 02/12 sobre `hiring_projects`/projetos multiartista — e as pendências do ADR 0012. É a peça mais central e mais arriscada (negociação bilateral, isolamento contratante↔artista) e já tem desenho pronto para revisão; não vale a pena redesenhar.
2. **`client` (CRM)** — com os requisitos de sandbox/dedup/auditoria/backup já mandatados pela fundadora. É a dependência bloqueante de Financeiro-com-contexto, Career Intelligence e do hub Carreira.
3. **Decidir o momento de ligar `professional_memory_confirmation_enabled`** e mapear a taxonomia de memória de 5 categorias pedida pela fundadora contra o que já existe.
4. **`payment_installment`/`obligation`** (Financeiro) — depende de `client` existir para ter dono.
5. **`signature_envelope` (DocuSign)** — corre em paralelo assim que o fornecedor estiver contratado (ver seção 2).
6. **`recommendation` (Network Intelligence)** — só depois do motor de busca real de `/encontrar` existir, para nunca duplicar infraestrutura de matching.

## 4. O que nunca deve acontecer, reafirmando o Master Plan e a decisão da fundadora

- Nenhum banco de dados paralelo, nenhuma duplicação de registro canônico (perfil, booking, conversa, contrato, pagamento).
- Nenhuma implementação concorrente de uma regra de negócio que já tem desenho aprovado ou em revisão (ex.: não redesenhar negociação por fora do ADR 0015).
- Nenhuma migration de produção sem aprovação explícita e separada da aprovação do desenho.
- Nenhum envio real de mensagem, cobrança ou publicação durante testes — sandbox e contas de teste sempre.
- `service_role` nunca exposto ao cliente — confirmado respeitado hoje, deve continuar assim em qualquer código novo.
