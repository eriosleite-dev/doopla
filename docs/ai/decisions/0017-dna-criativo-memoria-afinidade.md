# ADR 0017 — DNA Criativo: memória de afinidade criativa, estética e profissional

- **Data:** 2026-12-03 (Rodada 2 no mesmo dia — seção 2 inteira revisada, seção 4 ganha matriz de elegibilidade por consumidor, seção 5 ganha itens novos de prospecção + achado sobre `hiring_needs.source`, seção 6 revisada).
- **Status:** Proposto. Esta ADR é uma extensão de taxonomia e um contrato de dados sobre a memória de profissional já desenhada (ADR 0004, ADR 0012) — não abre nenhuma capacidade operacional nova, não liga nenhuma automação, não aplica nenhuma migration. Fica pendente de revisão do ChatGPT (Head of AI) antes de qualquer schema real, conforme `docs/ai/AI_ENGINEERING_CHARTER.md` §4.
- **Rodada 2 — correção da fundadora (03/12/2026):** a Rodada 1 errou ao tratar "fatos/preferências/observações" como graus de confiança de uma mesma reivindicação. A fundadora corrigiu: são **naturezas de conhecimento distintas** — uma observação comportamental de alta confiança não é uma preferência declarada. A taxonomia da seção 2 foi redesenhada a partir dessa correção, não só reformulada.
- **Autor:** Claude Code (Principal AI Engineer), a partir de instrução direta da fundadora (03/12/2026), depois retomada e nomeada por ela mesma como "Creative DNA" dentro do pedido maior de Master Upgrade do Onboarding (mesma data).
- **Relacionado:** ADR 0004 (memória de contato/relacionamento, taxonomia de categorias pendente — ver §2 abaixo); ADR 0012 (supersessão contextual de memória, regra de artefato derivado — ver §4); ADR 0015 §3.9 (`hiring_needs.source`, caminho de prospecção ativa); `CONTRATO_INTEGRACAO_MIGUEL.md` linha 39 (`memory_item`, taxonomia de 5 categorias ainda não mapeada) e linha 44 (`recommendation`, "nunca um motor de matching próprio e paralelo"); ADR 0016 (estrelinhas/olhinhos, UX de intervenção de IA).

## 1. O que a fundadora pediu (03/12/2026, resumido)

Além de conhecer condições comerciais/operacionais de cada profissional, a Doopla precisa compreender seu universo criativo, estético, cultural e profissional: referências de inspiração (Instagram, TikTok, sites, portfólios, artistas, marcas, eventos, imagens, projetos), coletadas num momento opcional de onboarding ("O que te inspira?") e também naturalmente em conversas futuras — sempre perguntando o *motivo* da relevância quando necessário (estética, afinidade profissional, objetivo de carreira, cliente desejado, colaborador potencial). A partir disso, construir uma "representação individual e evolutiva" cobrindo nichos/subnichos, estética, posicionamento, marcas/mercados de interesse, objetivos/ambições, afinidades com outros profissionais, histórico comportamental (buscas/favoritos/conexões/contratações) e feedback sobre recomendações — combinando declaração explícita, memória, análise semântica, referências visuais autorizadas e sinais comportamentais, **nunca tratando inferência como fato confirmado**. Aplicação prática: personalizar comunidade, melhorar matching entre profissionais, recomendar colaboradores, identificar clientes potenciais e prospectar ativamente (ex.: um DJ pedindo um fotógrafo — a Doopla deve entender que estilo de profissional combina com o universo dele e com a necessidade do projeto). Arquitetura: integrar à memória individual, Network Intelligence, Career Intelligence, Booking Ativo e busca/recomendação existentes — **"não criar um motor isolado"**. Avaliar embeddings semânticos/multimodais, ranking personalizado, aprendizado progressivo por feedback. Validar limites de acesso a plataformas externas (permissões, privacidade, direitos sobre material). Profissional pode corrigir/excluir/atualizar a qualquer momento; nada privado publica automaticamente. Premissa central: o algoritmo deve evoluir com a carreira da pessoa, objetivo é gerar conexões/contratações/oportunidades reais, nunca maximizar tempo de tela ou engajamento artificial.

## 2. Onde isto entra na arquitetura real — extensão, não motor novo

A auditoria do código (feita antes de escrever esta ADR, não por suposição) encontrou exatamente o que a fundadora pediu para não duplicar:

- **`src/lib/intelligence/learning/memory-policy.ts`** (caminho corrigido nesta rodada — a Rodada 1 e o contrato com Miguel citavam o caminho errado) já modela `ProfessionalMemory{professional_id, kind, value, evidence, confidence, status}` com ciclo de vida `proposeMemory → reviewMemory(approved/rejected) → revokeMemory` (soft-revoke, trilha auditável mantida). `MemoryKind` hoje: `communication_style`, `operational_preference`, `commercial_preference` (+ `commercial_restriction`, proposto e ainda não implementado).
- **Correção de evidência (Rodada 2):** a Rodada 1 desta ADR afirmou "zero wiring em runtime"; o contrato com Miguel afirmou "7 arquivos reais do runtime importam". **As duas estavam imprecisas.** Verificação direta: 4 arquivos reais importam (`preference-recognizer.ts`, `get-professional-learned-preferences.ts`, `memory-confirmation-flow.ts`, `professional-memories.ts` — os outros citados antes eram 2 testes + 4 arquivos que só *mencionam* "memory-policy.ts" em comentário, nunca importam). `memory-confirmation-flow.ts` é chamado **de verdade, incondicionalmente, em tráfego real** — `src/lib/runtime/pipeline.ts:351`, dentro de `processInboundEvent`, alcançável a partir de pontos de entrada reais (`professional-reply-action.ts`, `whatsapp-outreach-action.ts`, `beta-integration/trigger.ts`), gated só por uma condição de runtime genuína (`event.authorType === 'professional' && conversation.conversation_type === 'professional_self'`) — **isto não é código morto**. Mas o primeiro passo dentro dele lê `app_settings.professional_memory_confirmation_enabled` (migration 0125, única migration que toca essa chave, valor `'false'` e nunca alterado) e retorna sem escrever nada. **Formulação correta, sem arredondar pra nenhum dos dois extremos: ligado e executando em tráfego real, mas vira no-op antes de qualquer escrita, porque o flag que o liberaria está desligado.** Nenhuma migration de `professional_memories` existe (confirmado — isto sim as duas versões anteriores já acertavam).
- **ADR 0012** já resolve supersessão (comparação por `kind`+`subjectKey`+`aspect`, quatro desfechos — `coexist`/`supersede_candidate`/`ambiguous→clarify_aspect_difference` — versionamento otimista, 42 testes passando, também não ligado em produção).
- **`CONTRATO_INTEGRACAO_MIGUEL.md` linha 39** já registra que a fundadora pediu uma taxonomia de 5 categorias (preferências / fatos / observações / contatos / autorizações) para a memória, e que **ela ainda não foi mapeada 1:1 contra o `MemoryKind` que existe no código** — essa pendência é anterior a este pedido de DNA Criativo, não foi criada por ele.

**Correção da fundadora sobre a Rodada 1 desta ADR:** a Rodada 1 tratava "preferências/fatos/observações" como graus de confiança de uma mesma reivindicação. **Está errado, e ela corrigiu com um contraexemplo que não tem resposta**: uma observação comportamental pode ter confiança altíssima (20 negociações seguidas aceitando desconto de até 10%) sem nunca ter sido uma preferência declarada (o profissional pode nem saber que faz isso, ou discordar se perguntado). Confiança mede *o quanto a reivindicação é provavelmente verdadeira*; natureza mede *que tipo de conhecimento ela é* — são eixos ortogonais, nunca o mesmo eixo em escalas diferentes.

**Modelo revisado — sete dimensões independentes, não cinco categorias achatadas:**

