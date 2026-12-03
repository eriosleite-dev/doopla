# ADR 0016 — Princípio permanente de produto: a inteligência reduz interface manual

- **Data:** 2026-12-02 (atualizado no mesmo dia — seção 8, rodada 2: estrelinhas vs. olhinhos; seção 9, rodada 3: layout desktop full-bleed + qualidade da sugestão contextual)
- **Status:** Proposto. É a generalização, pra toda a plataforma, de um critério que a fundadora já aprovou formalmente num escopo menor (ADR 0014 §6, 01/12/2026 — distinção consultiva/operacional). Por isso as mudanças de UI descritas nas seções 4 e 8 já foram aplicadas nesta rodada: elas só aplicam um critério já aprovado a um novo lugar da interface, não inauguram um critério novo. O registro formal deste princípio como documento permanente, e qualquer expansão de capacidade operacional da IA (ADR 0015), seguem precisando de revisão do ChatGPT (Head of AI) antes de implementação, conforme `docs/ai/AI_ENGINEERING_CHARTER.md` §4.
- **Autor:** Claude Code (Principal AI Engineer), a partir de instrução direta da fundadora (02/12/2026).
- **Relacionado:** ADR 0014 (distinção consultiva/operacional, §6 — este ADR generaliza esse critério); ADR 0015 (motor de negociação — é onde a camada "operacional" deste princípio é desenhada); `docs/ai/AI_ENGINEERING_CHARTER.md` (Fase 1–3).

## 1. O que a fundadora pediu (02/12/2026, verbatim resumido)

> "Quero estabelecer uma premissa global de UX para toda a Doopla: a inteligência deve tornar a experiência intuitiva, reduzindo a quantidade de botões, comandos e etapas manuais."

Com um exemplo concreto (descoberta de talentos): em vez de uma ferramenta manual de comparação, a Doopla deve entender o contexto da busca, identificar os favoritos relevantes, e sugerir naturalmente uma análise da seleção — podendo depois recomendar talentos, consultar disponibilidade e negociar condições, sempre respeitando autorizações do usuário. Os "olhinhos" da Doopla (mascote/wordmark já usado em `.aiNote`) devem ser a assinatura visual dessas intervenções — discreta, contextual, não invasiva. Sem pop-ups repetitivos, sem sugestões desnecessárias, sem excesso de opções — "a Doopla precisa saber também quando não intervir". Aplica-se à plataforma inteira (site e app): descoberta, representação, booking, comunidade, carreira, gestão financeira.

Pedido de nomenclatura (mesma data, mensagens seguintes): evitar a palavra "comparar"/"comparação" em copy voltada pro usuário — tem conotação negativa (ranquear pessoas umas contra as outras), o oposto do tom editorial/representação que a Doopla quer passar. Termo adotado: "análise da seleção" / "analisar" (a própria fundadora já tinha usado essa formulação no pedido original, antes mesmo de marcar "comparar" como problema).

## 2. O princípio (formalizado)

**A inteligência deve substituir interface manual sempre que puder entender o contexto e agir ou sugerir com segurança — nunca adicionar botões/etapas novas quando puder, em vez disso, entender e sugerir.** Três partes, nenhuma opcional:

1. **Redução real, não cosmética.** Não é "esconder o botão atrás de um menu" — é a IA assumir o papel que o botão manual cumpria (entender contexto, decidir relevância, sugerir a ação certa na hora certa), eliminando a etapa manual de verdade.
2. **Os "olhinhos" como assinatura visual única.** Toda intervenção proativa da IA (não solicitada diretamente pelo usuário) usa a mesma assinatura visual discreta — o par de olhos já implementado em `.aiNote` — nunca um modal, toast ou badge genérico. Um único padrão visual, reconhecível, em toda a plataforma.
3. **Saber quando NÃO intervir é parte do critério, não uma exceção.** Sem pop-up repetitivo, sem sugestão sem contexto real, sem gatilho em toda ação do usuário. Uma intervenção só aparece quando há contexto concreto o suficiente pra ser útil (ver critério de corte já estabelecido na ADR 0014 §6, reaproveitado aqui: "só dispara quando há contexto real suficiente... nunca em toda busca").

**Isto generaliza, não substitui, a distinção já aprovada na ADR 0014 §6:**

