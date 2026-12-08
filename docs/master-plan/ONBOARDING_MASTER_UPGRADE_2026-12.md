# Master Upgrade do Onboarding — auditoria e proposta (§15 do pedido da fundadora)

- **Criado em:** 2026-12-03, por Claude Code (Principal AI Engineer), a partir do pedido completo da fundadora ("DOOPLA — MASTER UPGRADE DO ONBOARDING", 15 seções) + seu complemento imediato (toda etapa é pulável e editável depois).
- **Rodada 2 (mesmo dia):** a fundadora revisou este documento, a ADR 0017 e o PR #24, e **aprovou a direção geral da jornada progressiva, autorizando avançar para desenho de interfaces/especificação/prototipagem** — com 9 correções incorporadas abaixo (premissa visual conversacional, sequência da jornada, autonomia, taxonomia de memória — ver ADR 0017 Rodada 2, personalização/aprendizado, prospecção ativa, materiais/contratos, aplicativo nativo, reconciliação de evidências). **Esta autorização é exclusiva para design/especificação/prototipagem — não autoriza migrations, implementação estrutural de memória, ativação comercial, merge ou deploy em produção.** A arquitetura definitiva será consolidada para avaliação do CTO e alinhamento com Miguel (engenheiro de IA).
- **Natureza deste documento:** auditoria + proposta, exatamente como pedido na seção 15 do texto original. Nenhuma migration, automação comercial ou publicação em produção acontece a partir deste documento sozinho.
- **Método:** cada afirmação sobre o estado atual vem de leitura direta do código (três auditorias dedicadas: fluxo de cadastro web, configurações web em `/dashboard/perfil/*` e correlatos, app nativo), nunca de suposição a partir de nomes de rota.
- **Relacionado:** ADR 0017 (DNA Criativo — arquitetura de memória/afinidade que as seções 02/03/14 abaixo alimentam); ADR 0004/0012 (memória, supersessão); ADR 0015 (Booking Ativo, inclusive o achado de Rodada 2 sobre `hiring_needs.source`); `CONTRATO_INTEGRACAO_MIGUEL.md`.

## Como ler este documento

Primeiro a premissa visual (Rodada 2 — define COMO toda tela abaixo deve se comportar, não só o que ela coleta), depois a auditoria (itens 1–5 da seção 15 original: o que existe, o que é só visual, o que precisa reorganizar, o que é novo, o que depende do engenheiro de IA), depois a jornada revisada (item 6) e as telas por plataforma (item 7).

---

## 0. Premissa visual — conversacional, não formulário (Rodada 2)

**A fundadora rejeitou explicitamente a ideia de uma interface de cards/boxes/checkboxes/categorias simultâneas.** Pedido literal: "não quero uma interface cheia de cards, boxes, checkboxes, categorias e opções simultâneas... quero uma experiência minimalista, conversacional e sofisticada. Uma pergunta por vez, tipografia elegante, espaço negativo e respostas em linguagem natural."

Isto é uma restrição de design que vale para **todas** as telas de enriquecimento deste documento (identidade, universo criativo, objetivos, bio, materiais), com uma exceção explícita dela mesma:

- **Regra geral:** uma pergunta por vez, resposta em linguagem natural (texto livre, não checkbox), sugestões discretas só quando reduzem esforço real de digitação (ex.: chips de profissão clicáveis — ainda assim complementares ao texto livre, nunca substituindo-o). A profundidade de dado que a Doopla precisa (as sete dimensões da ADR 0017, por exemplo) vive na inteligência que interpreta a resposta em linguagem natural — nunca é exposta como campo estruturado na tela.
- **Exceção dela mesma, preservada:** "configurações comerciais e autorizações que exigem precisão poderão ter controles específicos, mas devem permanecer organizadas em uma área própria" — ou seja, §07 (estratégia comercial) e §08 (autonomia) continuam precisando de controles de verdade (número, moeda, toggle por permissão — não dá pra autorizar "negociação de valores" em linguagem natural ambígua), mas vivem numa área de configuração separada, nunca misturados ao fluxo conversacional do núcleo do onboarding.
- **Tom:** a experiência inteira deve parecer "conhecer uma nova parceira de carreira", nunca "preencher cadastro" — isto é literal o suficiente para reprovar qualquer rótulo de campo, barra de progresso numérica ("3/8") ou linguagem de formulário ("Campo obrigatório") que soe administrativo.

---

## 1–5. Auditoria por seção do pedido

Verdicto por seção: **Existe e funciona** / **Existe parcialmente** / **Não existe**. "Reorganizar" é marcado à parte quando o problema não é ausência, e sim o lugar/formato errado.

### §01 — Identidade profissional

**Existe parcialmente**, e a parte que existe já está alinhada com o pedido. `src/app/cadastro/PrepareForm.tsx` já coleta profissão por **texto livre**, sem lista fechada — decisão documentada no próprio código ("o produto não é exclusivo pra DJs"). Faltam: sugestões clicáveis de profissão (hoje é só um placeholder de exemplo, não chips selecionáveis) e seleção de **múltiplas** atividades/especialidades (hoje é um campo só). **Reorganizar** o input de texto livre em chips-sugestão + free text; **novo**: multi-seleção de atividades, especialidades por atividade, e a ideia de "jornada se adapta à atividade" (hoje a jornada é a mesma pra todo mundo).

### §02 — Universo criativo ("O que te inspira?")

**Não existe.** Hoje há só um campo genérico de link (`PrepareForm.tsx`, "Tem algum link profissional?"). Nenhuma área de referências múltiplas, nenhum "o que você gosta nisso", nenhuma distinção de motivo (estética/afinidade/objetivo/cliente desejado/colaborador). **100% novo.** Esta é a parte que a ADR 0017 (DNA Criativo) especifica como destino de dado — a UI é trabalho desta seção, o armazenamento/consumo é a ADR.

### §03 — Objetivos de carreira

**Não existe** como "onde você quer chegar". O que existe (`careerStage`, "como está o volume de trabalhos hoje") é estado presente, não ambição futura — nem a fundadora nem o código tratam isso como a mesma coisa. **100% novo**, incluindo a distinção explícita posição-atual vs. objetivo-futuro que a fundadora pediu.