| # | Dimensão | Campo | Valores / forma |
|---|---|---|---|
| 1 | **Natureza da informação** | `nature` (novo) | `declared_fact` (o profissional afirmou algo factual sobre si) · `declared_preference` (o profissional afirmou o que prefere/quer) · `behavioral_observation` (a Doopla observou um padrão real de comportamento) · `model_inference` (a Doopla interpretou/inferiu algo a partir de texto ou referência, sem o profissional ter declarado nem um padrão comportamental confirmar) |
| 2 | **Domínio ou assunto** | `kind` (existente) | `communication_style`, `operational_preference`, `commercial_preference`, `commercial_restriction` (ADR 0004) + as 4 novas desta ADR (seção 3) |
| 3 | **Origem e evidência** | `evidence` (existente) | De onde veio (etapa de onboarding, mensagem de conversa, análise de uma referência) — estruturado, não texto livre solto |
| 4 | **Grau de confiança** | `confidence` (existente) | 0–1, **independente de `nature`** — uma `behavioral_observation` e uma `declared_preference` podem ter a mesma confiança sem serem a mesma coisa |
| 5 | **Estado de confirmação** | `status` (existente) | `proposed` / `confirmed` / `rejected` / `superseded` / `expired` / `revoked` |
| 6 | **Escopo e validade temporal** | `scope` + `valid_from`/`review_by` (novo) | A que contexto isto se aplica (ex.: "só pra bookings de casamento", ou global) e até quando continua válido sem precisar reconfirmação — uma ambição de carreira de 2024 não é automaticamente verdade em 2026 |
| 7 | **Permissões de uso e visibilidade** | `usage_scope` (novo) | `internal_ranking_only` (padrão/mais restritivo) · `visible_to_professional` (pode ser mostrado de volta pro próprio profissional) · `visible_to_other_professionals` (pode alimentar uma apresentação de afinidade pra outro profissional) · `public_profile` (só com confirmação explícita — nunca o padrão) |

As outras duas partes do pedido original de 5 categorias continuam resolvidas como a Rodada 1 já propunha, sem mudança — a correção foi só sobre fatos/preferências/observações:

| Pedido original | Onde mora |
|---|---|
| "Autorizações" | Nunca memória — configuração de política determinística (Nível 2 do charter, "Autonomia da representante" no Master Upgrade do Onboarding). |
| "Contatos" | Entidade própria de CRM/rede profissional (`CONTRATO_INTEGRACAO_MIGUEL.md` linha 29, `client`) — nunca `MemoryKind`. |

Isto fecha a pendência da linha 39 do contrato com Miguel sem inventar uma sexta categoria: as 5 que a fundadora pediu originalmente decompõem em **sete dimensões ortogonais aplicadas a toda reivindicação** (não cinco valores de um mesmo enum) mais duas coisas que nunca eram memória.

## 3. Extensão de `MemoryKind` proposta

```
communication_style        (existente)
operational_preference     (existente)
commercial_preference      (existente)
commercial_restriction      (proposto, ADR 0004 — Nível 2)
+ creative_reference         — uma referência concreta (perfil, link, artista, marca, evento, imagem) e o motivo declarado de relevância
+ aesthetic_positioning       — como o profissional se descreve/posiciona esteticamente (nicho, subnicho, estilo)
+ career_ambition             — trabalhos/clientes/mercados/territórios desejados, tipos de oportunidade buscados, o que prefere recusar
+ professional_affinity       — afinidade declarada ou observada com outro profissional/colaborador (nunca pública automaticamente)
```

Todas as quatro são **Nível 1 por natureza, sem exceção**: sinal de ranking/matching/personalização, nunca autorização. Isto precisa ficar explícito no código (não só nesta ADR) porque é exatamente o tipo de linha que, mal desenhada, vira uma falsa sensação de permissão — ex.: "o profissional afirmou preferir clientes de luxo" não autoriza a Doopla a recusar automaticamente uma proposta fora desse perfil; é contexto para *sugerir* priorização, nunca para decidir sozinha (charter §2.2: "contexto não é permissão").

`evidence` para estas kinds deve registrar a origem (declaração explícita no onboarding, mensagem em conversa, inferência semântica sobre uma referência) e, quando aplicável, a pergunta de motivo que a Doopla fez ("o que você gosta nessa referência?") e a resposta — sem isso, uma referência vira um link solto sem saber se é inspiração estética, afinidade profissional ou cliente desejado (distinção que a fundadora pediu explicitamente).

## 4. Artefato derivado ("representação individual e evolutiva") — staleness + elegibilidade por consumidor

A "representação individual e evolutiva do universo de cada profissional" que a fundadora pede não deve ser uma segunda cópia de perfil mantida em paralelo — deve ser uma **view computada** sobre as reivindicações ativas em `ProfessionalMemory`, nunca uma tabela própria que alguém esquece de invalidar. A ADR 0012 §6.5 já cobre o risco de staleness para qualquer artefato derivado: precisa carregar `source_memory_id` + versão de cada reivindicação usada, e ser tratada como obsoleta assim que a fonte for revogada ou superada. Se isto virar um cache por custo de computação (embeddings, por exemplo — seção 6), o cache precisa da mesma invalidação.