- **Consultiva** (pode avançar sem depender de nova arquitetura): ler e interpretar dado já existente e autorizado — busca inteligente, interpretação de linguagem natural, explicação de relevância, sugestões contextuais, "análise da seleção". Critério de corte continua o mesmo: reversível/inofensivo por natureza.
- **Operacional** (depende da arquitetura da ADR 0015, ainda não aprovada): consulta ativa de disponibilidade, contato com artistas/profissionais, negociação, confirmação de ações, qualquer coisa que mude estado do mundo real. Continua exigindo ferramentas de escrita, autorização e rastro de auditoria que hoje não existem (registro de ferramentas em `src/lib/intelligence/tools/` só tem leitura).

A diferença deste ADR pro 0014 §6 é só o escopo: lá era "pro contratante, na descoberta de talentos". Aqui é "em qualquer lugar da plataforma, pra qualquer perfil de usuário (contratante, profissional representado, e os próximos pilares — comunidade, carreira, financeiro)". O critério de corte (consultiva vs. operacional) e a disciplina de nunca prometer uma ação operacional que não existe (charter §2.5: "nunca invente... ações autorizadas") não mudam — só passam a valer como regra permanente de produto, não só desta feature.

## 3. Por que isto não é uma mudança arquitetural nova, e por que ainda assim vira ADR

As mudanças de UI da seção 4 abaixo (remover um botão manual, trocar por uma sugestão de texto discreta) são aplicação direta de um critério já aprovado — não precisam esperar revisão do ChatGPT pra serem feitas, porque não abrem nenhuma capacidade operacional nova, nenhuma ferramenta de escrita, nenhum dado novo. Viram ADR porque (a) o charter pede registro versionado de decisões de produto/IA que vão orientar trabalho futuro (§4, "qualquer nova decisão arquitetural"), e (b) formalizar isto como **princípio permanente** (não só "o que fizemos no perfil de descoberta") é, por definição, uma decisão que toda feature de IA futura vai precisar respeitar — exatamente o tipo de coisa que não pode viver só na memória de uma conversa.

## 4. Aplicação concreta nesta rodada (`/encontrar`, já implementado)

1. **Removido:** botão manual "Adicionar à comparação" do perfil individual de um artista (estava sempre desativado, atrás de `disabled`/"Em desenvolvimento" — nunca funcionou de verdade). Interface do perfil individual agora é só coração (favoritar), compartilhar e o CTA vermelho "Solicitar proposta" — nada mais, conforme pedido.
2. **Removido:** botão manual "Comparar talentos" da lista de talentos salvos (mesmo padrão, mesmo estado sempre-desativado).
3. **Adicionado, no lugar do botão da lista de salvos:** uma sugestão discreta da IA (mesma assinatura visual dos olhinhos de `.aiNote`), que aparece **só** quando há 2 ou mais talentos favoritados — nunca em outro momento. Texto atual: "Você favoritou {N} talentos. Em breve a Doopla vai poder analisar esses perfis e sugerir os mais indicados pra essa contratação." Sem botão, sem clique, sem ação executável — é só o aviso de que a capacidade existe/vai existir, igual ao padrão já usado em `simulateConsult` pro CTA de "Solicitar proposta" (nunca finge que uma consulta/negociação aconteceu).
4. **Terminologia:** nenhuma copy voltada pro usuário usa mais "comparar"/"comparação" — usa "analisar"/"análise da seleção". O nome técnico da ferramenta já implementada (`compare_public_profiles`, `src/lib/intelligence/consultive/compare-public-profiles.ts`, testada, 6 testes passando) não muda — é código, ninguém vê esse nome.

## 5. O que isto NÃO é — dependências que continuam reais

- **Não liga a ferramenta `compare_public_profiles` a nada ainda.** Essa ferramenta lê perfil público real (por `slug`, tabela `artist_profiles`/`profiles`) — o catálogo de `/encontrar` hoje é 100% fictício (`booking_preview_profiles`, sem `slug`), e não existe nenhum invocador (agente/endpoint) chamando essa ferramenta ainda. Prometer "a IA compara seus favoritos" com um botão clicável, hoje, seria fingir uma integração que não existe — por isso a sugestão desta rodada é só texto informativo, sem ação.
- **Não constrói nenhuma interface conversacional.** O pedido da fundadora menciona "o usuário também poderá solicitar essa análise diretamente na conversa com a Doopla" — não existe hoje nenhuma superfície de chat voltada pro contratante em `/encontrar` (nem em nenhum outro lugar do site/app). Construir isso é trabalho novo, relacionado à "Fase 3 — execução agêntica autorizada" do charter e à "interface conversacional integrada à descoberta" que a própria ADR 0014 §4 já tinha mapeado como dependente de capacidades que ainda não existem.
- **Não implementa "consultar disponibilidade" nem "negociar condições".** Ambos são inteligência operacional (ADR 0014 §6) — dependem do motor de negociação (ADR 0015), que segue pendente de revisão do ChatGPT e aprovação arquitetural explícita antes de qualquer ferramenta de escrita.