### §04 — Como a Doopla pode ajudar

**Existe parcialmente, precisa reorganizar.** `helpAreas` (chips multi-seleção) já existe com ~60% de sobreposição conceitual, mas com enquadramento operacional (Negociação/Prospecção/Cobrança/Contratos/Organização/Atendimento/Fechamento de bookings) em vez do enquadramento relacional que a fundadora pediu agora (Representar carreira/Buscar oportunidades/Organizar bookings/Planejar turnês/Desenvolver imagem/Encontrar colaboradores). **Reorganizar** a lista e a linguagem; **novo**: "planejar turnês" e "desenvolver imagem" não têm equivalente hoje. Atenção ao próprio alerta da fundadora aqui: "não apresentar funcionalidades ainda indisponíveis como se já estivessem operacionais" — turnês e desenvolvimento de imagem precisam entrar como intenção registrada, não como feature funcionando.

### §05 — Biografia profissional

**Existe parcialmente, boa base para reaproveitar.** `PrepareForm.tsx` já tem um campo de texto livre com ícone de microfone — e o microfone já é um placeholder **honesto**: "Áudio ainda não está disponível, continue escrevendo por enquanto" (nunca finge gravar). Esse padrão (campo conversacional + placeholder honesto) é exatamente o que a seção 02 também pede para áudio — reaproveitar, não recriar. O que falta por completo: o fluxo "✧ Criar minha bio com a Doopla" (conversa guiada gerando a bio a partir do que a pessoa já disse, com edição/aprovação antes de publicar) — busquei no repositório inteiro, zero ocorrência. **Novo**, mas construído sobre uma base que já existe e já segue a disciplina de honestidade que a fundadora exige.

### §06 — Materiais profissionais

**Não existe.** Nenhuma tabela, bucket de arquivo ou rota para press kit, apresentação, portfólio ou rider (técnico ou de hospitalidade) — confirmado por busca no repositório inteiro. **100% novo**, e a fundadora já é explícita sobre o que NÃO fazer aqui: nenhum documento genérico sem estrutura visual definida, nenhuma simulação de geração que não funcione de verdade, contratos não entram nesta etapa (ver §10).

### §07 — Estratégia comercial

**Existe parcialmente, e é fino.** A superfície real (`/dashboard/perfil/dados`, depois do merge de `/trabalho`+`/dados` em 15/09/2026 — precedente direto de como a fundadora já consolidou configuração antes) tem exatamente: `base_fee_cents` (≈ cachê de referência), `pricing_notes` (texto livre) e `issues_invoice` (boolean). Da lista longa do pedido — cachê mínimo confidencial, moeda, duração habitual, horas adicionais, sinal, prazo do sinal, parcelas, prazo do saldo, transporte/hospedagem, condições especiais por cliente/evento/data/território, cancelamento/reagendamento, custos de produção, exclusividade/direitos de uso, validade da proposta — **nada existe**, nem como coluna vazia. **100% novo** além do que já existe; o que já existe não precisa ser refeito, só estendido.

### §08 — Autonomia da representante

**Não existe.** Esta é a maior lacuna das quatro áreas de configuração avaliadas. O policy gate determinístico já existe no backend (`src/lib/intelligence/policy-gate.ts`, citado no charter) — mas **zero camada de UI** por cima dele. Nenhuma tela permite ao profissional ver ou ajustar o que está autorizado hoje. **100% novo**, e é o item de maior risco de ficar "bonito mas sem efeito real" se não for ligado ao gate de verdade — ver §E abaixo.

### §09 — Como você quer ser representado

**Existe só um fragmento, e é código morto.** `/dashboard/perfil/preferencias` hoje é um redirect; seu único conteúdo real (canal de atenção: WhatsApp/Painel/Ambos) migrou para outro lugar, e o comentário do próprio código confirma: "auditoria constatou zero efeito operacional real, nunca lido por nenhum código de notificação/envio". Estilo de comunicação, idioma, horário de atendimento, tempo de resposta, voz — **não existe nada**. `/dashboard/whatsapp` não é configuração de representante humano/equipe — é uma ferramenta manual de prospecção avulsa (envia mensagem avulsa a um número, resultado aparece como JSON cru na tela — claramente uma ferramenta interna, não uma experiência pronta). **100% novo**, com um alerta: o pouco que existe hoje é decorativo — não dá para "reorganizar" o que nunca funcionou, precisa nascer ligado a algo real desta vez.

### §10 — Contratos

**Não existe como configuração/preferência.** O que existe (`pro-generate-contract-form.tsx`) é geração por booking individual, parcial de propósito ("pagamento e cancelamento ainda não entram — dependem de validação jurídica em andamento"), sem opção de upload de contrato próprio, sem qualquer referência a DocuSign (zero no repositório inteiro). **Maior dependência externa de todo o pacote** — já registrado assim no contrato Miguel (seção 2 de lá): fornecedor, preço por envelope e revisão jurídica são bloqueios comerciais antes de qualquer linha de código, não um problema de engenharia.

### §11 — Calibração da representante

**Não existe.** Nenhum fluxo de cenários práticos ("cliente recorrente oferece valor abaixo do cachê...") encontrado. **100% novo**, mas tecnicamente simples: é texto livre + exemplos de resposta, alimentando memória (`MemoryKind` novo ou `operational_preference` existente, a confirmar na implementação) — não precisa de nenhuma capacidade que ainda não exista.

### §12 — Encerramento do onboarding

**Existe o mascote/identidade visual** (usado em outras partes do produto), mas a tela de encerramento com a mensagem específica ("Esse é só o começo"/"Toda carreira merece sua Doopla") não foi encontrada como tal — **reorganizar/estender** a tela final do wizard atual, não construir do zero.

### §13 — Experiência visual e UX