**Correção da fundadora (Rodada 2):** "filtrar por status não revogado/superado" não é suficiente — isso só elimina os dois extremos óbvios, mas não decide se um `proposed` (ainda não confirmado) pode alimentar uma recomendação real. Precisa de uma matriz explícita, por tipo de consumidor, não uma regra única:

| Consumidor | `status` elegível | `usage_scope` mínimo exigido |
|---|---|---|
| Sinal de ranking/matching interno (nunca visível a ninguém diretamente) | **Só `confirmed`** | `internal_ranking_only` ou mais permissivo |
| Mostrado de volta ao próprio profissional pra confirmar/corrigir | `proposed` + `confirmed` | `visible_to_professional` ou mais permissivo |
| Sugestão espontânea da IA (olhinhos) perguntando o motivo/confirmando uma referência | **Só `proposed`**, e nunca repetir uma pergunta cujo `subjectKey`/`aspect` já foi `rejected` (mesma lógica de supersessão da ADR 0012) | `visible_to_professional` |
| Base de uma apresentação de afinidade pra OUTRO profissional (ex.: sugerir um colaborador) | **Só `confirmed`** | **Exige `visible_to_other_professionals` explícito** — `confirmed` sozinho nunca é suficiente aqui |
| Perfil público | **Só `confirmed`** | **Exige `public_profile` explícito** — o gate mais restritivo dos dois, nunca o padrão |

`rejected`/`superseded`/`expired`/`revoked` nunca são elegíveis para nenhum consumidor além de auditoria/histórico. Isto é o que impede uma inferência não confirmada (ou já rejeitada pelo profissional) de ser tratada como fato em qualquer recomendação ou decisão real — exatamente a lacuna que a fundadora apontou.

## 5. Prospecção ativa — achado importante, sem checklist pré-existente

A tarefa pendente da sessão ("Revisar ADR 0004: checklist pré-expansão de prospecção ativa") pressupõe que existe um checklist já registrado em ADR 0004. **Não existe** — busquei o documento inteiro (96KB) e prospecção ativa não aparece nele nenhuma vez. O que ADR 0004 cobre, e que é pré-requisito real de qualquer prospecção (ativa ou não), é a arquitetura de opt-in/consentimento/blocklist de outreach já desenhada lá.

**Checklist derivado (Rodada 1), ampliado pela fundadora (Rodada 2) com os itens 6–12:**
1. Autorização explícita e granular de "prospecção ativa" como uma das permissões separadas da seção 8 do onboarding — nunca inferida de um sinal comportamental ou de uma afinidade declarada.
2. Toda identificação de marca/evento/agência/projeto compatível usa só informação pública e verificável (perfil/site/página oficial) — nunca contato privado nem dado de terceiro sem base legal. **Informação pública não significa autorização automática para contatar alguém** — são duas perguntas diferentes, confirmadas separadamente.
3. Mesmo respeito a blocklist/opt-out que outreach de contato já tem na ADR 0004, estendido a quem a Doopla tenta prospectar em nome do profissional.
4. Nenhum envio de mensagem real a uma marca/agência sem o mesmo gate de revisão humana que já existe para outreach (`resolveRequiresProfessionalReviewBeforeSend`), até haver evidência de qualidade suficiente para relaxar.
5. Validação de origem e atualidade de cada oportunidade antes de agir sobre ela — um lead identificado há 3 meses não é tratado como atual sem reconfirmação.
6. Verificação de consentimento e elegibilidade do canal de contato específico (um canal pode estar liberado e outro não, pra o mesmo destinatário).
7. Limites de frequência e prevenção de contato repetido ao mesmo destinatário — mesmo across diferentes profissionais que a Doopla representa.
8. **Revalidação da permissão imediatamente antes de cada envio** — não só no momento em que a autorização foi concedida. Uma permissão pode ser revogada entre a autorização inicial e o envio de verdade (ver seção 2 do Master Upgrade do Onboarding — "revogável inclusive para ações enfileiradas").
9. Registro de resultado e feedback de cada tentativa de prospecção, alimentando a mesma trilha auditável de memória (nunca descartado depois do envio).
10. **Três estados sempre distintos, nunca conflados em um só:** oportunidade identificada (hipótese da inteligência, nenhum contato feito) → prospecção autorizada (profissional ou configuração padrão liberou o contato específico) → negociação efetivamente iniciada (houve resposta/interesse real do outro lado).

