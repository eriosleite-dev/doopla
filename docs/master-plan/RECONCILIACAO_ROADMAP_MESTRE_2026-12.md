# Reconciliação do Roadmap Mestre com os documentos originais — 03/12/2026

- **Pedido da fundadora:** reconciliar `ROADMAP_MESTRE.md` com `DOOPLA_APP_MASTER_PLAN.md` e `DOOPLA_AI_ENGINEERING_SCOPE.md` (originais de 01/12/2026, v1.1, nunca commitados até hoje — ver `docs/master-plan/originais/README.md`), "considerando todas as decisões e evoluções posteriores, inclusive as decorrentes dos benchmarks Huming e SuperAgent. Nenhum requisito anterior deve ser perdido. Identifique conflitos, duplicidades, decisões superadas, novas decisões, dependências e pendências de aprovação."
- **Método:** comparação completa dos dois originais (310 linhas combinadas) contra `ROADMAP_MESTRE.md`, `CONTRATO_INTEGRACAO_MIGUEL.md`, `CHECKPOINT_0_RECONCILIACAO.md` e as ADRs 0014/0015/0016/0017 — depois, reconciliação própria dos 11 aprendizados de benchmark (Huming/SuperAgent) contra o mesmo conjunto.
- **Vocabulário usado abaixo** (nunca confundir): **planejado** (decidido, nenhum código) · **prototipado** (desenho navegável, sem backend real) · **implementado** (código real existe) · **validado em produção** (rodando de verdade, confirmado).

## 1. Já coberto — não duplicar

- **As 28 interfaces conceituais** do `DOOPLA_AI_ENGINEERING_SCOPE.md` §2 (`profile`, `visibility`, `client`, `project`, `role_requirement`, `candidate`, `conversation`, `negotiation`, `proposal_version`, `booking`, `availability`, `contract_version`, `signature_envelope`, `payment_installment`, `obligation`, `task`, `material_version`, `membership`, `permission`, `memory_item`, `authorization`, `notification`, `activity_event`, `subscription_entitlement`, `recommendation`, `evaluation_run`, `incident`, `usage_cost`) aparecem todas na tabela de `CONTRATO_INTEGRACAO_MIGUEL.md` §1, algumas combinadas em linhas conjuntas. Nenhuma ausente.
- **DocuSign** (App Plan §13, AI Scope §7): decisão e riscos já espelhados em `CHECKPOINT_0_RECONCILIACAO.md` e `CONTRATO_INTEGRACAO_MIGUEL.md` §2.
- **"Não é um pedido de big-bang rewrite"** (App Plan §0/Anexo D): já em `CHECKPOINT_0_RECONCILIACAO.md`.
- **Grid full-bleed de descoberta/perfil** (App Plan §02): mesma decisão já em produção — não é direção nova, é continuidade do original.
- **"Preservar o painel web"** (App Plan §0): já tratado em `CHECKPOINT_0_RECONCILIACAO.md`, inclusive a exceção decidida pela fundadora em 02/12 (painel do booker liberado do tema legado bege) — só faltava no índice de princípios permanentes (corrigido abaixo).
- **Anexo C (pendências comerciais/jurídicas/viabilidade)**: já rastreado como pendência aberta em `CHECKPOINT_0_RECONCILIACAO.md`.

## 2. Contradição ou divergência real

**Nenhuma encontrada.** Verificado especificamente: preços de referência do App Plan §20 (R$29,90/R$69,90) não conflitam com a decisão de hoje de preservar os preços atuais — são compatíveis (preço não mudou, só o modelo em volta dele). A exceção do painel do booker não contradiz a diretriz de preservar o painel web — é uma exceção já decidida pela fundadora, não um desvio silencioso.

## 3. Decisão antiga não refletida em nenhum documento atual — registrado agora

- **Network Intelligence é um pilar próprio aprovado** (App Plan §16: "Network Intelligence é pilar próprio aprovado"), distinto do DNA Criativo — DNA Criativo é o *sinal* (memória de afinidade); Network Intelligence é o *motor* que consome esse sinal pra recomendar (ex.: fotógrafo de press kit → DJ). Os dois eram tratados como a mesma coisa nos documentos vivos atuais. **Adicionado como linha própria no Roadmap Mestre.**
- **Diretriz "preservar o painel web"** com a exceção do booker — só existia em `CHECKPOINT_0_RECONCILIACAO.md`, não nos princípios permanentes indexados. **Adicionada.**
- **Estrutura de fases com gates** (App Plan §22: 0 Reconciliação → 1 Fundação → 2 Representação → 3 Operação → 4 App/descoberta → 5 Billing/launch → 6 Avançado) não tinha nenhum espelho em documento vivo — ninguém registrava em qual fase o projeto está. Pela evidência real: Fase 0 substancialmente concluída (Checkpoint 0 + rodadas de ADR); Fase 1 iniciada só no nível de design tokens/shell (protótipos de onboarding), nada implementado ainda. **Adicionada como rastreamento no Roadmap Mestre.**
- **Tabela de cenários de aceitação** (AI Scope §12, 13 cenários com evidência exigida) não está referenciada de lugar nenhum — útil como critério concreto pra quando o motor de negociação for desenhado de verdade. Registrado como referência pendente de uso.
- Divisão "Claude concebe UI/QA, engenheiro concebe inteligência" (AI Scope §13) é implícita em todo lugar mas nunca foi dita como linha própria — baixo risco, registrado aqui só por completude, não promovido a tabela.
- O papel "CTO" não existe em nenhum dos dois originais (só citam "Claude" e o nome usado no documento original pra Slash AI — hoje tratado só como "Miguel", por correção da fundadora em 03/12) — não é uma lacuna, é um papel que entrou na documentação depois de 01/12. Sem ação necessária.