## 6. Pendência em aberto: "Roadmap Mestre" — resolvida nesta rodada

A fundadora pediu, pela **quarta vez** nesta sessão (ADR 0015 §10 Rodada 1; `CHECKPOINT_0_RECONCILIACAO.md` §0.2 e §0.3; `DISCOVERY_PRODUCT_SPEC.md` §10; e de novo junto com o pedido da seção 8 abaixo), que uma decisão seja registrada no "Roadmap Mestre" da Doopla. Busquei no repositório inteiro de novo — não existe nenhum arquivo com esse nome ou equivalente. Depois de perguntar três vezes sem resposta, criei `docs/master-plan/ROADMAP_MESTRE.md` como o documento real (minha recomendação já registrada acima) — um índice vivo que aponta pros princípios permanentes (este ADR) e pras decisões de direção de produto já tomadas, sem duplicar conteúdo. Se a fundadora já tem esse documento em outro lugar (Notion, Google Docs, etc.), aviso que é só apontar onde que eu migro o conteúdo pra lá e removo este arquivo.

## 7. Próximos passos recomendados

1. Esta ADR fica como **proposta** até revisão do ChatGPT (Head of AI) — nenhuma mudança de escopo adicional depende disso: a aplicação das seções 4 e 8 já está feita e já segue o critério pré-aprovado.
2. ~~Resolver a pendência do "Roadmap Mestre"~~ — feito nesta rodada (seção 6).
3. Quando a arquitetura operacional da ADR 0015 avançar (motor de negociação, ferramentas de escrita, memória do contratante), revisitar este princípio pra confirmar que a ação "Comparar com outros talentos" (seção 8) e a sugestão proativa (seção 4.3) podem evoluir de "confirma o pedido/avisa que vai existir" pra "ação real" — sem pular etapa, sem fingir antes da hora.
4. Aplicar o mesmo critério (reduzir interface manual, estrelinhas/olhinhos como as duas assinaturas visuais, saber quando não intervir) como checklist de revisão pra toda feature de IA nova — inclusive fora da descoberta de talentos (representação, booking, comunidade, carreira, financeiro), à medida que cada uma for desenhada.
5. **Alinhamento com Miguel:** a fundadora pediu explicitamente que esta funcionalidade ("Comparar com outros talentos", incluindo a camada operacional de consulta/negociação) seja alinhada com a arquitetura de inteligência do Miguel. Isso não é algo que eu decido ou implemento sozinho — depende do `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md` (já existe, já tem uma seção de pendências — Task #25 da sessão) ser atualizado com este pilar e enviado/discutido com ele antes de qualquer desenho técnico de como as duas inteligências (a do contratante e a do Miguel) se comunicam.

## 8. Duas linguagens visuais de IA, formalizadas (02/12/2026)

A fundadora formalizou (mesma data, mensagem seguinte) uma distinção que já existia implicitamente no código (`.aiNote` vs. os CTAs existentes), mas nunca tinha sido nomeada como regra de design system:

- **Estrelinhas (Sparkles):** ação inteligente **iniciada pelo usuário** — o usuário toca algo pedindo pra IA fazer/explicar algo agora. Primeiro uso real: botão "Comparar com outros talentos" no perfil individual (seção abaixo).
- **Olhinhos da Doopla:** intervenção/sugestão **espontânea da IA** — aparece sem o usuário pedir, só quando há contexto real suficiente (já implementado em `.aiNote`, incluindo a sugestão de análise da seleção na lista de salvos, seção 4.3).

**Regra:** os dois ícones nunca são intercambiáveis nem usados juntos pro mesmo elemento. Um `AiEyes` (componente extraído em `page.tsx`) onde a IA fala por iniciativa própria; um ícone de estrelinhas onde o usuário pediu. Vale pra toda a plataforma, não só `/encontrar`.

### 8.1 Aplicação concreta: "Comparar com outros talentos"

Implementado no perfil individual (`/encontrar`), dentro do mesmo painel do CTA vermelho, acima de "Solicitar proposta" — ícone de estrelinhas, texto branco centralizado, sem borda/fundo próprio (referência visual da fundadora seguida à risca). Mesma disciplina de honestidade do `simulateConsult` já existente: ao tocar, confirma o pedido (contra quais outros favoritos da busca atual, nunca uma lista montada manualmente) e informa explicitamente que a análise de verdade — perfil, especialidades, portfólio, avaliações, adequação ao evento, direto numa conversa com a Doopla — ainda depende de capacidade que não existe hoje (nenhuma interface conversacional voltada pro contratante, nenhum invocador ligando a ferramenta `compare_public_profiles` a dado real, nenhuma ferramenta de escrita pra consultar disponibilidade/negociar). **Nenhuma análise, consulta ou negociação acontece de verdade ainda** — o botão é real e funcional como *confirmação*, não como execução.

## 9. Rodada 3 (02/12/2026) — desktop full-bleed, perfil sempre visível, qualidade da sugestão contextual

A fundadora revogou explicitamente "manter o desktop inalterado" (decisão da rodada 1) e pediu três coisas na mesma leva, todas já implementadas e validadas (typecheck/lint/495 testes/build):

### 9.1 Desktop deixa de ter layout próprio

O layout de 2 colunas (foto 50% + coluna de informação em fluxo normal, header vermelho sólido, CTA off-white) foi removido inteiramente — não existe mais um desenho "de desktop", só a mesma estrutura full-bleed de qualquer largura (foto ocupando 100dvh/100% da largura, header/CTA em overlay, degradê, dots), com padding/max-width proporcionalmente maiores acima de 1024px. "Adaptar proporcionalmente, nunca esticar" (palavras da fundadora) foi resolvido assim: os NÚMEROS de espaçamento crescem por media query (`.detailHeader`, `.body`, `.detailCta`), mas a ESTRUTURA é uma só. Também adicionado `object-position` na foto (heurística, não detecção real de rosto) pra reduzir corte de rosto em telas largas e baixas — ponto de atenção pra apontar fotos específicas que ainda cortem mal.

### 9.2 "Ver perfil completo" removido — perfil sempre visível, só a bio expansível

Simplificação pedida pela fundadora: especialidades, canais e a sugestão da IA agora sempre renderizam (nada mais atrás de um segundo clique) — `profileExpanded` removido do código. Único mecanismo de expandir que resta é o da bio, e ganhou o rótulo exato pedido: "Ler mais" pra expandir, "Ler menos" pra recolher (antes só existia o primeiro — expandir sem conseguir recolher era uma lacuna real, corrigida aqui). "Padrão visual independente do tamanho do texto": resolvido pelo clamp de 3 linhas da bio (`.bodyBioClamped`) antes de expandir — é esse clamp, não um teto nas seções de especialidade/canal (curtas por natureza, sempre cabem), que evita o painel desalinhar com conteúdo grande.

### 9.3 Sugestão contextual da IA — elevando a barra de qualidade

Achado da fundadora: a frase "Você mencionou DJ — por isso Pulso Baixo apareceu na sua busca" não acrescenta informação relevante — é só ecoar a própria busca da pessoa, não uma explicação de compatibilidade. Critério novo, mais rígido: profissão sozinha batendo contra a busca **nunca** é motivo suficiente pra mostrar a sugestão (não é informação nova — é o próprio critério de busca). A sugestão só aparece quando há um sinal mais específico e real: especialidade (`style_tags`) ou cidade batendo com a busca — e, quando aparece, soma prova social real (nota + número de avaliações, só quando existe e é significativa: nota ≥4.5 com 10+ avaliações) em vez de só repetir o termo buscado. Sem sinal específico, a função retorna `null` e nenhuma intervenção aparece — aplicação direta do "a Doopla precisa saber também quando não intervir" (seção 2.3 deste ADR). "Experiência" (mencionada pela fundadora) não entrou como sinal — não existe campo estruturado pra isso no catálogo hoje (só aparece como texto livre dentro da bio, e extrair dali seria inferência não-estruturada, o tipo de coisa que o charter pede pra evitar sem evidência real).