**Achado novo (Rodada 2) — `hiring_needs.source='active_prospecting'` como único caminho pode criar demanda fictícia:** a fundadora apontou um problema real no desenho da ADR 0015 §3.9: hoje, no momento em que o Booking Ativo *identifica* uma oportunidade, o desenho já cria uma `hiring_need` — uma tabela cujo próprio nome significa "uma marca/cliente precisa contratar alguém". Mas na identificação não existe nenhuma demanda real ainda, só uma hipótese da inteligência. Criar a `hiring_need` nesse momento é exatamente "criar demanda de contratação fictícia" — um registro no banco afirmando que algo existe antes de ser confirmado.

**Recomendação:** o item 10 acima (três estados) precisa de uma entidade PRÉ-`hiring_need` — um "lead de prospecção" leve, sem FK pra `hiring_projects`, que só é promovido a `hiring_need` real quando o terceiro estado é atingido (interesse confirmado do outro lado, não só identificação). Isto é uma correção à ADR 0015 §3.9, não desta ADR — registro aqui como achado, pendente de uma Rodada 4 formal da ADR 0015 antes de qualquer schema, já que ADR 0015 é um documento com histórico de rodadas próprio e não deveria ser reaberto silenciosamente por uma ADR diferente.

## 6. Abordagem técnica (embeddings, ranking, aprendizado) — revisado com a correção da fundadora

**Correção da fundadora (Rodada 2):** aprova começar só com texto, mas multimodal não pode ficar "adiado indefinidamente" — precisa ser **requisito formal da arquitetura futura**, registrado como tal, não uma possibilidade vaga. Também corrige o enquadramento de aprendizado: nem tudo que é "aprender com feedback" precisa esperar a Fase 4 do charter — só o aprendizado GLOBAL (retreinar/realinhar o modelo pra todos os profissionais) precisa desse rigor. Atualizar uma preferência JÁ CONFIRMADA de UM profissional específico, com segurança, é uma operação Fase 1 comum (propor → confirmar), não uma mudança de modelo.

- **Fase imediata — só texto.** Embeddings semânticos de `value`+`evidence` das 4 novas `kind`, mesmo provedor já em uso pra classificação. Multimodal (imagem, áudio, portfólio) fica fora desta fase por custo/latência/direitos autorais sobre material de terceiros — mas entra como **requisito formal, não possibilidade**: qualquer desenho futuro de embeddings precisa prever o campo de tipo de mídia e a trilha de autorização de direitos desde já, mesmo sem implementar o processamento multimodal ainda, pra não exigir uma reescrita de schema depois.
- **Ranking personalizado só depois do motor de busca real de `/encontrar` existir** — nunca um motor de matching próprio e paralelo (linha 44 do contrato com Miguel). DNA Criativo produz *sinal*; o motor de recomendação consome.
- **Personalização individual vs. aprendizado global — dois mecanismos diferentes, não um:**
  - **Individual (pode avançar sem esperar Fase 4):** feedback do próprio profissional sobre uma recomendação vira uma nova reivindicação em `ProfessionalMemory` (`proposed` → `confirmed` pelo próprio profissional, ou `behavioral_observation` de alta confiança após padrão repetido) — melhora a experiência *daquele* profissional assim que confirmada, mesmo fluxo propor/confirmar já desenhado, nenhuma mudança de modelo envolvida.
  - **Global (Fase 4 do charter, sem exceção):** qualquer coisa que mude o modelo, os pesos, ou o comportamento-padrão pra TODOS os profissionais — medir, agrupar, propor, testar contra held-out, lançar atrás de flag. Nunca pula essa etapa, mesmo que a personalização individual já esteja liberada.
- **Precedência quando há divergência:** o contexto específico de UMA contratação (data, evento, cliente, necessidade declarada naquele momento) sempre prevalece sobre afinidade ou hábito geral do profissional quando os dois sugerem coisas diferentes — uma afinidade geral é um prior, nunca uma regra que ignora o caso concreto na frente.
- **Entregável formal:** este motor (ranking + personalização + aprendizado) é, nas palavras da fundadora, um entregável a alinhar formalmente com o CTO e com Miguel, incluindo critérios de aceitação e testes demonstráveis — não uma implementação que eu proponho e já construo. O que esta ADR fixa é o CONTRATO DE DADOS que esse motor vai consumir (seções 2–4), não o motor em si.