## 4. Os 11 aprendizados de benchmark (Huming/SuperAgent) — reconciliados

| # | Aprendizado | Situação |
|---|---|---|
| 1 | Inteligência contextual compartilhada entre produtos | **Já coberto** — princípio central de AI Scope §2 ("single logical platform... no separate AI memory per interface") e ADR 0017 §2 |
| 2 | DNA Criativo aplicado a matching/comunidade/prospecção | **Já coberto** — é o próprio escopo declarado da ADR 0017 §1/§4 |
| 3 | Importação inteligente de contatos, histórico, bookings, agendas, materiais | **Parcial** — import de contatos já previsto (App Plan §11, CRM); histórico/bookings/agendas/materiais como importação guiada por conversa (padrão Huming) é **evolução nova**, não registrada antes |
| 4 | Múltiplos formatos de trabalho, cachês e condições | **Parcial** — precificação multi-profissão já prevista (App Plan §19, AI Scope §4); "múltiplos formatos de trabalho" (hora/projeto/residência/pacote) como eixo próprio é **evolução nova** |
| 5 | Conferência inteligente de contratos, propostas, riders, materiais | **Já coberto** em grande parte — comparação de contrato citando cláusula (AI Scope §7) e de propostas (App Plan §05) já previstas; riders mencionados em materiais (App Plan §14) |
| 6 | Inteligência de relacionamento com clientes | **Já coberto** — é o CRM/Commercial Intelligence já especificado (App Plan §11, AI Scope §4) |
| 7 | Planejamento de viagens e turnês | **Novo** — não existe em nenhum original; hoje só aparece como opção de texto no protótipo de onboarding ("Planejar viagens e turnês"), sem nenhum lastro de arquitetura |
| 8 | Continuidade operacional em todo o ciclo de booking | **Já coberto** extensivamente — AI Scope §7 (Operational Intelligence) e App Plan §09 |
| 9 | Perfil profissional vivo e atualizado progressivamente | **Parcialmente implementado de verdade** — `getArtistMatchingCompletion`/`ReadinessCard` (`src/app/dashboard/professional-home-view.tsx`, "Bloco 4 — nudge progressivo de prontidão, 08/09/2026") já é progressive profiling real em produção; o protótipo "Desenvolvimento progressivo do perfil" (próxima entrega) estende esse mecanismo já existente, não cria um novo |
| 10 | Integrações externas sugeridas conforme necessidade | **Parcial** — canais opcionais (WhatsApp/e-mail/calendário/Drive/DocuSign) já previstos (App Plan §19) de forma passiva; sugestão *proativa* conforme necessidade é enquadramento novo |
| 11 | Experimentar a IA antes do cadastro | **Novo** — não existe em nenhum documento anterior; a própria fundadora enquadrou como "possibilidade futura", não entrega atual |

## 5. Dependências e pendências de aprovação

- Revisão do ChatGPT (Head of AI) e alinhamento com Miguel sobre o modelo de sete dimensões da memória (ADR 0017 §2–4) — bloqueia Network Intelligence e DNA Criativo saírem de "planejado" pra "implementado".
- Motor de negociação agêntica (ADR 0015) — não aprovado, bloqueia toda capacidade operacional de booking/negociação, logo também bloqueia qualquer um dos 11 aprendizados de benchmark que dependa de execução real (import automático de oportunidades, conferência automática de contratos, continuidade operacional).
- Atualização e envio de `CONTRATO_INTEGRACAO_MIGUEL.md` a Miguel (Task #25 da sessão) — ainda pendente, é o veículo formal pra Network Intelligence entrar como pilar próprio no contrato dele.
- ~~Preços/limites definitivos de plano~~ — **resolvido em 03/12** (ver `MODELO_COMERCIAL_2026-12.md`): 3 planos individuais + Agências, preços fixados, catálogo por plano definido como matriz auditável. **Modelo financeiro completo entregue em 03/12** (23 componentes de custo, fontes citadas — `MODELO_COMERCIAL_2026-12.md` §5): a meta de margem de 65% só se confirma no Básico (65,1%); Pro/Elite simulam ~51-52% nesse cenário, não demonstrado contra telemetria real. **Auditoria de código real (Frente 3, 03/12) recalculou com o preço de IA efetivamente configurado (mais barato que o assumido): 71,9%/57,3%/57,0%** — ver `MODELO_COMERCIAL_2026-12.md` §5.2. Nenhum dos dois cenários é telemetria real. Segue pendente só a parte quantitativa (limites exatos de mensagens/colaboradores/prospecções/etc.), explicitamente adiada até medição real de custo — não é uma lacuna, é uma sequência deliberada.
- Taxas DocuSign e regra de contagem de uso razoável — seguem como pendência comercial aberta (Anexo C do App Plan original).

## 6. O que isto não é

Não aprova nenhum dos itens acima pra implementação, migration, merge ou deploy — reconciliação documental, como a fundadora explicitou. Não resolve nenhuma das pendências listadas na seção 5; só as torna visíveis num único lugar.