Não é uma "etapa" para auditar como as outras — é um padrão a aplicar em todas elas. Dois achados relevantes:
- **Estrelinhas/olhinhos** (ADR 0016) existem hoje só em `/encontrar` — nenhuma presença em onboarding ou configurações, nem web nem nativo. Qualquer sugestão de IA nova nestas telas (ex.: "notei que você mencionou X na sua bio, quer que eu sugira isso como especialidade?") precisa seguir a mesma assinatura visual já estabelecida, não inventar uma nova.
- **Indicador de progresso + salvamento automático + retomar depois**: o wizard atual tem `optional: true` por etapa (já dirige o rótulo dinâmico "Pular por agora"/"Continuar") — mecanismo parcial e reaproveitável. **Mas não existe hoje nenhuma sessão de onboarding resumível no servidor** — "voltar" só funciona dentro do wizard ainda aberto, nunca "saio agora, volto em três dias e continuo de onde parei". Isto é uma lacuna real contra o complemento que a fundadora acabou de confirmar ("tmb consegue voltar e editar") — ver recomendação em §B abaixo.

### §14 — Integração com o cérebro da Doopla

A própria fundadora já define o escopo desta seção como alinhamento formal futuro com "o CTO e o engenheiro de IA" — **não é uma decisão para esta auditoria fechar**. O que cabe aqui é garantir que os dados coletados nas seções 02/03/11 tenham um contrato de destino claro: é exatamente o que a ADR 0017 formaliza (extensão de `MemoryKind`, regra de artefato derivado, integração via sinal — nunca motor próprio). Nenhuma automação, matching ou prospecção real liga a partir deste documento.

### §15 — Depende do engenheiro de IA (consolidado)

Lista única, para não repetir por seção: a extensão de memória (ADR 0017) e tudo que ela alimenta (matching entre profissionais, recomendação de colaborador, identificação de cliente potencial, prospecção ativa) depende de revisão do ChatGPT e, quando aprovada, de capacidade operacional que ainda não existe (Fase 1 do charter, hoje sem nenhuma migration aplicada). A UI de coleta (seções 02, 03, 11) **não depende** disso para ser construída — só para ser **consumida** por inteligência de verdade depois.

---

## B. Jornada proposta — núcleo curto + configuração progressiva (Rodada 2: sequência da fundadora)

**A fundadora aprovou a direção (núcleo curto + configuração progressiva), mas corrigiu a sequência** — §03 Objetivos de carreira entra no núcleo como pergunta opcional, não fica só como prompt futuro:

1. **Identidade profissional** (§01) — texto livre + chips de sugestão + multi-especialidade. Sugestões incluem explicitamente **Make-up Artist e Filmmaker**, além das já listadas no pedido original — lista é sugestão, nunca fechada.
2. **Como a Doopla pode ajudar** (§04) — reorganizado pra linguagem relacional.
3. **Universo criativo e referências** (§02) — uma pergunta, resposta livre, pulável.
4. **Objetivos de carreira** (§03) — uma pergunta, resposta livre, pulável. **Reaproveitar o que já foi dito nas etapas anteriores** antes de perguntar de novo — se a pessoa já mencionou "quero tocar em festivais maiores" na etapa 3, a etapa 4 não pergunta a mesma coisa de outro jeito.
5. **Biografia** (§05) — campo conversacional existente + "criar com a Doopla".
6. **Encerramento e boas-vindas** (§12).

Conforme a premissa visual (seção 0): isto **não significa 6 telas obrigatórias em sequência rígida** — pode ser uma conversa contínua onde cada pergunta aparece uma de cada vez, com transição natural, sem numerar etapas como formulário. Todas as etapas de 1 a 5 (identidade é semi-obrigatória, as demais totalmente) são **puláveis, editáveis e retomáveis depois** — inclusive entre dispositivos (ver seção C).

**Configuração progressiva (fora do wizard, em `/dashboard`, sem bloquear uso):**
- §06 Materiais — card próprio em dashboard, prompt quando fizer sentido (ex.: primeira proposta recebida: "quer preparar um press kit agora?").
- §07 Estratégia comercial completa — o básico (`base_fee_cents`/`pricing_notes`) já existe e continua suficiente pro dia 1; o resto é "configuração avançada" literal, acessível a qualquer momento.
- **§08 Autonomia — aprovado pela fundadora (Rodada 2) exatamente neste formato**: cedo, no primeiro acesso ao dashboard, via olhinhos, sem bloquear a exploração da plataforma. Correções/especificações dela, incorporadas:
  - Controles **separados** (nunca um toggle genérico "autonomia"): atendimento de clientes, envio de propostas, negociação de valores/condições, confirmação de bookings, prospecção ativa, follow-ups comerciais, cobranças, envio de contratos para assinatura.
  - Padrão conservador em todos — nada autorizado até o profissional decidir abrir mão.
  - **Distinguir visualmente o que já está implementado no Policy Gate do que ainda precisa ser construído** — nunca apresentar um controle como funcional se ele ainda não está conectado ao backend de verdade (hoje, confirmado pela auditoria: zero capacidade além do gate determinístico já existente para revisão antes de envio — qualquer controle de "negociação de valores"/"confirmação de bookings" automática, por exemplo, representa algo que ainda não existe operacionalmente, e precisa dizer isso claramente, não fingir que já liga a algo).
  - **"Nenhuma ação comercial externa pode ocorrer sem a autorização correspondente"** — é a regra inversa de um default permissivo: a ausência de autorização é o estado seguro, não uma UI que parece functional mas não bloqueia nada de verdade.
  - Toda alteração de autorização precisa ser **efetiva, auditável e revogável — inclusive para ações já enfileiradas ou aguardando execução**. Revogar "envio de propostas" não pode deixar uma proposta já enfileirada sair mesmo assim; o mecanismo de fila (ADR 0015 §6, já reaproveita o padrão do charter) precisa checar a autorização de novo imediatamente antes de executar, não só no momento em que foi enfileirada.
- §09 Comunicação/voz — progressiva por natureza: a pessoa ainda não viveu uma conversa da Doopla pra saber que estilo prefere. Sugerir depois das primeiras interações reais, não no primeiro minuto.
- **§10 Contratos — fornecedor decidido pela fundadora (Rodada 2): DocuSign.** Validação jurídica dos modelos e alinhamento comercial com o fornecedor continuam pendentes (não são trabalho de engenharia). UI de preferência ("contrato Doopla" vs. "já tenho meu próprio modelo, envio o meu") pode ser construída e ficar pronta antes da integração real estar liberada, sem prometer assinatura antes da hora. Permanece em área própria, nunca duplicado na etapa de materiais (§06).
- §11 Calibração — card opcional e explicitamente descartável em dashboard, nunca um questionário no meio do wizard.