**Correção da fundadora (Rodada 3, sobre o protótipo de onboarding, 03/12):** a compreensão contextual definitiva precisa interpretar negação, intenção, preferência e objetivo — não só palavra-chave. Registrado formalmente aqui como requisito da inteligência alinhada com o CTO, não resolvido no protótipo (que usa só uma heurística de substring, deliberadamente rotulada como prévia visual, nunca mecanismo definitivo paralelo — ver comentário em `looksLikeAmbition` no protótipo).

- **Interpretação precisa, mesmo na fase só-texto:** o mesmo texto livre pode significar o oposto dependendo de negação ("quero tocar em festivais" vs. "não quero mais tocar em festivais"), de tempo verbal/intenção ("já toco" vs. "um dia gostaria de tocar") ou de preferência condicional ("prefiro eventos menores, mas topo um festival grande se o cachê compensar"). Busca de palavra-chave/substring NÃO diferencia esses casos — é um requisito de compreensão semântica real desde a Fase 1 (classificação de texto livre em `ProfessionalMemory`), não uma evolução futura opcional. Critério de aceitação mínimo pra essa peça do motor: um conjunto de frases com negação/condicional/tempo verbal variado precisa classificar `nature`/`value` corretamente antes de qualquer `kind` nova (seção 3) ser considerada pronta pra uso real.
- **Correção natural de interpretação errada:** quando a Doopla expõe ao profissional algo que inferiu (ex.: "você já me contou que quer tocar em festivais internacionais — não preciso perguntar de novo"), a pessoa precisa poder dizer "não é bem isso" tão facilmente quanto confirmar. Isto não é um mecanismo novo — é o mesmo ciclo de vida já desenhado (`proposeMemory → reviewMemory(approved/rejected) → revokeMemory`, seção 2): a interface só precisa sempre oferecer o caminho `rejected`/correção lado a lado com o caminho de confirmação, nunca só um botão de "adicionar mais" que pressupõe que a inferência original estava certa. O protótipo de onboarding já modela essa affordance (botão "Não é bem isso — deixa eu explicar" ao lado de "Quero acrescentar mais alguma coisa"); a implementação definitiva do motor precisa preservar essa simetria sempre que expuser uma inferência, não só nesta tela.

## 7. O que isto NÃO é — dependências que continuam reais

- Não aplica nenhuma migration, não cria `professional_memories` (ainda não existe — Fase 1 do charter segue pendente de aprovação e implementação, com ou sem DNA Criativo).
- Não liga `app_settings.professional_memory_confirmation_enabled` (hoje `'false'`, único lugar que a toca é a migration 0125, nunca alterado) — a chamada que ela guarda já roda em tráfego real (seção 2), mas continua no-op até essa decisão.
- Não constrói o motor de busca/recomendação/ranking/aprendizado real — só define o contrato de dados (seções 2–4) que esse motor, quando existir como entregável formal alinhado com CTO e Miguel (seção 6), vai consumir.
- Não decide a abordagem final de embeddings/ranking — propõe uma direção (seção 6) para revisão do ChatGPT e alinhamento com Miguel.
- Não resolve a integração de prospecção ativa fim-a-fim, nem corrige a ADR 0015 §3.9 — deriva o checklist (seção 5) e registra o achado sobre `hiring_needs.source`, mas a correção do schema é uma Rodada própria da ADR 0015, não desta.
- Não tem implementação, migration ou teste próprio neste repositório — é proposta documental; nenhuma alegação de "testado localmente" se aplica a esta ADR (só a ADR 0004/0012, que têm suíte real).

## 8. Próximos passos recomendados

