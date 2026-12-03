# Master Upgrade do Onboarding — auditoria e proposta (§15 do pedido da fundadora)

- **Criado em:** 2026-12-03, por Claude Code (Principal AI Engineer), a partir do pedido completo da fundadora ("DOOPLA — MASTER UPGRADE DO ONBOARDING", 15 seções) + seu complemento imediato (toda etapa é pulável e editável depois).
- **Natureza deste documento:** auditoria + proposta, exatamente como pedido na seção 15 do texto original — **não é autorização de implementação**. Nenhuma migration, automação comercial ou publicação em produção acontece a partir deste documento sozinho.
- **Método:** cada afirmação abaixo vem de leitura direta do código (três auditorias dedicadas: fluxo de cadastro web, configurações web em `/dashboard/perfil/*` e correlatos, app nativo), nunca de suposição a partir de nomes de rota.
- **Relacionado:** ADR 0017 (DNA Criativo — arquitetura de memória/afinidade que as seções 02/03/14 abaixo alimentam); ADR 0004/0012 (memória, supersessão); ADR 0015 (Booking Ativo); `CONTRATO_INTEGRACAO_CHERIF.md`.

## Como ler este documento

Segue a ordem da seção 15 do pedido: primeiro a auditoria (itens 1–5: o que existe, o que é só visual, o que precisa reorganizar, o que é novo, o que depende do engenheiro de IA), depois a proposta de jornada (item 6) e as telas por plataforma (item 7).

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

**Não existe como configuração/preferência.** O que existe (`pro-generate-contract-form.tsx`) é geração por booking individual, parcial de propósito ("pagamento e cancelamento ainda não entram — dependem de validação jurídica em andamento"), sem opção de upload de contrato próprio, sem qualquer referência a DocuSign (zero no repositório inteiro). **Maior dependência externa de todo o pacote** — já registrado assim no contrato Cherif (seção 2 de lá): fornecedor, preço por envelope e revisão jurídica são bloqueios comerciais antes de qualquer linha de código, não um problema de engenharia.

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

## B. Jornada proposta — núcleo curto + configuração progressiva

A própria fundadora já deu o critério: "o cadastro inicial deve ser curto... configurações aprofundadas apresentadas progressivamente, conforme a necessidade". Minha recomendação de onde cortar:

**Núcleo do cadastro inicial (curto, sequencial, cada etapa pulável):**
1. Conta (já existe) + §01 Identidade (reorganizar: chips de sugestão + multi-atividade).
2. §04 Como a Doopla pode ajudar (reorganizar linguagem — já é rápido, já é multi-seleção, mantém o atrito baixo que já tem hoje).
3. §05 Biografia (reaproveitar o campo existente; "Criar com a Doopla" como opção adicional, não substituição).
4. §02 Universo criativo, oferecido mas explicitamente pulável **dentro** do núcleo, não só "depois" — é curto o suficiente (um link ou uma frase já basta) para não quebrar o ritmo, e a fundadora mesma disse que pode ser complementado depois em conversa.
5. §12 Encerramento.

**Por que não incluir §03 no núcleo:** objetivos de carreira pedem reflexão, não é um dado de "vinte segundos" como uma referência de Instagram — colocá-lo como prompt contextual nas primeiras conversas com a Doopla (olhinhos, não um formulário) respeita melhor o próprio princípio de IA-reduz-interface-manual (ADR 0016) do que forçá-lo no wizard.

**Configuração progressiva (fora do wizard, em `/dashboard`, sem bloquear uso):**
- §06 Materiais — card próprio em dashboard, prompt quando fizer sentido (ex.: primeira proposta recebida: "quer preparar um press kit agora?").
- §07 Estratégia comercial completa — o básico (`base_fee_cents`/`pricing_notes`) já existe e continua suficiente pro dia 1; o resto é "configuração avançada" literal, acessível a qualquer momento.
- §08 Autonomia — **não pode ficar escondida**, dado o tamanho da lacuna (nenhuma UI hoje sobre um gate que já decide coisas de verdade). Recomendo um prompt único, cedo (primeiro acesso ao dashboard, via olhinhos/card, não via wizard), com defaults conservadores (tudo manual/revisão humana até o profissional decidir abrir mão de alguma etapa) — nunca um default permissivo.
- §09 Comunicação/voz — progressiva por natureza: a pessoa ainda não viveu uma conversa da Doopla pra saber que estilo prefere. Sugerir depois das primeiras interações reais, não no primeiro minuto.
- §10 Contratos — bloqueado em fornecedor/jurídico; a UI de preferência ("Doopla" vs "meu próprio contrato") pode ser construída e ficar pronta antes disso, sem prometer assinatura.
- §11 Calibração — card opcional e explicitamente descartável em dashboard, nunca um questionário no meio do wizard.

**Resumibilidade (achado de §13, acima):** recomendo que o núcleo do wizard passe a persistir progresso no servidor (não só estado React), exatamente para honrar "pode pular e editar depois" além do tempo de uma única sessão de navegador — hoje isso não é verdade para a etapa de identidade/criativo/objetivos, só é verdade para o que já está depois da criação de conta.

## C. Telas por plataforma — sequenciamento recomendado

- **Web (desktop + mobile web):** é onde tudo isto já existe parcialmente — recomendo **começar e validar aqui primeiro**, reaproveitando a estrutura de wizard existente (`signup-form.tsx` + `PrepareForm.tsx`) em vez de uma reescrita, com o mesmo padrão full-bleed/responsivo já aprovado para o perfil (ADR implícita desta sessão) aplicado às novas telas.
- **Nativo:** auditoria confirma **zero onboarding hoje** — o app assume conta já criada no site, tela de login é só autenticação. Recomendo manter cadastro **só no web** por ora (reduz superfície duplicada, consistente com o fato de hoje não haver nenhuma divergência de schema entre as plataformas) e construir no nativo uma experiência mais leve de "primeiro acesso" para quem já tem conta — um tour curto reaproveitando dados já coletados no web, nunca repetindo o wizard inteiro. Configurações (§07–§11) no nativo são trabalho novo direto (não há o que reorganizar, confirmado: Configurações nativo hoje só tem conta/plano/WhatsApp/link/ajuda/exclusão), e recomendo esperar a versão web estar validada antes de portar, mesmo padrão seguido com o perfil full-bleed.

## D. O que fica registrado como decisão pendente, não resolvida aqui

- Taxonomia de memória (preferências/fatos/observações/contatos/autorizações) — **resolvida** nesta rodada, ver ADR 0017 §2.
- Checklist de prospecção ativa — **derivado** nesta rodada (não existia), ver ADR 0017 §5.
- Fornecedor de assinatura (DocuSign ou outro) — decisão comercial/jurídica da fundadora, fora do escopo de engenharia.
- Abordagem técnica de embeddings/ranking — recomendação registrada em ADR 0017 §6, pendente de revisão do ChatGPT.

## E. Reafirmando o que não muda

Nenhuma migration estrutural, ativação de automação comercial ou publicação em produção acontece a partir deste documento. Toda funcionalidade descrita como "em breve"/"depende de" deve aparecer honestamente como tal na UI (mesmo padrão já usado em `simulateConsult`/`simulateCompare` em `/encontrar` e no placeholder de áudio do `PrepareForm.tsx` atual) — nunca simulando que materiais, contratos ou inteligência de afinidade já funcionam antes de existirem de verdade.