**Resumibilidade (achado de §13, acima):** recomendo que o núcleo do wizard passe a persistir progresso no servidor (não só estado React), exatamente para honrar "pode pular e editar depois" além do tempo de uma única sessão de navegador — hoje isso não é verdade para a etapa de identidade/criativo/objetivos, só é verdade para o que já está depois da criação de conta.

## C. Telas por plataforma — sequenciamento (Rodada 2: nativo não fica permanentemente de fora)

**Correção da fundadora:** aprova começar desenvolvimento e validação pelo web, mas **não aprova limitar permanentemente o cadastro ao site** — o aplicativo nativo precisa, eventualmente, de cadastro, onboarding e configurações próprias, reaproveitando o MESMO backend, identidade, permissões e progresso do web. Quem já completou o onboarding em outro dispositivo não repete.

- **Web (desktop + mobile web):** primeira plataforma a construir e validar — reaproveita a estrutura de wizard existente (`signup-form.tsx` + `PrepareForm.tsx`), mesmo padrão full-bleed/responsivo já aprovado para o perfil.
- **Nativo:** auditoria confirma zero onboarding hoje (login é só autenticação, conta só se cria no site) — isto descreve o estado **atual**, não o alvo. Sequenciamento correto: web primeiro (valida a experiência conversacional e o contrato de dados), depois nativo recebe seu **próprio** cadastro/onboarding/configurações, consumindo a mesma identidade/backend — nunca uma segunda fonte de verdade de perfil. Até lá, quem abre o app com uma conta já criada no web não deve ver o onboarding de novo (ver resumibilidade abaixo).
- **Resumibilidade entre dispositivos (novo requisito, Rodada 2):** o progresso do onboarding precisa ser uma propriedade da conta (servidor), não do dispositivo/navegador — alguém que parou na etapa de "universo criativo" no celular e abre o site depois continua dali, nunca do zero. Isto depende da mesma mudança já apontada na seção B (sessão de onboarding resumível no servidor), aplicada também entre plataformas, não só entre sessões do mesmo navegador.

## D. Estado das decisões após a Rodada 2

**Resolvidas nesta rodada:**
- Fornecedor de assinatura: **DocuSign**, decidido pela fundadora. Validação jurídica dos modelos + alinhamento comercial com o fornecedor seguem pendentes (não é trabalho de engenharia).
- Taxonomia de memória — modelo de sete dimensões (não cinco categorias achatadas), ver ADR 0017 §2 Rodada 2.
- Checklist de prospecção ativa — derivado e ampliado com 12 itens, ver ADR 0017 §5.
- Reconciliação de evidência sobre wiring de `memory-policy.ts` — ver ADR 0017 §2 e `CONTRATO_INTEGRACAO_MIGUEL.md` linha 39, ambos corrigidos nesta rodada.

**Ainda pendentes, registradas como tal (não resolver por conta própria):**
- Abordagem técnica final de embeddings/ranking/aprendizado — recomendação revisada em ADR 0017 §6, entregável formal a alinhar com o CTO e Miguel, incluindo critérios de aceitação e testes demonstráveis.
- `hiring_needs.source='active_prospecting'` como único caminho de entrada da prospecção — achado de que pode criar demanda fictícia (ver ADR 0017 §5); precisa de uma Rodada 4 formal da ADR 0015, não decidida aqui.

## E. Reafirmando o que não muda

Nenhuma migration estrutural, ativação de automação comercial ou publicação em produção acontece a partir deste documento. Toda funcionalidade descrita como "em breve"/"depende de" deve aparecer honestamente como tal na UI (mesmo padrão já usado em `simulateConsult`/`simulateCompare` em `/encontrar` e no placeholder de áudio do `PrepareForm.tsx` atual) — nunca simulando que materiais, contratos ou inteligência de afinidade já funcionam antes de existirem de verdade.

## F. Próxima entrega autorizada (Rodada 2)

A fundadora autorizou avançar para desenho de interfaces, especificação e prototipagem — **não implementação** — cobrindo:

1. ✅ Cadastro web desktop — protótipo responsivo único (ver item 2). **Direção visual aprovada, refinamento estético encerrado (03/12).**
2. ✅ Cadastro mobile web — [protótipo "Onboarding conversacional"](https://claude.ai/artifact/RNp9fAeJnEyPgjsF7aZkEc). **Direção visual aprovada, refinamento estético encerrado (03/12)** — requisitos pra implementação definitiva registrados em §G.
3. ⬜ Cadastro aplicativo nativo — não iniciado, não urgente (app nativo mantém cadastro próprio futuro, nunca limitado ao site — ver §C). Ver também item 7 da lista de novos protótipos abaixo ("Onboarding nativo").
4. ✅ Primeiro acesso ao dashboard — [protótipo "Primeiro acesso e autonomia"](https://claude.ai/artifact/McGtSAeuF3667ibwhLkkDp), reconstruído dentro da estrutura real do dashboard (rodada 3, 03/12).
5. ✅ Configuração de autonomia — mesmo protótipo do item 4, simplificado (rodada 3): 8 capacidades em linguagem humana, sem selo "Em breve" repetido, com distinções de escopo explícitas. Ainda em refinamento conforme a fundadora avaliar.
6. ✅ Desenvolvimento progressivo do perfil — [protótipo](https://claude.ai/artifact/D2FpJeZrwLpoKoSnkLZhYs), dentro da estrutura real de "Perfil e trabalho" (`/dashboard/perfil/dados`): perfil evolui por conversa (propor → confirmar, olhinhos) sem nunca impedir edição direta; proveniência de cada campo sempre visível (declarado vs. via conversa).
7. ⬜ Universo criativo e referências — núcleo já coberto pelo item 2 (etapa "O que te inspira?"); evolução progressiva pós-onboarding ainda não desenhada.
8. ✅ Materiais profissionais — [protótipo, rodada 2](https://claude.ai/artifact/HrdtFMdg6bQi9APAX842KA) (mesma URL, versão corrigida), dentro da estrutura real do dashboard: 5 tipos (press kit/portfólio/rider técnico/**rider de hospitalidade**/apresentação comercial), cada um com 3 caminhos de entrada (já tenho/quero criar com a Doopla/fazer depois), **criação assistida ponta a ponta** (direção estética sem a identidade visual da Doopla → rascunho que só usa fatos já existentes no perfil, nunca inventa → edição → aprovação → exportação simulada), 3 níveis de permissão **com padrão conservador** (perguntar antes de cada envio, nenhum material em "compartilhar livremente" por padrão) que **realmente mudam o comportamento da simulação de negociação**, conversa dividida em dois painéis sempre separados (externo, o que o contratante vê × privado, artista↔Doopla — nunca misturados), e CRUD completo (substituir/editar/versionar/remover) demonstrado com estados simulados. **Rodada 2 corrige a rodada 1** (fundadora, 08/12): permissões antes decorativas agora dirigem o render do chat; rider técnico não finge mais possuir o arquivo quando a biblioteca está vazia (reconhece a ausência e oferece criar/avisar); padrão deixou de ser "compartilhar livremente" e passou a conservador. **Aprovado conceitualmente pela fundadora (08/12), sujeito à validação visual final dela** — não bloqueia mais os próximos protótipos. Especificação completa (tipos por categoria criativa, armazenamento × criação assistida, modelo de permissão) em `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §15. Requisitos de implementação definitiva registrados em §G abaixo, não resolvidos no protótipo.
9. ✅ Estratégia comercial — **não é só uma etapa do onboarding** (correção da fundadora, 08/12): é a superfície de interação da competência **Commercial** já definida no Master Plan original §22 ("Memory, Commercial, Hiring, Operational, Career e Network Intelligence"), camada permanente do Intelligence Core compartilhada entre representação/bookers/equipes/agências e a inteligência de contratação do contratante (Hiring), respeitando isolamento de dados por parte — mapeamento completo, gaps em aberto e tabela protótipo×backend real×pendente em `docs/ai/decisions/0018-intelligence-core-competencias-compartilhadas.md`. [Protótipo, rodada 2](https://claude.ai/artifact/VSg28zxc9h1X4f3u6cZBYw) (mesma URL, versão corrigida), dentro da estrutura real do dashboard: a Doopla aprende como o profissional trabalha (formatos de serviço, cachês de referência, valores mínimos confidenciais, condições por contexto, duração/hora adicional, sinal/parcelamento, despesas, descontos/contrapropostas, cancelamento/reagendamento, exclusividade/direitos de imagem, limites de negociação, objetivos/posicionamento) por conversa e por negociações reais — **nunca formulário**, cada contexto de trabalho (exemplo do DJ: festivais/casamentos/moda/internacional/curadoria) é um resumo do que já se sabe, com proveniência alinhada à taxonomia real da ADR 0017 (declarado/aprendido/sugestão aguardando confirmação/exceção pontual), nunca campos obrigatórios. Valores confidenciais nunca aparecem no painel externo. **A inteligência de negociação busca a melhor condição possível, nunca só "aceitar acima do mínimo"** — o mínimo é proteção, não meta. 5 cenários simulados distintos, cada um no seu contexto (dentro dos parâmetros/exige consulta/informação insuficiente/exceção pontual que não altera a regra permanente/autonomia mudando sem reescrever o histórico). **Aguardando validação visual da fundadora** (aprovação conceitual de rodada 1 recebida 08/12, rodada 2 corrige a lógica comercial — ver §G). Requisitos de implementação definitiva em §G abaixo.
10. ⬜ Personalidade e voz.
11. ⬜ Contratos.
12. ⬜ Gestão do conhecimento individual (ver/corrigir/revogar memória).

Preservando em todas: mascote original, identidade visual aprovada (logo real `EyeLogo`, não um wordmark inventado), estrelinhas e olhinhos, e a premissa visual conversacional da seção 0. Toda tela de encerramento/transição reforça que o profissional pode conversar com a Doopla, atualizar informações e mudar preferências a qualquer momento.

**Próxima entrega (autorizada 03/12, rodada 4):** os 7 itens restantes (6, 8–12, mais onboarding nativo), incorporando aprendizados relevantes dos benchmarks Huming e SuperAgent (ver §H) — como UMA experiência integrada, sugestões contextuais da Doopla, nunca um módulo/card/tarefa-pendente novo por funcionalidade. Sequenciado, não simultâneo.

## G. Protótipos entregues — rodadas de refinamento (03/12)

**Protótipo 1 — Onboarding conversacional** (itens 1/2). 6 etapas (identidade → como ajudar → universo criativo → objetivos → biografia → encerramento), uma pergunta por vez, sem cards/checkboxes simultâneos. **Direção visual aprovada pela fundadora — refinamento estético encerrado.**

- Rodada 1: desenho inicial, premissa conversacional validada.
- Rodada 2 (9 correções): sugestões de profissão reduzidas a 5 sem sufixo de gênero; campo livre também em "Como posso ajudar"; anexo único discreto (link/imagem) + áudio honestamente "em breve"; a Doopla reconhece quando uma resposta anterior já responde a pergunta seguinte (não repete); bio assistida explicitada como conversa; marca discreta presente em toda a jornada; dois bugs de navegação corrigidos (classe `closing` presa, estado do botão de bio); mensagem final sobre evolução contínua preservada. Validado com teclado aberto, telas pequenas, textos longos e navegação pra trás — um bug real de footer cobrindo conteúdo encontrado e corrigido (rolagem interna própria + esmaecimento de borda + campo focado sempre visível).
- Rodada 3 (8 correções): "Stylist" no lugar de "Estilismo"; títulos técnicos (eyebrows) removidos — a pergunta já contextualiza; logo real da Doopla (`EyeLogo`, não um placeholder) com mais presença visual; fileira de sugestões corrigida (sem degradê cortando cápsulas ao meio, corte limpo + scroll-snap); biografia distingue resposta preenchida de "completar depois" (estados visuais diferentes); anexo de referências agora é interação real (link digitado de verdade, seletor de imagem real do sistema com miniatura real); exigência de compreensão de negação/intenção/preferência registrada formalmente na ADR 0017 §6, não resolvida no protótipo; caminho natural de correção ("Não é bem isso — deixa eu explicar") adicionado ao lado de "quero acrescentar mais".
- **Rodada 4 — aprovação final (03/12):** a fundadora aprovou a direção visual e encerrou o refinamento estético deste protótipo. Registra, para a **implementação definitiva** (não resolvido no protótipo visual):
  - **Biografia — 4 estados distintos**, não 3: biografia preenchida (texto próprio do profissional); criação assistida *solicitada* (conversa iniciada, ainda não concluída); material aprovado (rascunho assistido revisado e aprovado pelo profissional — um estado novo, posterior a "solicitada"); preenchimento adiado. O protótipo visual só diferenciava preenchida/adiada — o modelo de dados real precisa das 4 fases como estados de workflow, não só como rótulo de UI.
  - **Integração com a inteligência real**: a bio assistida (e qualquer compreensão contextual, como a detecção de objetivo já declarado) precisa consumir o cérebro de IA alinhado com o CTO/Miguel — nunca a heurística de palavras-chave do protótipo, que é exclusivamente demonstrativa.
  - **Sincronização entre dispositivos**: qualquer estado de progresso do onboarding (respostas dadas, bio em qualquer dos 4 estados, anexos) precisa persistir e sincronizar entre web e app nativo — retomar de onde parou em outro dispositivo, nunca perder contexto.

**Protótipo 2 — Primeiro acesso e autonomia** (itens 4/5). Ainda em refinamento.

- Rodada 1: nudge genérico (placeholder) + tela de 8 capacidades com ícone em quadrado, selo "Em breve" por linha, descrições técnicas longas.
- Rodada 2: ajustes de ícone/estado menores (ver histórico de versões do protótipo).
- **Rodada 3 (correções da fundadora, 03/12):**
  - **Reconstruído dentro do dashboard real** (não uma representação genérica): sidebar real (Início/Bookings/Agenda/Financeiro/Materiais/Analytics/Minha equipe/Configurações), `GreetingCard` real ("Oi, {nome}" + ponto pulsante + `ProMascot`), `StatsRow` real (4 cards, zerados — conta nova), e a sugestão de autonomia vive como uma **linha nova dentro do `ReadinessCard` já existente** ("Deixe sua Doopla pronta"), ao lado de "Dados de recebimento" — nunca um cartão/módulo novo.
  - Simplificação visual: removidos os quadrados atrás dos ícones (só o traço); textos explicativos reduzidos a uma linha; selo "Em breve" deixa de se repetir em cada uma das 8 linhas — vira um único aviso no topo (a lógica já prevê o dia em que uma capacidade ficar real: o aviso global some e só as que *ainda* não estão prontas ganham selo individual).
  - 8 capacidades renomeadas pra linguagem humana e em primeira pessoa: **Atender meus clientes · Enviar minhas propostas · Negociar meus cachês · Confirmar meus bookings · Buscar novas oportunidades · Retomar negociações · Acompanhar meus pagamentos · Enviar meus contratos.**
  - **Distinções de escopo** embutidas na própria descrição de cada linha (não como regra à parte): "Buscar novas oportunidades" deixa explícito que a Doopla pode sugerir sem iniciar contato externo — identificar ≠ autorização pra abordar um cliente em potencial; "Negociar meus cachês" deixa explícito que negociar não confirma o booking sozinho.
  - **Registrado como princípio de arquitetura** (não resolvido no protótipo, que não tem backend): ativar um controle hoje, enquanto a capacidade está "Em breve", **não pode virar autorização automática** no dia em que ela ficar operacional — cada capacidade, ao sair do "Em breve", exige uma nova confirmação explícita e informada do profissional, descrevendo o que ela vai realmente fazer.
  - **Caminho permanente**: nova Tela 3 (mockup de Configurações) mostra a entrada "Autonomia da representante" com o estado atual ("N ativas"/"Nenhuma ativa") sempre acessível, independente do nudge de primeiro acesso.

**Protótipo 3 — Materiais profissionais** (item 8). **Aguardando validação da fundadora** — rodada 2 corrige a rodada 1, próximo protótipo (estratégia comercial) não inicia até ela validar esta versão.

- Rodada 1 (entregue 07/12): biblioteca de 4 materiais com seletor de permissão visual e uma conversa única demonstrando anexo automático e um pedido de aprovação.
- **Rodada 2 (correções da fundadora, 08/12) — reconstrução, não ajuste pontual:**
  - **Não é só uma biblioteca de arquivos.** Cada material vazio oferece 3 caminhos — "Já tenho meus materiais" / "Quero criar com a Doopla" / "Fazer isso depois" — nunca só um botão de upload.
  - **Criação assistida ponta a ponta**, demonstrada no protótipo mesmo sabendo que a geração definitiva depende da implementação tecnológica: escolha de direção estética (3 templates com tipografia/paleta próprias — editorial, vibrante, minimalista — **nenhum usa a identidade visual da própria Doopla**) → rascunho revisado, que só preenche o que já existe no perfil do profissional (a bio real, por exemplo) e deixa como campo explícito entre colchetes tudo que não existe ainda, **nunca inventando trabalhos, clientes, equipamentos ou conquistas** → edição → aprovação → exportação simulada em PDF.
  - **Rider de hospitalidade** adicionado como tipo próprio, distinto do rider técnico (camarim/alimentação/hospedagem/transporte × equipamento de cabine/condições de palco e som).
  - **A simulação agora responde de verdade à permissão escolhida** — bug da rodada 1 corrigido: antes os seletores de permissão eram visuais mas não alteravam o comportamento da conversa demonstrada; agora mudar a permissão de um material na biblioteca e abrir a conversa muda o que a Doopla demonstra fazer. Os 3 cenários (compartilhar livremente/perguntar antes de cada envio/nunca compartilhar sozinha) e o caso de material ainda inexistente são todos demonstráveis.
  - **Padrão conservador**: nenhum material começa em "compartilhar livremente" — todos começam em "perguntar antes de cada envio" (corrigido; a rodada 1 tinha isso errado para press kit e portfólio).
  - **Conversa dividida em dois painéis sempre separados** — "Conversa com o contratante" (externo) nunca contém vocabulário interno (permissão, aprovação, "nunca compartilhar") e "Sua conversa privada com a Doopla" (interno) nunca é visível ao contratante. Na rodada 1 os dois se misturavam numa única thread.
  - **Inconsistência do rider técnico corrigida**: quando o material não existe na biblioteca, a Doopla reconhece a ausência pro contratante ("ainda não tenho esse material cadastrado, vou verificar") em vez de afirmar possuí-lo, e o painel privado oferece criar agora com a Doopla ou avisar que chega em breve.
  - **CRUD demonstrado com estados simulados**: adicionar ("já tenho meus materiais"), substituir, editar (gera nova versão), histórico de versões, remover — todos exercitados no protótipo.
  - Identidade visual e dashboard aprovados preservados sem alteração.
  - **Registrado como requisito de implementação definitiva** (não resolvido no protótipo, que não tem backend real):
    - A execução de verdade precisa respeitar a permissão de compartilhamento vigente, a identidade do destinatário, a versão atual do documento, e a **revogação de autorização mesmo para ações já enfileiradas** — revalidar a permissão imediatamente antes de executar, nunca confiar numa permissão lida no momento em que a ação foi enfileirada.
    - **Acrescentados pela fundadora (08/12), ao aprovar a rodada 2 conceitualmente:**
      - **Múltiplos materiais do mesmo tipo**, adaptados a diferentes públicos e oportunidades (ex.: dois press kits — um pra festivais, outro pra eventos corporativos) — o protótipo demonstra um material por tipo; o modelo de dados real precisa suportar N materiais por tipo, cada um com seu próprio público-alvo declarado.
      - **Seleção inteligente de materiais conforme o contexto de cada negociação** — qual dos N materiais do mesmo tipo usar depende do contexto (tipo de cliente/evento), não de escolha manual a cada envio.
      - **Sugestões de atualização quando houver novas informações relevantes sobre a carreira** — a Doopla propõe revisar um material existente quando algo no perfil/trajetória muda de um jeito que o tornaria desatualizado (olhinhos, nunca atualização silenciosa).
      - **Interpretação de materiais existentes pra enriquecer o conhecimento individual, mediante confirmação do profissional** — se o profissional faz upload de um material já pronto ("já tenho meus materiais"), a Doopla pode extrair dali fatos pra memória/perfil, mas só propõe, nunca grava sem o profissional confirmar.
      - **Validação de informações obrigatórias antes da aprovação e exportação** — no fluxo de criação assistida, campos essenciais (ex.: equipamento de cabine num rider técnico) não podem ficar em branco na exportação final; o protótipo demonstra o rascunho com placeholders, mas não bloqueia a aprovação com campos vazios.
      - **Histórico de versões e controle de compartilhamento por material** — já demonstrado com estados simulados no protótipo (versionar/remover, permissão por material); a implementação real precisa de fato persistir cada versão e qual permissão valia em cada envio histórico, pra auditoria.

**Protótipo 4 — Estratégia comercial** (item 9). **Aguardando validação visual da fundadora** — rodada 2 corrige a lógica comercial da rodada 1.

- A Doopla aprende como o profissional trabalha comercialmente por **conversa e por negociações reais, nunca formulário** — cada contexto de trabalho (exemplo guia da fundadora: um DJ tem condições diferentes pra festival, casamento, evento de moda, trabalho internacional e curadoria musical) é um card-resumo do que já se sabe, nunca campos a preencher. Contextos ainda não conversados ficam honestamente vazios, sem cobrança ("a Doopla pergunta quando a oportunidade aparecer, ou você pode contar agora").
- **12 dimensões da fundadora**, todas contempladas na arquitetura: formatos de trabalho/serviço, cachê de referência, valor mínimo confidencial, condições por contexto/cliente/evento/território/serviço (a própria estrutura de contextos), duração/hora adicional, sinal/parcelamento, despesas de transporte/hospedagem/produção, política de descontos/contrapropostas, cancelamento/reagendamento, exclusividade/direitos de imagem, limites de negociação (o valor mínimo confidencial de cada contexto), objetivos comerciais/posicionamento (tratado à parte, qualitativo, não transacional).
- **Proveniência sempre visível**, alinhada à taxonomia real da ADR 0017 (`nature`): declarado por você (`declared_preference`/`declared_fact`) / aprendido em negociação real (`behavioral_observation`) / sugestão aguardando confirmação (`model_inference`, status `proposed`) — propor→confirmar antes de qualquer coisa entrar como fato, mesmo quando a Doopla já tem uma hipótese razoável.
- **Valores confidenciais nunca aparecem fora da conversa privada** — nem no painel externo da negociação simulada, nem em qualquer lugar que o contratante possa ver. Marcados com cadeado na visão geral.
- **Conhecer uma condição comercial não autoriza negociar ou fechar um booking sozinha** — a tela reconecta explicitamente com a autonomia já aprovada no protótipo 2 ("Negociar meus cachês"), nunca um mecanismo de autorização paralelo e novo.
- Conversa de aprendizado usa resposta rápida (chips), não texto livre simulando NLU que o protótipo não tem de verdade. Identidade visual e estrutura do dashboard aprovadas preservadas sem alteração.
- **Rodada 2 (correções da fundadora, 08/12) — corrige a lógica comercial, não só bugs de interface:**
  - **O mínimo confidencial é proteção, não meta.** A rodada 1 fazia a Doopla aceitar qualquer contraproposta acima do mínimo — corrigido: o Cenário 1 (Festivais) demonstra a Doopla recusando a primeira oferta do contratante e contrapropondo mais perto do cachê de referência, citando múltiplos fatores (época, relacionamento prévio) — nunca otimizando só por fechar o maior número de bookings.
  - **Bugs reais corrigidos, todos confirmados por ela direto no código**: (1) todo contexto levava à mesma conversa de casamentos — corrigido, a conversa de aprendizado agora lê o contexto aberto e muda de conteúdo de verdade; (2) o cachê de referência não influenciava a negociação — corrigido, cada cenário lê o valor real do contexto; (3) as rodadas eram fixas no código sem comparar contra o mínimo — corrigido, comparação numérica real; (4) mudar a autonomia reconstruía a conversa inteira e descartava decisões já tomadas — corrigido, nenhum cenário já resolvido é re-renderizado quando o toggle muda; (5) "Fechado! Confirmado" confundia preço negociado com booking confirmado — corrigido, toda resolução de preço vem com aviso explícito de que negociar valor, aprovar proposta, enviar proposta e confirmar booking são ações distintas, nenhuma delas fingida como concluída.
  - **5 cenários demonstrados, um por contexto**: dentro dos parâmetros autorizados (Festivais) · contraproposta que exige consulta (Casamentos) · contexto com informação insuficiente, nunca inventa valor (Eventos de moda) · exceção comercial pontual autorizada pelo profissional, sem alterar a regra permanente (Curadoria musical) · autonomia mudando no meio da negociação sem reescrever o histórico (Trabalhos internacionais).
  - **Aprendizado comercial**: uma observação pontual (ex. artista aceita excepcionalmente abaixo do mínimo) nunca vira preferência/restrição/autorização permanente — demonstrado concretamente: a exceção fica num histórico à parte (`exceptions`), o campo permanente do mínimo nunca é sobrescrito.
  - Preservado: nunca formulário longo, informação desconhecida fica desconhecida até existir evidência, nenhuma inteligência inferior no Básico (confirmado contra o catálogo já existente — ver `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §17), autonomia continua conceitual até alinhamento jurídico.
- **Registrado como requisito de implementação definitiva** (não resolvido no protótipo, que não tem motor de negociação real):
  - A inteligência de negociação real precisa pesar múltiplos fatores pra buscar a melhor condição possível — cachê de referência, histórico comercial, posicionamento profissional, perfil/relacionamento com o cliente, tipo/relevância da oportunidade, data/disponibilidade, despesas de deslocamento/produção, condições de pagamento, objetivos de carreira, potencial de relacionamento futuro — nunca um limiar binário "acima do mínimo = aceita". Isso é ADR 0015 (motor de negociação), não um motor paralelo.
  - **Negociar um valor, aprovar uma proposta, enviar uma proposta e confirmar um booking são 4 ações distintas** no modelo de dados real — nunca conflacionadas numa só.
  - **Histórico append-only**: uma mudança de autorização (ligar/desligar autonomia) nunca reescreve retroativamente uma decisão já tomada — cada decisão registra a configuração vigente no momento em que foi tomada.
  - O modelo de dados real precisa de **N contextos extensíveis por profissional, combináveis, inclusive com condições conflitantes entre si** — não um enum fixo de 5 (o protótipo usa o exemplo do DJ só como ilustração).
  - O aprendizado usa a arquitetura e taxonomia já existentes da ADR 0017 (`nature`/`kind`/`scope`) — nunca uma taxonomia paralela inventada pro protótipo. Ver detalhamento completo em `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §17.
  - A checagem de limite (contraproposta × mínimo confidencial) precisa acontecer no backend no momento da decisão, nunca só na UI; a autonomia "Negociar meus cachês" e os limites por contexto precisam ser auditáveis.
- **Rodada 3 (correções da fundadora, 08/12) — aprovação conceitual recebida, validação visual/funcional ainda em aberto:** ela pediu, antes de fechar a etapa, que Estratégia Comercial deixe de ser tratada como etapa isolada do onboarding e seja reconectada às competências do Intelligence Core já definidas no Master Plan original (Memory/Commercial/Hiring/Operational/Career/Network Intelligence), com isolamento de dados explícito entre artista/booker/equipe/agência/contratante. Registrado por completo em `docs/ai/decisions/0018-intelligence-core-competencias-compartilhadas.md`, incluindo: mapeamento do protótipo contra as competências já nomeadas (não um conceito novo); gap em aberto na `usage_scope` da ADR 0017 (precisa de mais granularidade que só "profissional × outro profissional"); confirmação de que consulta/correção já funciona tanto pelo painel quanto pela conversa (mesmo estado compartilhado); reforço de que ação pendente de execução revalida a autorização vigente no momento do clique, nunca a de quando apareceu na tela (Cenário 5); tabela completa protótipo×backend real×pendente (pedido 7) — nenhum teste deste protótipo testa o motor de negociação real. Personalidade e Voz (próximo protótipo) tratado como possível faceta de Operational Intelligence, **pendência explícita de confirmação**, não decisão.

Todos testados com Playwright (fluxo completo, navegação pra trás, viewports estreitos/curtos, zero erros de console) antes de publicar. Nenhuma implementação definitiva ou publicação em produção autorizada até aqui.

## H. Benchmarks incorporados (Huming, SuperAgent) — 03/12

Pesquisa pontual (web), não acesso direto aos produtos — tratar como direção, não como especificação fechada.

- **Huming** (gestão de carreira musical, assistente "Martina"): importação de contatos guiada por conversa, não por formulário — se o profissional não tem lista, a conversa mesma ajuda a construir uma; pedidos recebidos externamente (de um promotor, por exemplo) caem direto no dashboard do artista, sem lançamento manual; contrato gerado na plataforma ou PDF já existente enviado convergem pro mesmo lugar (nunca dois sistemas por formato).
- **SuperAgent** (agente de booking por IA, beta): o profissional configura **limites/regras de negócio** (cachê mínimo, condições) dentro dos quais o agente negocia sozinho, com visibilidade total do que foi feito — mais próximo de "autonomia por fronteira configurável" do que liga/desliga por ação. Direção relevante pra uma evolução futura da tela de autonomia (não implementada agora — ver nota abaixo).

**Aplicação nos próximos protótipos:** importação assistida por conversa (item 8, Materiais profissionais); oportunidades externas chegando automaticamente ao dashboard, nunca lançamento manual (item 9, Estratégia comercial — conecta com a distinção "identificar × abordar" já registrada acima); um único lugar pra material/contrato gerado ou enviado por fora, nunca dois sistemas (itens 8 e 11); **evolução futura da autonomia por limites/fronteiras configuráveis, não só liga/desliga por ação** — registrado aqui como direção validada por benchmark, a ser desenhada numa rodada própria depois que a versão liga/desliga atual estiver madura, nunca uma complexidade adicionada de uma vez sem necessidade (achado permanente da fundadora: simplicidade visual primeiro).