1. Revisão do ChatGPT (Head of AI) e alinhamento com Miguel sobre o modelo de sete dimensões (seção 2), a extensão de `MemoryKind` (seção 3) e a matriz de elegibilidade por consumidor (seção 4) — é a peça que desbloqueia tanto DNA Criativo quanto a pendência já registrada na linha 39 do contrato com Miguel.
2. Quando Fase 1 do charter (memória com aprovação controlada) for implementada, as quatro novas `kind` — e os três campos novos (`nature`, `scope`/`valid_from`/`review_by`, `usage_scope`) — entram na mesma migration de `professional_memories`, não uma tabela separada.
3. Abrir uma Rodada 4 formal da ADR 0015 especificamente para o achado da seção 5 (`hiring_needs.source` criando demanda fictícia) antes de qualquer schema de prospecção ativa.
4. A etapa "O que te inspira?" do Master Upgrade do Onboarding (`docs/master-plan/ONBOARDING_MASTER_UPGRADE_2026-12.md`) é o primeiro ponto real de coleta destes dados — a UI é trabalho de produto; o armazenamento/consumo segue as regras desta ADR.
5. `CONTRATO_INTEGRACAO_MIGUEL.md` linha 39 já atualizado nesta mesma rodada com a reconciliação de evidência e de taxonomia.

## 9. Network Intelligence — formalizado como pilar próprio (achado da fundadora, 03/12)

**Não confundir com as seções 1–8 acima.** Tudo acima é DNA Criativo — a camada de *sinal* (memória de afinidade criativa/estética/profissional por profissional). Network Intelligence é um **pilar aprovado próprio** (`DOOPLA_APP_MASTER_PLAN.md` §16 original: "Network Intelligence é pilar próprio aprovado") — o *motor* que consome esse sinal pra recomendar entre profissionais. A reconciliação de 03/12 (`RECONCILIACAO_ROADMAP_MESTRE_2026-12.md` §3) encontrou essa distinção ausente de todo documento vivo; esta seção a formaliza.

**Exemplo canônico da fundadora:** um fotógrafo que faz regularmente press kits pra DJs → sugerir esse fotógrafo a um DJ que precisa atualizar o press kit. Outros exemplos do documento original (AI Engineering Scope §9): DJ lançando EP → designer de capa; fotógrafo com trabalho editorial → stylist/maquiador; músico em turnê → profissionais locais relevantes.

**Entregáveis:**
- Fundamentar recomendação em evidência real e autorizada: portfólio público, especialidades declaradas, trabalho verificável, contexto/objetivo de quem busca. Nunca ranking fixo por par de profissão, nunca score inventado, nunca dado privado do profissional recomendado.
- Explicar toda recomendação com a evidência concreta que a gerou (nunca "a IA achou que combina" sem razão visível).
- Reusar o **mesmo serviço de busca/matching** de `/encontrar`, comunidade, contratação e Booker multiartista — nunca um terceiro motor de matching paralelo (decisão da fundadora, 02/12, já registrada na linha `recommendation` do contrato do Miguel).
- Recomendação abre o mesmo perfil e fluxo real de projeto — nunca um perfil duplicado.
- Sugestões proativas (olhinhos) podem ser privadas; nunca post público ou contato não solicitado sem autorização.
- Admin: gaps agregados de oferta/demanda (ex. "faltam fotógrafos de press kit nesta praça") sem vazar dado de usuário individual.

**Dependências (bloqueantes):**
- `/encontrar` real (motor de busca de verdade, não o catálogo demo `booking_preview_profiles`) — pré-requisito explícito, já registrado em `CHECKPOINT_0_RECONCILIACAO.md` §0.1 decisão 4.
- DNA Criativo (seções 1–8 desta ADR) como fonte de sinal — sem reivindicações `confirmed` com `usage_scope` autorizando visibilidade entre profissionais, não há o que recomendar.
- Revisão do ChatGPT (Head of AI) e alinhamento com Miguel (mesma pendência da seção 8, item 1).

**Critérios de aceitação (adaptados do cenário original, AI Engineering Scope §12):** um DJ busca referência de press kit → retorna fotógrafos especializados com evidência real (não fotógrafos genéricos); clicar leva ao mesmo perfil de sempre; contratar acontece na mesma conta/fluxo de contratação, sem registro duplicado; desligar descoberta ou revogar consentimento remove o profissional do índice de recomendação imediatamente; nenhuma recomendação com compatibilidade fabricada ou percentual inventado.

**Sequenciamento:** começar por busca/matching por especialidade (que já é dependência de `/encontrar` real); só adicionar sugestão proativa (olhinhos espontâneos) depois de validar qualidade da evidência e custo — nunca lançar proatividade antes de confirmar que a base de recomendação é sólida.

**O que isto não é:** não é uma migration, não é código novo nesta sessão, não é aprovação pra implementar — é a formalização documental do pilar, seus entregáveis, dependências e critérios de aceitação, pedida pela fundadora em 03/12.
