# ADR 0018 — Intelligence Core: Estratégia Comercial como competência compartilhada, não etapa de onboarding

- **Data:** 2026-12-08
- **Status:** PROPOSTA PENDENTE DE APROVAÇÃO. Documento/arquitetura apenas — nenhuma migration, nenhuma ferramenta de escrita, nenhum código de produção foi tocado pra escrever isto. Nada aqui deve ser implementado antes da fundadora aprovar e do ChatGPT (Head of AI) revisar. Mapeamento de "Estratégia Comercial" (e "Personalidade e Voz") contra as **seis Competências já definidas no Doopla App Master Plan original §22** — este ADR reconcilia, não inventa um conceito novo. **Rodada 2 (08/12/2026):** a fundadora aprovou a direção arquitetural conceitualmente, mas corrigiu 3 pontos da Rodada 1 — ver seção 0-B. Personalidade e Voz deixa de ser tratada como "faceta de Operational" (framing da Rodada 1, rejeitado); passa a camada transversal (seção 2-bis). `usage_scope` ganha modelo preliminar de 6 facetas (seção 4, substitui a versão anterior que só cogitava estender um enum de audiências). Isolamento bilateral simétrico (artista × contratante) registrado como invariante nova (seção 3-bis). Protótipo de Estratégia Comercial segue **não aprovado** — problema conceitual nos "contextos fixos", reconstrução em andamento (ver `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G).
- **Autor:** Claude Code (Principal AI Engineer), a pedido explícito da fundadora (08/12/2026), pra uso na revisão do ChatGPT.
- **Relacionado:** `docs/master-plan/originais/DOOPLA_APP_MASTER_PLAN.md` §21 (Doopla Control Center / painel "Intelligence Core") e §22 (Arquitetura unificada — fonte desta decisão); `docs/ai/AI_ENGINEERING_CHARTER.md` §2 regra 3 (fronteiras de tenant) e §5 Fase 1 (memória com aprendizado controlado); ADR 0004 (`commercial_restriction`, nível 2); ADR 0012 (supersessão); ADR 0015 (motor de negociação, `hirer_memories` espelhado); ADR 0017 (DNA Criativo — taxonomia `nature`/`kind`/`scope`/`usage_scope`); `CONTRATO_INTEGRACAO_MIGUEL.md` (painel "Intelligence Core" ainda parcial); `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G Protótipo 4 (histórico do protótipo de Estratégia Comercial, rodadas 1-2).

## 0. O que a fundadora pediu (08/12/2026, resumido)

Ao aprovar conceitualmente a rodada 2 do protótipo de Estratégia Comercial, ela pediu, antes de encerrar a etapa: (1) Estratégia Comercial não deve existir só como etapa do onboarding — deve ser camada permanente do **Intelligence Core**, compartilhada entre representação/bookers/equipes/agências e a inteligência de contratação do lado do contratante, respeitando isolamento de dados e permissões por parte; (2) consulta/correção pelo painel e pela conversa; (3) onboarding simples, configurações avançadas nunca barreira de entrada; (4) mínimo confidencial nunca objetivo nem acessível ao contratante; (5) alteração de autonomia respeita histórico/autorizações específicas/ações pendentes; (6) exceção/inferência da IA nunca vira preferência permanente automaticamente; (7) documentar claramente protótipo vs. backend real vs. pendente — testes do protótipo nunca confundidos com testes do motor real. Fechando: Personalidade e Voz (próximo protótipo) deve evoluir com interações reais e alimentar o mesmo Intelligence Core que Estratégia Comercial, Memória e Autonomia — nunca motores paralelos.

## 0-B. Rodada 2 (08/12/2026) — correções sobre a Rodada 1 deste ADR e sobre o protótipo

Ela revisou esta ADR e aprovou a direção arquitetural conceitualmente, mas apontou que a etapa não está encerrada:

1. **Preservar exatamente as seis competências** do Master Plan — Memory, Commercial, Hiring, Operational, Career, Network Intelligence. Nunca criar motores paralelos nem presumir que cada competência exige um agente independente (o Master Plan já dizia isso — "não obrigatoriamente seis agentes" — e a Rodada 1 deste ADR não contrariou isso, mas ela reforça o ponto explicitamente antes de qualquer trabalho futuro).
2. **Personalidade e Voz não é faceta de Operational.** É camada transversal de identidade e comunicação, consumida pelas diferentes competências e alimentada pela memória individual evolutiva (Memory). Preferências de comunicação não podem modificar permissões, autonomia ou condições comerciais automaticamente. Corrige o framing da Rodada 1 deste ADR (seção 2, linha Operational) — ver seção 2-bis.
3. **Estratégia Comercial tem um problema conceitual, não só visual.** Festivais/casamentos/moda/internacional/curadoria não podem ser contextos fixos definidos pela Doopla — são exemplos que a Rodada 1 do protótipo tratou, na prática, como categorias fixas (mesmo a documentação já dizendo "são exemplos"). O protótipo precisa distinguir serviços oferecidos, contextos de contratação, características do trabalho, localização, logística, condições comerciais, restrições e objetivos como **dimensões combináveis**, emergindo de onboarding/conversas/histórico real/sugestões — nunca presumidas, nunca virando formulário extenso.
4. **Redesenho de interface** — layout atual poluído/repetitivo/cansativo. Resumo primeiro, detalhe ao expandir; uma entrada central de conversa; proveniência/histórico só no detalhe, nunca repetidos por linha; eliminar cards vazios de categoria que não pertence à atuação do profissional; eliminar texto redundante ("valor mínimo confidencial (confidencial)"); eliminar "a Doopla já sabe negociar aqui" (conhecimento ≠ autorização); separar visualmente sugestão pendente de condição confirmada.
5. **`usage_scope` não se resolve só adicionando audiências a um enum** — precisa distinguir propriedade, leitura, escrita, finalidade de uso, compartilhamento e autorização de ações, considerando multiartista e permissões revogáveis. Ver seção 4 (reescrita).
6. **Isolamento bilateral simétrico**, não só artista→contratante: o mínimo do artista nunca é acessível à inteligência do contratante, **e o orçamento máximo confidencial do contratante nunca é acessível à inteligência do artista**. Negociação ocorre por propostas autorizadas com validação determinística de políticas e limites — nunca um vazamento cruzado em qualquer direção. Ver seção 3-bis (nova).
7. **Career Intelligence confirmado** (não mais pendência): objetivos/posicionamento alimentam Career Intelligence e podem contextualizar Commercial e Network Intelligence, sem gerar autorização comercial implícita. Ver seção 2-bis.
8. Validação: protótipo de Estratégia Comercial segue **não aprovado** até nova versão visual/funcional demonstrar pelo menos 3 perfis profissionais estruturalmente diferentes (múltiplos serviços; sem histórico comercial; um terceiro padrão de combinação) — nunca a mesma lista fixa com nomes trocados. Tudo em branch, sem merge/deploy/migration/ativação/implementação definitiva.

## 1. Isto já estava decidido — não é um conceito novo (leitura do índice antes de propor)

O Master Plan original já definia isto, **antes** de qualquer protótipo desta sessão:

- **§21 (Doopla Control Center):** o menu do painel privado já lista "Intelligence Core" como item próprio, com conteúdo definido em §22: "testes por competência, versões/baseline, regressões, evidência, latência/custo, cenário, falhas reais, severidade. Bloquear release com violação crítica de autorização, vazamento, duplicidade irreversível, compromisso indevido mesmo com nota geral alta."
- **§22 (Arquitetura unificada):** "Identidade + autorização + serviços de domínio + inteligência compartilham IDs e eventos... Uma fonte canônica por perfil, material/versão, cliente, projeto, booking, conversa, contrato/versão, pagamento, obrigação, permissão, assinatura e conexão. **Contextos privados de artista/contratante/equipe isolados.**" E, na frase que nomeia as competências: **"Memory, Commercial, Hiring, Operational, Career e Network Intelligence (não obrigatoriamente seis agentes)."**
- **Charter §2, regra 3:** "Tenant boundaries always apply... Never allow one professional's information to appear in another professional's memory or response."
- **`CONTRATO_INTEGRACAO_MIGUEL.md`:** já registra que o painel "Intelligence Core" descrito no Master Plan está só parcialmente implementado (painel de avaliação de 711 linhas existe, sem baseline/versionamento/bloqueio automático de release) — "importante não presumir que já cobre isso".

**Conclusão:** o pedido da fundadora não cria um conceito — pede pra eu parar de tratar "Estratégia Comercial" como se fosse uma tela isolada do onboarding e reconectar explicitamente com a competência **Commercial** já nomeada em §22, com as mesmas regras de isolamento que o Master Plan e o Charter já exigem pra tudo.

## 2. Mapeamento: protótipos desta sessão × competências já definidas

| Competência (Master Plan §22) | O que já existe/foi decidido | Onde este protótipo entra |
|---|---|---|
| **Commercial** | Playbook comercial (ADR 0006), `commercial_preference`/`commercial_restriction` (ADR 0004 nível 2) | **Estratégia Comercial** (este protótipo) é a superfície de interação desta competência — não uma coisa nova ao lado dela |
| **Memory** | ADR 0017 (DNA Criativo): taxonomia `nature`/`kind`/`scope`/`usage_scope`, `memory-policy.ts` real (propose/review/revoke) | Estratégia Comercial **usa** essa taxonomia pra proveniência (declarado/aprendido/sugestão/exceção) — nunca uma taxonomia paralela (já corrigido na rodada 2, ver `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G) |
| **Hiring** | ADR 0015: `hiring_needs`, `negotiations`, `negotiation_proposals`, `negotiation_events`, **`hirer_memories`** (mesmo desenho de `professional_memories`, já planejado) | É a **"inteligência de contratação do lado do contratante"** que a fundadora cita no pedido (1). Já tem memória espelhada planejada — a extensão necessária (seção 4 abaixo) é só de visibilidade/`usage_scope`, não um motor novo |
| **Network Intelligence** | Já formalizado como pilar próprio nesta sessão (ver `ROADMAP_MESTRE.md`, correção da fundadora 08/12: evolui independente da negociação) | Consome DNA Criativo como sinal; não compete com Commercial |
| **Operational** | Autonomia da representante (protótipo 2, 8 capacidades), execução de ações | Execução de ações autorizadas — **não é onde Personalidade e Voz mora** (corrigido na Rodada 2, ver §2-bis: é camada transversal, não uma faceta de Operational) |
| **Career** | Career Intelligence citado em outros documentos (`CONTRATO_INTEGRACAO_MIGUEL.md`) | **Confirmado pela fundadora (Rodada 2):** objetivos/posicionamento (campo já presente na visão geral de Estratégia Comercial) alimentam Career Intelligence e podem contextualizar Commercial e Network Intelligence — nunca geram autorização comercial implícita (conhecer um objetivo de carreira não autoriza a Doopla a agir comercialmente sobre ele) |

Reforço explícito (pedido 1 da Rodada 2, já verdadeiro desde a Rodada 1 mas repetido aqui sem ambiguidade): são **exatamente estas seis competências**, nunca uma sétima, e nenhuma delas presume um agente dedicado — "não obrigatoriamente seis agentes" (Master Plan §22, citado na íntegra na seção 1).

## 2-bis. Personalidade e Voz — camada transversal, não uma sétima competência nem faceta de uma só (correção da fundadora, Rodada 2)

A Rodada 1 deste ADR errou ao sugerir Personalidade e Voz como "provável faceta de Operational Intelligence". Corrigido: é uma **camada transversal de identidade e comunicação**, não um módulo dentro de uma competência:

- **Consumida pelas diferentes competências** — Commercial usa o tom certo ao negociar, Hiring usa o tom certo ao responder um contratante, Career usa o posicionamento declarado pra ajudar o profissional a se apresentar, Network Intelligence pode usar afinidade de estilo/tom pra recomendação. Nenhuma delas é "dona" de Personalidade e Voz — todas a leem.
- **Alimentada pela memória individual evolutiva (Memory)** — como a Doopla deveria falar por um profissional específico é aprendido progressivamente (ADR 0017: `nature`, `evidence`, `confidence`), nunca configurado uma vez e congelado.
- **Invariante explícita:** preferências de comunicação (tom, formalidade, uso de emoji, extensão de mensagem etc.) **nunca modificam permissões, autonomia ou condições comerciais automaticamente**. Tom é estilo; autonomia e condições comerciais são política e dado comercial — eixos ortogonais, mesma disciplina já aplicada em ADR 0017 (`nature` × `confidence`) a "estilo" × "autorização".
- Quando o protótipo de Personalidade e Voz for desenhado, ele precisa demonstrar esse consumo cruzado (pelo menos duas competências lendo a mesma camada de identidade/tom) — nunca uma tela isolada de "configurar personalidade" sem conexão visível com o resto.

## 3. Isolamento de dados por parte — tradução concreta do princípio já aprovado

Nenhuma regra nova aqui — é §22 ("contextos privados... isolados") e Charter regra 3 aplicados ao caso concreto de Estratégia Comercial:

| Parte | O que pode ver | O que nunca vê |
|---|---|---|
| **Artista dono** | Tudo — todos os campos, confidenciais inclusive, de todos os seus contextos | — |
| **Booker convidado** (dentro do escopo concedido pelo artista, 3 níveis já definidos nesta sessão) | O que o artista explicitamente autorizou compartilhar com aquele booker — nunca por padrão | Valores confidenciais, a menos que explicitamente liberados |
| **Equipe** (Minha equipe, Pro/Elite) | Conforme permissão individual por membro (já existe como conceito no catálogo) | Nada além do escopo concedido |
| **Agência (Doopla for Agencies, multiartista)** | Dados agregados/indicadores da operação (já existe como padrão em `CONTRATO_INTEGRACAO_MIGUEL.md`) | **Nunca** a estratégia comercial individual de um artista vazando pra outro artista da mesma agência, nem pro painel de outro artista, sem agregação apropriada |
| **Contratante (lado do booking, Hiring)** | O cachê de referência, **só quando a Commercial Intelligence decide citá-lo** durante uma negociação real | **Nunca** o valor mínimo confidencial, a política de descontos, ou qualquer campo marcado confidencial — mesmo mediado pela IA, nunca um vazamento direto |

## 3-bis. Isolamento bilateral simétrico — o contratante também tem confidencialidade própria (correção da fundadora, Rodada 2)

A tabela acima (Rodada 1) só modelava uma direção: o que o contratante nunca vê do artista. **Incompleto.** A fundadora corrigiu: a confidencialidade é **simétrica**, não uma regra de mão única:

- O **valor mínimo do artista** nunca é acessível à inteligência do lado do contratante (Hiring) — já registrado acima.
- **O orçamento máximo confidencial do contratante igualmente nunca é acessível à inteligência do lado do artista (Commercial).** Se um contratante declara internamente "posso pagar até R$12.000, mas vou abrir a conversa em R$8.000", a Commercial Intelligence do artista nunca lê esse teto — só reage às ofertas reais que chegam, exatamente como um negociador humano nunca vê a carta do outro lado.
- **Mecanismo:** a negociação acontece por **propostas autorizadas**, cada lado com sua própria política determinística de limites (o mesmo `policy-gate.ts` já citado no Charter, espelhado para `hirer_memories`/Hiring tanto quanto para `professional_memories`/Commercial) — nunca um LLM com acesso de leitura simultâneo aos dois lados confidenciais ao montar uma única resposta. Já é exatamente o desenho de ADR 0015 (`hirer_memories` como espelho de `professional_memories`, dois conjuntos de dados isolados) — este ADR só torna **explícito que a simetria é um requisito, não um acidente de nomenclatura paralela**.
- **Registrado como invariante de arquitetura, não resolvido no protótipo** (que só simula o lado do artista) — qualquer motor de negociação real precisa de testes específicos pra confirmar que nenhum prompt/contexto montado pro lado do artista jamais inclui o teto confidencial do contratante, e vice-versa.

## 4. `usage_scope` da ADR 0017 — modelo preliminar de seis facetas (reescrito, Rodada 2)

A Rodada 1 deste ADR cogitava resolver o gap só "estendendo o enum de audiências" de `usage_scope`. **A fundadora rejeitou essa solução por ser rasa demais.** Correto: controle de acesso real precisa distinguir facetas ortogonais, não um único enum:

| Faceta | Pergunta que responde | Exemplo concreto (cachê de referência de um artista) |
|---|---|---|
| **Propriedade** (`owner`) | De quem é esta informação, de verdade? | O artista — sempre, mesmo que um booker ou a agência tenha ajudado a declarar |
| **Leitura** (`read_grants`) | Quem pode ler este registro, hoje? | Artista sempre; booker/equipe/agência conforme concessão explícita e revogável; nunca outro artista da mesma agência por padrão |
| **Escrita** (`write_grants`) | Quem pode propor uma alteração a este registro? | Artista sempre; booker pode **propor** (nunca confirmar sozinho) se o artista permitiu; a própria Doopla pode propor via `model_inference`/`behavioral_observation`, nunca escrever direto |
| **Finalidade de uso** (`purpose`) | Pra que esta leitura é permitida? | Negociar um booking real ≠ treinar recomendação geral (Network Intelligence) ≠ mostrar num relatório agregado de agência — a mesma leitura pode ser permitida pra um propósito e proibida pra outro |
| **Compartilhamento** (`shared_with`) | Com quais partes isto foi explicitamente compartilhado, e desde quando? | Lista de concessões ativas, cada uma com origem/data — nunca implícito por estar "no mesmo plano" ou "na mesma agência" |
| **Autorização de ações** (`action_authorization`) | Mesmo quem pode ler/saber, está autorizado a **agir** com base nisto? | Saber o mínimo não autoriza negociar sozinho — essa é a política de autonomia (Charter §2 regra 1), uma faceta **separada** de leitura/escrita |

**Casos que este modelo precisa cobrir** (registrados como critério de aceitação da extensão real, não resolvidos aqui): relações multiartista (agência vendo indicadores agregados sem ver estratégia individual de cada artista); permissões **revogáveis** (uma concessão de leitura a um booker precisa poder ser revogada e, a partir daí, nenhuma leitura nova é permitida — coerente com a seção 8, "ação pendente de execução revalida no momento"); e o par de facetas propriedade/autorização-de-ações sendo a peça que resolve "conhecer ≠ estar autorizado" de forma estrutural, não só por convenção de prompt.

**Ainda não decido o schema exato aqui** — registro o modelo de seis facetas como a forma correta de pensar o problema, pra o ChatGPT revisar antes de qualquer tabela/coluna ser desenhada.

## 5. Consulta/correção pelo painel e pela conversa (pedido 2)

Já demonstrado no protótipo rodada 2 e arquiteturalmente genérico, não um caso especial: `openConversa(contextId)` é uma função reutilizável — o mesmo estado (`CONTEXTS`) é lido e escrito tanto pela visão geral (painel) quanto pela conversa de aprendizado. Na implementação real, isso significa: o mesmo registro de memória (`professional_memories`) é editável tanto por uma tela de configurações quanto por uma correção dita em conversa real — nunca dois caminhos de escrita divergentes.

## 6. Onboarding simples, configurações avançadas nunca barreira (pedido 3)

Reafirma princípio já estabelecido nesta sessão (protótipos 1-4): núcleo curto + configuração progressiva, nunca formulário. Nenhuma mudança de arquitetura — já é a premissa de todos os protótipos entregues.

## 7. Mínimo confidencial — invariante, nunca meta nem informação acessível ao contratante (pedido 4)

Reafirma o que já foi testado (33 testes Playwright, rodada 2): valor mínimo nunca aparece no painel externo da negociação simulada. **Registrado aqui como invariante de arquitetura pra implementação real:** a checagem de "isto é confidencial" precisa acontecer no nível de política determinística (mesmo princípio do `policy-gate.ts` já citado no Charter §3), nunca só como uma convenção de UI — um LLM nunca deve ter acesso de leitura ao campo confidencial dentro do contexto que gera a mensagem pro contratante.

## 8. Autonomia respeita histórico, autorizações específicas e ações pendentes (pedido 5)

Já demonstrado no protótipo (Cenário 5): uma decisão já resolvida nunca é reescrita quando a autonomia muda depois; uma decisão **ainda não resolvida** ("ação pendente de execução") passa a refletir a configuração vigente no momento em que é efetivamente resolvida, nunca a de quando apareceu na tela. **Registrado como requisito de implementação definitiva** (mesmo princípio já usado em Materiais Profissionais e em ADR 0017 §5 item 8 — "revalidação da permissão imediatamente antes de cada envio, não só no momento em que a autorização foi concedida"): uma ação enfileirada que ainda não executou precisa reconsultar a autorização vigente no momento da execução, nunca confiar numa autorização lida no momento em que foi enfileirada.

## 9. Exceção/inferência nunca vira preferência permanente automaticamente (pedido 6)

Já demonstrado (Cenário 4 do protótipo — `addException()` grava um registro de histórico à parte, nunca sobrescreve o campo permanente). Mapeia diretamente pra dimensão 6 da ADR 0017 (`scope`): uma `behavioral_observation` ou uma exceção pontual tem `scope` limitado àquela negociação específica; um `commercial_restriction` permanente (o mínimo) só muda por ação explícita e deliberada do profissional, nunca por inferência automática repetida.

## 9-bis. Contextos não são categorias fixas — correção estrutural do protótipo (Rodada 2)

A Rodada 1 do protótipo modelou "Festivais/Casamentos/Eventos de moda/Trabalhos internacionais/Curadoria musical" como 5 cards fixos de topo — mesmo a documentação já dizendo "são exemplos, não categorias". **A UI contradizia o próprio texto.** Correção de modelo de dados, não só de redação:

- **Unidade primária passa a ser o serviço oferecido** (o que o profissional faz: "Set de DJ", "Curadoria de playlist", "Palestra corporativa"), não um "contexto de evento".
- **Cada serviço pode ter N perfis comerciais**, cada perfil sendo uma combinação de dimensões — tipo de contratação/cliente, localização, logística — com suas próprias condições comerciais (cachê de referência, mínimo, sinal, despesas, descontos). Duas combinações do mesmo serviço podem ter condições diferentes e até conflitantes (ex.: palestra nacional × palestra internacional), e isso é esperado, não um bug.
- **Nada é pré-populado.** Serviços e perfis comerciais emergem de onboarding, conversas, histórico real de trabalho, ou sugestão contextualizada da própria inteligência (com confirmação) — nunca uma lista de categorias que a Doopla decide que existem antes de qualquer evidência.
- **Restrições e objetivos** que não pertencem a um serviço específico (cancelamento/reagendamento, direitos de imagem, objetivos de carreira) continuam existindo em separado, não dentro de cada perfil comercial.
- Dois profissionais de categorias diferentes nunca têm a mesma estrutura por coincidência de nomenclatura — a prova de que isto não é só "trocar nomes numa lista fixa" é demonstrar profissionais com números de serviços, perfis e combinações genuinamente diferentes (critério de validação da fundadora, seção 0-B item 8).

## 10. O que está demonstrado no protótipo × o que já existe no backend real × o que depende de implementação (pedido 7)

| Item | Protótipo (HTML, `estrategia-comercial-prototype.html`) | Backend real hoje | Depende de |
|---|---|---|---|
| Serviços × perfis comerciais combináveis, proveniência | Reconstrução em andamento (Rodada 2 — substitui os 5 contextos fixos da Rodada 1) | **Não existe** — zero tabela de serviço/perfil comercial | Schema novo (`professional_service` + `commercial_profile` combinando dimensões, ou extensão de `professional_memories` com `kind: commercial_preference/commercial_restriction` + `scope` combinável, não um enum fixo de contexto) |
| Isolamento bilateral simétrico (artista × contratante) | Não demonstrado — protótipo simula só o lado do artista | Parcial — `hirer_memories` planejado (ADR 0015) mas não implementado | Motor de negociação real com os dois lados isolados (seção 3-bis) |
| Aprendizado via conversa (chips) | Demonstrado, heurística fixa de UI | `memory-policy.ts` **existe e roda em produção** (ADR 0017, confirmado por auditoria de código), mas com o flag `professional_memory_confirmation_enabled = false` — vira no-op antes de escrever | Ativar o flag + conectar o fluxo de conversa real ao `proposeMemory`/`reviewMemory` já existente |
| Negociação com múltiplos fatores, contraproposta inteligente | Demonstrado, lógica simulada e fixa (números hardcoded) | **Não existe** — ADR 0015 ainda é proposta, 0 ferramentas de escrita de negociação em produção | Motor de negociação real (ADR 0015), nunca a heurística do protótipo tratada como mecanismo definitivo |
| Exceção pontual sem sobrescrever regra permanente | Demonstrado, histórico só em memória JS (perdido ao recarregar a página) | Parcial — ADR 0012 (supersessão) já resolve o conceito geral de versionamento/conflito de memória, reaproveitável aqui | Aplicar ADR 0012 ao `kind: commercial_restriction` especificamente |
| Autonomia não reescreve histórico | Demonstrado, em memória JS | Autonomia é política determinística (Charter), não implementada para cachês ainda | Motor de negociação (ADR 0015) + política de autonomia aplicada a ele |
| Isolamento booker/equipe/agência/contratante | **Não demonstrado no protótipo** — fora de escopo de uma simulação de tela única | RLS/tenant boundaries já é regra do Charter pra todo o sistema | Aplicar ao schema novo quando ele existir; `usage_scope` estendido (seção 4) |

**Nenhum teste Playwright deste protótipo testa o motor de negociação real — todos testam exclusivamente a simulação de interface.** Isto está registrado também no cabeçalho do arquivo de teste (`test_estrategia_comercial_prototype.js`), não só aqui.

## 11. Testes

Nenhum teste de produção é afetado — isto é documento de arquitetura, zero código tocado. Critério de aceitação deste ADR: a fundadora e o ChatGPT concordarem com o mapeamento da seção 2 (inclusive a pendência explícita sobre Personalidade e Voz) antes de qualquer schema novo ser desenhado.

## 12. Riscos

- **Risco de over-engineering:** tentar desenhar o schema compartilhado completo antes de Personalidade e Voz existir como protótipo pode produzir um modelo errado por falta de um segundo caso de uso real. **Mitigação:** este ADR só registra o mapeamento e os gaps — nenhum schema é proposto aqui.
- **Risco de vazamento de dados confidenciais entre partes** se a extensão de `usage_scope` (seção 4) não for revisada com cuidado antes da implementação real. **Mitigação:** marcado explicitamente como gap aberto, não como decisão — não implementar até revisão do ChatGPT.

## 13. Rollback

Documento apenas — não há o que reverter em produção. Se o mapeamento da seção 2 for rejeitado ou corrigido, este ADR é revisado em rodada própria, mesmo padrão das ADRs 0015/0017.

## 14. Próximos passos

1. Enviar este ADR (Rodada 2) pra revisão do ChatGPT (Head of AI) — mapeamento das seis competências, modelo preliminar de seis facetas de `usage_scope`, isolamento bilateral simétrico.
2. Reconstruir o protótipo de Estratégia Comercial em torno de serviços × perfis comerciais combináveis (seção 9-bis), demonstrando pelo menos 3 perfis profissionais estruturalmente diferentes — **critério de validação explícito da fundadora, não cumprido pela Rodada 1**.
3. Protótipo de Estratégia Comercial continua **não aprovado** até a fundadora validar a versão reconstruída — este ADR não antecipa essa aprovação.
4. Quando Personalidade e Voz for desenhado, demonstrar o consumo transversal (seção 2-bis) por pelo menos duas competências, usando o mesmo princípio desta ADR (reconciliar com competências já nomeadas, nunca presumir uma nova) antes de propor telas.
