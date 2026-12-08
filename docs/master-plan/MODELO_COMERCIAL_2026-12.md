# Modelo Comercial da Doopla — estrutura definitiva (03/12/2026)

**Revisão com modelo financeiro completo — seção 5 é CONFIDENCIAL (referência interna de custo).**

- **Status:** decisão de produto **aprovada e definitiva** quanto à estrutura (planos, catálogo por plano, princípios) e quanto aos **preços** (R$ 49,90 / R$ 149,90 / R$ 299,90 / sob consulta). **Planejado** quanto à implementação — nenhuma migration, entitlement real ou cobrança foi alterada. Limites quantitativos exatos de uso (mensagens, colaboradores, prospecções, envelopes de assinatura etc.) seguem **não definidos**, pendentes de telemetria real — o modelo financeiro da seção 5 é cenário de planejamento, nunca fatura ou franquia.
- **Substitui:** as referências de preço do `DOOPLA_APP_MASTER_PLAN.md` original (R$29,90/R$69,90 — preservado como histórico em `docs/master-plan/originais/`, nunca editado).
- **Autorização:** exclusivamente documental, auditoria, especificação e prototipagem. Não autoriza migration de produção, integração de meio de pagamento, ativação de cobrança, alteração de assinatura real, automação comercial, merge ou deploy.
- **Revisão (03/12/2026, 2ª rodada):** catálogo por plano reescrito como matriz auditável (seção 2) e modelo financeiro completo com 23 componentes de custo incorporado (seção 5), a partir da revisão da fundadora com o ChatGPT (Head of AI, per `docs/ai/AI_ENGINEERING_CHARTER.md`). Refina — nunca substitui — as decisões já commitadas na rodada anterior deste documento.
- **Três conceitos distintos, nunca confundidos (correção da fundadora, 08/12):**
  1. **Catálogo vigente** — o que está realmente implementado e pode ser cobrado/usado hoje.
  2. **Catálogo planejado** — o conjunto completo de recursos que cada plano eventualmente terá (ex.: e-mail de representação e materiais profissionais **permanecem** Pro/Elite no catálogo planejado — seção 2 — mesmo sem código ainda).
  3. **Comunicação pública** — o que é efetivamente anunciado nas superfícies públicas (home, app, cadastro). **Só pode conter o catálogo vigente**, nunca o planejado — daí a correção pontual em `home.html` (não implementado ainda), nunca uma remoção do catálogo planejado.
  Retirar algo da comunicação pública por ainda não existir **nunca** significa retirá-lo da estratégia de produto.

## 1. Decisões da fundadora (substituem referências anteriores)

- Doopla (Básico) R$ 49,90/mês · Doopla Pro R$ 149,90/mês · Doopla Elite R$ 299,90/mês · Doopla para Agências: sob consulta, oferta B2B multiartista separada dos planos individuais.
- **Básico é a porta de entrada** — experiência essencial de representação **receptiva**, por texto. A pessoa precisa perceber valor real, gostar e querer evoluir pra um plano maior por conta própria — nunca um plano de entrada capado a ponto de frustrar. Mesmo assim, **sem recursos extras**: booker, Minha equipe, e-mail exclusivo de representação, voz/áudio, materiais profissionais assistidos, contratos inteligentes, assinatura digital, prospecção ativa, integrações avançadas e benefícios/cupons/descontos **começam no Pro**, nunca no Básico.
- **Comunidade ≠ benefícios — nunca confundir:** acesso à comunidade Doopla e à descoberta pública continuam disponíveis no Básico. O programa de benefícios exclusivos (cupons, descontos, parcerias) é **só Pro e Elite**. Nunca prometer parceria não contratada.
- **A qualidade da inteligência é a mesma em todos os planos** — DNA Criativo, memória individual/contextual necessária e segurança nunca são degradados por plano. As diferenças entre planos estão em **capacidade operacional, volume, recursos de gestão/colaboração, profundidade de análise e integrações** — nunca em qual modelo/qualidade de IA responde.
- **Sem** créditos, recargas, moeda virtual, cobrança por pergunta ou compra avulsa de capacidade de IA. Assinatura, com migração pra plano superior quando a operação crescer — nenhuma cobrança automática por excedente, todo upgrade é autorizado pelo usuário. Sem comissão obrigatória sobre cachê no modelo inicial.
- **Stripe NÃO está integrado.** Excluir o custo de Stripe das premissas financeiras atuais (seção 5) e não iniciar sua integração neste momento. PSP, pagamentos recorrentes e regras de cobrança das lojas iOS/Android continuam exigindo definição própria — não presumir taxas futuras nulas quando isso for decidido.

## 2. Catálogo por plano — matriz auditável

*(Catálogo-alvo: descreve a distribuição-alvo de recursos por plano, não equivale a funcionalidades já implementadas — ver `ROADMAP_MESTRE.md` pro vocabulário de status de cada peça.)*

| Recurso | Doopla (Básico) | Pro | Elite |
|---|---|---|---|
| Preço mensal (BR) | R$ 49,90 | R$ 149,90 | R$ 299,90 |
| Atendimento por texto, receptivo | Sim | Sim | Sim |
| Negociação, propostas, confirmação autorizada | Sim | Sim | Sim |
| Bookings | Até 5/mês | Ilimitados | Ilimitados |
| Agenda e acompanhamento essencial de bookings/pagamentos | Sim | Sim | Sim |
| CRM/histórico essencial, perfil profissional, bio editável | Sim | Sim | Sim |
| Memória individual, contexto e DNA Criativo | Núcleo necessário (mesma qualidade) | Sim | Sim |
| Autonomia, personalidade por texto, privacidade e correção | Sim | Sim | Sim |
| Comunidade Doopla e descoberta pública | Sim | Sim | Sim |
| **Benefícios, cupons e descontos exclusivos** | **Não** | Sim | Sim |
| Receber/transcrever/responder por voz e áudio | Não | Sim | Ampliado |
| E-mail exclusivo de representação | Não | Sim | Sim |
| Booker, Minha equipe, colaboradores, permissões granulares | Não | Sim | Equipe ampliada |
| Criação assistida de bio/press kit/portfólio/apresentação/riders | Não (bio manual) | Sim | Maior capacidade |
| Conferência inteligente de documentos, contratos inteligentes e assinatura digital | Não | Sim | Maior capacidade |
| Prospecção ativa e reativação comercial autorizadas | Não | Sim | Intensiva |
| Network Intelligence e Career Intelligence | Não (só descoberta/comunidade) | Sim | Maior profundidade |
| Planejamento de viagens e turnês | Não | Sim | Avançado |
| Múltiplos formatos de trabalho e condições avançadas | Configuração essencial | Sim | Sim |
| Importação ampla de histórico e integrações profissionais | Não (cadastro manual) | Sim | Ampliadas |
| Inteligência comercial/financeira | Essencial | Avançada | Estratégica |
| Suporte | Padrão | Padrão | Prioritário |
| Capacidade de referência interna (não é franquia) | 1x | ~3x | ~6x |
| Web + app nativo, mesmo usuário e estado sincronizados | Sim | Sim | Sim |

**Reafirmado:** booker e equipe própria entram a partir do Pro — nunca exclusividade do Elite. **O Elite não é uma inteligência diferente — é capacidade de operação, prospecção e profundidade estratégica superiores**, nunca um modelo de IA melhor. Pro e Elite herdam o mesmo núcleo de inteligência do Básico — nunca um motor paralelo.

O Básico mantém as regras essenciais de cachê, agenda, proposta, acompanhamento e aprovação necessárias pra cumprir a promessa receptiva — não anuncia criação inteligente de materiais, conferência de documentos ou assinatura digital, que são só Pro/Elite. O detalhamento fino desta matriz (ex. exatamente quais benefícios, quais integrações) é uma proposta de distribuição coerente com a regra da fundadora de retirar extras do Básico — validar limites e detalhes específicos antes de publicar. "Bookings ilimitados" não equivale a consumo ilimitado de serviços externos (ver seção 5). Segurança, consentimento, isolamento de dados, histórico, exportação/correção e revogação **nunca** são paywall — disponíveis em todos os planos.

### Doopla para Agências (B2B/Enterprise)

Produto **Enterprise**, voltado a operações empresariais de representação artística: múltiplos artistas, equipes, gestão centralizada, condições comerciais personalizadas. Painel centralizado de bookers · gestão de roster · equipes e permissões granulares · inteligência comercial multiartista · Talent Scouting · Network Intelligence · prospecção multiartista · gestão de comissões · indicadores comerciais/operacionais · capacidade dimensionada pela operação. Preserva o programa de parceria/qualificação de agências já definido, sem fixar preço ou comissão nova agora; não retirar acesso de relações legadas sem transição aprovada.

### Doopla for Bookers — linha de produto própria (decisão da fundadora, 03/12/2026)

Público **diferente** de Agências: o booker independente — muitas vezes pessoa física, sem CNPJ, que administra a carreira de um ou mais artistas por conta própria (não convidado por nenhum artista específico). **Monetização ainda não definida** — avaliar modelo antes de fixar preço e limites (ver `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` pra apresentação completa de como funciona hoje, sob o nome técnico "Booker Pro"). Preservar usuários e vínculos existentes enquanto esta decisão não for concluída.

**Três experiências nunca confundidas entre si:**
1. **Booker convidado por um artista** — acesso contemplado dentro da assinatura Pro/Elite do próprio artista, dentro dos limites contratados, **sem exigir uma segunda assinatura** do booker. Já implementado e corretamente gated (`hasDooplaPro()` no artista, nunca no booker).
2. **Doopla for Bookers** — o booker independente constrói sua própria carteira, assina (ou não, se for o plano básico gratuito) por conta própria, sem relação com a assinatura de nenhum artista específico. Preço/limites em avaliação.
3. **Doopla para Agências** — operação empresarial B2B multiartista, condições personalizadas, sob consulta.

**Nunca duplicar cobrança nem canibalizar:** a mesma pessoa pode, em tese, ser booker convidado por um artista Pro (grátis, dentro da assinatura dele) e também ter sua própria conta Doopla for Bookers pra outros artistas que não a convidaram — são vínculos/assinaturas independentes, nunca a mesma coisa cobrada duas vezes.

## 3. CMO — aquisição, posicionamento e conversão

- Home simples: "Toda carreira merece sua Doopla." Preservar a busca de talentos na home; três preços e uma comparação detalhada acessível, sem virar a home uma tabela extensa.
- Taglines por plano: Básico — "Sua representante inteligente." (até 5 bookings, atendimento por texto, agenda, comunidade) · Pro — "Sua carreira conectada." (booker, equipe, e-mail, voz, materiais, contratos e benefícios — **sempre descritos só depois da ativação real existir**, nunca divulgar funcionalidade ainda indisponível como já operacional) · Elite — "Sua operação ampliada." (capacidade, prospecção e inteligência estratégica maiores, nunca "IA superior").
- Comunidade e descoberta geram **aquisição**; cupons/benefícios (Pro/Elite) geram **pertencimento e retenção**. Vantagens financiadas por parceiros precisam ser negociadas de verdade, com rastreio de resgate/custo/conversão/renovação e regras de validade/consentimento — nunca cupom fictício, nunca associar exclusividade à qualidade artística.
- Upgrade **contextual**, depois de valor entregue ou perto de um limite de capacidade — nunca bloquear ação em curso, nunca criar pressão artificial.
- A testar: ativação, retenção e conversão Básico→Pro→Elite; CAC por canal; LTV; margem; resgates e churn. Um trial de 7 dias sem cartão **está ativo em produção hoje** (confirmado por auditoria de código, 03/12/2026 — trigger `handle_new_user`), não é só material antigo — considerar isso na comunicação e na transição pro novo catálogo de preços, inclusive decidir se o Elite entra no mesmo trial.
- Foco de entrada: DJs e músicos, expandindo pra outras categorias criativas com playbooks e provas de retenção próprias. Preservar posicionamento AI-first, comunidade cultural, identidade editorial e os olhinhos. **Nunca** ERP, distribuição musical, bilheteria ou merchandising — DNA da Doopla (ver `RECONCILIACAO_ROADMAP_MESTRE_2026-12.md`).

## 4. Admin e controle de custos

Reaproveitar `usage_cost`/`admin/ia-custo` (já existente, real — não criar sistema paralelo). Evoluir pra medir, por usuário/plano/organização/evento/booking/negociação: modelo e tokens de IA (cache/retries incluídos); categoria e entrega de WhatsApp; e-mails; caixas de representação; minutos de voz; consultas de pesquisa/dados externos; armazenamento/egress; envelopes de assinatura; suporte humano; resgates de benefícios; impostos; infraestrutura — **incluindo o custo de usuários gratuitos, contratantes, abuso, CRM, backups, segurança, desenvolvimento, lojas de app e compliance**, sem duplicar custo compartilhado entre categorias. Separar sempre **gasto real** (fatura), **orçamento** (meta) e **previsão** (cenário) — nunca tratar um pelos outros.

**Antes de publicar qualquer limite quantitativo:** dados reais de beta, faturas reais (não só catálogo de preço público), percentis p50/p90/p99 de uso, margem por coorte, estresse de câmbio/custo, custo de abuso e continuidade de obrigações já assumidas (nunca interromper abruptamente negociação em andamento, booking confirmado, cobrança ou compromisso já assumido ao atingir um limite operacional — desenhar aviso antecipado, upgrade e continuidade seguros). Nunca expor ao usuário a complexidade interna de tokens/processamento.

### 4.1 Margem projetada vs. margem observada (distinção obrigatória, pedido da fundadora)

**Nunca tratar como a mesma coisa.** Toda margem calculada neste documento (seção 5) é **projetada** — um cenário de planejamento, com premissas de preço/volume explícitas, nunca dado medido. **Margem observada** só existe depois que houver cobrança real (Stripe/PSP) e custo real reconciliado por assinante — hoje ela **não está disponível** (correção da fundadora, 08/12: "indisponível" é diferente de "0%" — não há cobrança real nem custo medido além de IA-texto, então não existe sequer uma margem observada pra medir, nunca uma margem observada ruim ou nula). Qualquer painel futuro de margem no Admin precisa mostrar as duas lado a lado, com a observada rotulada "N/D — ainda sem cobrança real" enquanto essa condição persistir, nunca como "0%".

### 4.2 Estrutura de rastreamento de custo real — IA e WhatsApp (por usuário, plano, funcionalidade e volume)

Pedido da fundadora: priorizar IA e WhatsApp (maior custo hoje, ver seção 5.1) antes dos outros 21 componentes. Proposta de schema, generalizando o padrão já real de `ai_usage_events` (ver `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §6) — nenhuma migration aplicada, só o desenho:

```
usage_cost_events
  id                  uuid
  occurred_at         timestamptz
  profile_id          uuid        -- quem gerou o custo
  plan_snapshot       text        -- 'doopla' | 'pro' | 'elite', no momento do evento (nunca recalculado depois)
  component           text        -- 'ai_text_in' | 'ai_text_out' | 'whatsapp_utility' | 'whatsapp_marketing' | ... (os 23 do modelo)
  feature             text        -- qual funcionalidade do produto gerou: 'atendimento' | 'negociacao' | 'prospeccao' | 'confirmacao_booking' | ...
  quantity            numeric     -- tokens, mensagens, minutos — unidade depende do componente
  unit                text        -- 'tokens' | 'mensagens' | 'minutos' etc.
  cost_cents_estimate integer     -- calculado na hora, com a tarifa configurada (ver 5.2.1)
  cost_cents_actual   integer null -- preenchido só quando a fatura real do provedor for reconciliada — é isto que vira "observado"
```

- **Por usuário:** `group by profile_id`.
- **Por plano:** `group by plan_snapshot` (nunca o plano atual do usuário — o snapshot no momento do evento, pra não distorcer histórico se a pessoa mudar de plano depois).
- **Por funcionalidade:** `group by feature` — responde "o que gera mais custo": atendimento, negociação, prospecção etc.
- **Por volume de utilização:** `group by profile_id, component` com `sum(quantity)` — responde "quem usa mais" antes de pensar em limite quantitativo.
- **Projetado vs. observado:** `cost_cents_estimate` é sempre preenchido (na hora); `cost_cents_actual` só quando houver reconciliação manual/automática contra fatura real — a diferença entre os dois é exatamente a pergunta "a tarifa configurada bate com o que é cobrado de verdade" (ver seção 5.2.1).

**Minha recomendação:** instrumentar primeiro `ai_text_in`/`ai_text_out` (já parcialmente existe, só generalizar a tabela) e `whatsapp_utility`/`whatsapp_marketing` (hoje zero instrumentação) — são os 2 componentes que a fundadora pediu pra priorizar, e já têm volume real de tráfego (WhatsApp é produção) pra validar a instrumentação rápido.

## 5. Premissas financeiras revisadas — modelo completo (03/12/2026)

**CONFIDENCIAL — referência interna de planejamento, não fatura nem despesa auditada.** Preços aprovados pela fundadora; os valores de consumo, tributação, câmbio, mix de planos, custos fixos e CAC/churn abaixo são **hipóteses editáveis de planejamento, não limites do produto**. Câmbio de planejamento R$ 5,20/USD (não é cotação de mercado no momento da leitura). **Sem Stripe integrado — custo de Stripe = R$ 0 neste cenário.** Outros meios de pagamento e comissões de loja entram só quando definidos; a receita projetada pressupõe cobrança futura válida, nunca receita já realizada.

### 5.1 Custo direto estimado por assinatura / mês

| Componente | Doopla | Pro | Elite | Premissa de volume (Básico/Pro/Elite) |
|---|---:|---:|---:|---|
| WhatsApp serviço/utilidade/autenticação | R$ 4,20 | R$ 10,50 | R$ 21,00 | 120 / 300 / 600 × R$ 0,035/mensagem faturável |
| WhatsApp marketing | R$ 0,00 | R$ 4,83 | R$ 12,87 | 0 / 15 / 40 × R$ 0,3217/mensagem faturável |
| IA texto — entrada | R$ 3,12 | R$ 7,80 | R$ 15,60 | 0,8 / 2 / 4 milhões de tokens × US$ 0,75/milhão |
| IA texto — saída | R$ 2,34 | R$ 5,85 | R$ 11,70 | 0,1 / 0,25 / 0,5 milhão de tokens × US$ 4,50/milhão |
| Embeddings/memória/ranking | R$ 0,15 | R$ 0,45 | R$ 0,90 | 1 / 3 / 6 × R$ 0,15/provisão mensal |
| E-mail transacional (login/avisos) | R$ 0,10 | R$ 0,21 | R$ 0,36 | 20 / 40 / 70 × R$ 0,0052/mensagem |
| Caixa exclusiva de representação | R$ 0,00 | R$ 5,20 | R$ 5,20 | 0 / 1 / 1 × US$ 1/caixa/mês |
| E-mail de representação | R$ 0,00 | R$ 0,62 | R$ 1,56 | 0 / 120 / 300 × R$ 0,0052/mensagem |
| Transcrição de áudio | R$ 0,00 | R$ 0,31 | R$ 0,94 | 0 / 20 / 60 min × US$ 0,003/min |
| Síntese de voz | R$ 0,00 | R$ 0,78 | R$ 2,34 | 0 / 10 / 30 min × US$ 0,015/min |
| Pesquisa/dados externos | R$ 0,00 | R$ 2,40 | R$ 6,40 | 0 / 30 / 80 × R$ 0,08/consulta |
| Geração/exportação de materiais | R$ 0,00 | R$ 1,50 | R$ 3,75 | 0 / 2 / 5 × R$ 0,75/material |
| DocuSign/assinatura digital | R$ 0,00 | R$ 10,67 | R$ 21,33 | 0 / 2 / 4 × R$ 5,3333/envelope |
| Banco de dados e consultas | R$ 0,55 | R$ 1,10 | R$ 1,65 | 1 / 2 / 3 × R$ 0,55/provisão mensal |
| Backend/filas/execução | R$ 0,75 | R$ 1,50 | R$ 3,00 | 1 / 2 / 4 × R$ 0,75/provisão mensal |
| Armazenamento e tráfego | R$ 0,40 | R$ 1,20 | R$ 2,40 | 1 / 3 / 6 × R$ 0,40/provisão mensal |
| Logs/monitoramento/segurança | R$ 0,30 | R$ 0,60 | R$ 1,20 | 1 / 2 / 4 × R$ 0,30/provisão mensal |
| OTP/identidade/notificações | R$ 0,25 | R$ 0,50 | R$ 0,75 | 1 / 2 / 3 × R$ 0,25/provisão mensal |
| Suporte e revisão humana variável | R$ 1,50 | R$ 3,00 | R$ 6,00 | 1 / 2 / 4 × R$ 1,50/provisão mensal |
| Benefícios e cupons | R$ 0,00 | R$ 1,00 | R$ 2,00 | 0 / 1 / 2 × R$ 1,00/provisão mensal |
| Integrações/sincronizações | R$ 0,00 | R$ 1,00 | R$ 2,00 | 0 / 2 / 4 × R$ 0,50/provisão mensal |
| Equipe/acessos adicionais | R$ 0,00 | R$ 1,00 | R$ 2,00 | 0 / 2 / 4 × R$ 0,50/provisão mensal |
| Reserva de falhas/retries/abuso | R$ 0,75 | R$ 1,50 | R$ 3,00 | 1 / 2 / 4 × R$ 0,75/provisão mensal |
| **Total operacional direto** | **R$ 14,41** | **R$ 63,52** | **R$ 127,95** | Sem Stripe; sem rateio de custo fixo |

### 5.2 Margem de contribuição por plano

| Indicador | Doopla | Pro | Elite |
|---|---:|---:|---:|
| Preço aprovado | R$ 49,90 | R$ 149,90 | R$ 299,90 |
| Tributo estimado (6%) | R$ 2,99 | R$ 8,99 | R$ 17,99 |
| Orçamento operacional pra meta de 65% | R$ 14,47 | R$ 43,47 | R$ 86,97 |
| Custo operacional simulado | R$ 14,41 | R$ 63,52 | R$ 127,95 |
| Contribuição antes de fixos e aquisição | R$ 32,49 | R$ 77,39 | R$ 153,95 |
| Margem de contribuição | 65,1% | 51,6% | 51,3% |

**A meta de 65% não está demonstrada pra Pro/Elite** neste cenário — só o Básico bate a meta. Não definir franquia de uso com base nesses números sem telemetria real. Notas de leitura: DocuSign a R$ 213,33/mês (cobrança anual, 40 envelopes de referência) depende do mínimo contratado, ocupação e excedente — no beta, ociosidade aumenta o custo efetivo; prospecção usa mensagem de marketing (não utilitária) — nunca abordar sem autorização/consentimento; caixa de e-mail exclusiva é cenário Resend, não provedor contratado; voz é só Pro/Elite, custo de IA de áudio nunca entra no Básico.

### 5.2.1 Correção pós-auditoria de código real (03/12/2026, Frente 3) — memória de cálculo completa

**O que mudou:** o preço de IA assumido na seção 5.1 (US$0,75 entrada / US$4,50 saída por milhão de tokens) era referência pública de mercado. A auditoria de código (`ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md`) encontrou o modelo **realmente configurado em produção** (`src/lib/admin/ai-pricing.ts`, gpt-5-mini, confirmado por grep direto no arquivo): **US$0,25 entrada / US$2,00 saída** — 3x e 2,25x mais barato, respectivamente. Nenhuma outra premissa do modelo financeiro mudou (câmbio, volumes, demais 21 componentes).

**Memória de cálculo, componente por componente (câmbio R$5,20/USD em ambos os cenários):**

| | Doopla (0,8M in / 0,1M out) | Pro (2M in / 0,25M out) | Elite (4M in / 0,5M out) |
|---|---:|---:|---:|
| IA entrada — premissa antiga (0,8/2/4 × US$0,75/milhão × 5,20) | R$ 3,12 | R$ 7,80 | R$ 15,60 |
| IA saída — premissa antiga (0,1/0,25/0,5 × US$4,50/milhão × 5,20) | R$ 2,34 | R$ 5,85 | R$ 11,70 |
| **Subtotal IA — premissa antiga** | **R$ 5,46** | **R$ 13,65** | **R$ 27,30** |
| IA entrada — preço real (0,8/2/4 × US$0,25/milhão × 5,20) | R$ 1,04 | R$ 2,60 | R$ 5,20 |
| IA saída — preço real (0,1/0,25/0,5 × US$2,00/milhão × 5,20) | R$ 1,04 | R$ 2,60 | R$ 5,20 |
| **Subtotal IA — preço real** | **R$ 2,08** | **R$ 5,20** | **R$ 10,40** |
| **Economia de IA (antiga − real)** | R$ 3,38 | R$ 8,45 | R$ 16,90 |
| Custo operacional total — antigo (seção 5.1) | R$ 14,41 | R$ 63,52 | R$ 127,95 |
| **Custo operacional total — recalculado** (total antigo − economia de IA) | **R$ 11,03** | **R$ 55,07** | **R$ 111,05** |
| Contribuição recalculada (preço − tributo − custo recalculado) | R$ 35,88 | R$ 85,84 | R$ 170,86 |
| **Margem de contribuição recalculada** | **71,9%** | **57,3%** | **57,0%** |
| Margem antiga (referência) | 65,1% | 51,6% | 51,3% |
| **Variação (pontos percentuais)** | **+6,8 p.p.** | **+5,7 p.p.** | **+5,7 p.p.** |

**Por que a redução de custo de IA não se traduz 1:1 em aumento de margem (pergunta da fundadora, 03/12):** a IA é só **um dos 23 componentes de custo**, e sua participação no custo total **difere por plano** — exatamente por isso o impacto no Básico é maior que no Pro/Elite:

| | Doopla | Pro | Elite |
|---|---:|---:|---:|
| IA como % do custo total (premissa antiga) | 5,46/14,41 = **37,9%** | 13,65/63,52 = **21,5%** | 27,30/127,95 = **21,3%** |
| Queda no subtotal de IA (antiga → real) | −61,9% | −61,9% | −61,9% |
| Queda no custo **total** (antiga → real) | −23,5% | −13,3% | −13,2% |

A IA cai **61,9%** em todos os planos (mesma proporção, porque é a mesma tarifa aplicada aos mesmos volumes) — mas o Básico sente mais porque, lá, a IA é quase 38% do custo total; no Pro/Elite, DocuSign, voz, e-mail de representação, pesquisa, materiais, benefícios e integrações (nenhum dos quais existe no Básico) já respondem por quase 80% do custo, e nenhum desses componentes mudou. Por isso o Básico ganha +6,8 pontos de margem e Pro/Elite ganham +5,7 — a diferença entre os dois últimos é pequena porque a economia de IA, como proporção do **preço** de cada plano, é quase idêntica (R$8,45/R$149,90 = 5,64% vs. R$16,90/R$299,90 = 5,64%), já que os volumes de IA assumidos escalam na mesma proporção que os preços (1x/3x/4x volumes ≈ 1x/3x/6x preços, não exatamente igual — por isso Pro e Elite não dão exatamente o mesmo ganho em pontos percentuais, mas ficam muito próximos).

**Sobre "tarifa efetivamente faturada" (pedido explícito da fundadora):** o que confirmei é que `src/lib/admin/ai-pricing.ts` tem US$0,25/US$2,00 por milhão de tokens **configurado em código**, com comentário atribuindo a data e o modelo (gpt-5-mini). **Não tenho acesso à fatura real do provedor de IA** (portal de billing externo, fora deste repositório e desta sessão) — não posso confirmar que o valor configurado é idêntico ao que está sendo efetivamente cobrado hoje (poderia haver desconto de volume, tier diferente, ou a configuração pode estar desatualizada em relação a um reajuste do provedor, do mesmo jeito que `market.ts` estava desatualizado em relação ao preço aprovado). **Recomendo:** confirmar com a fatura real (portal do provedor) antes de tratar os R$11,03/R$55,07/R$111,05 como custo definitivo — o valor configurado é o melhor dado disponível no código, não uma confirmação financeira.

Ainda não bate 65% no Pro/Elite em nenhum dos dois cenários. **Nenhum dos dois cálculos é telemetria real** — são dois cenários de planejamento com premissas de preço diferentes, não uma terceira verdade. A auditoria também confirmou: só 2 dos 23 componentes de custo (IA texto entrada/saída) são medidos hoje em código real (`ai_usage_events`), e mesmo esses 2 são estimativa de tokens, nunca fatura — os outros 21 não têm nenhuma instrumentação ainda (ver proposta de arquitetura em `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §6).

### 5.3 Receita, contribuição, aquisição e escala (cenário, não previsão de caixa)

Mix hipotético: 60% Básico, 30% Pro, 10% Elite. ARPU R$ 104,90; custo direto médio R$ 40,50; contribuição unitária antes de comunidade/fixos R$ 58,11 (55,4%). Hipótese de 2 membros gratuitos ativos por assinante a R$ 0,75/mês (infra marginal, moderação, descoberta, suporte) → contribuição ajustada R$ 56,61. Churn de planejamento 6%/mês; CAC histórico R$ 81 (não medido ainda). LTV simplificado = contribuição ajustada / churn; CAC de reposição mensal = pagantes × churn × CAC.

| Pagantes | MRR | ARR anualizado | Contribuição mensal pós-comunidade, pré-fixos | Resultado ilustrativo pós-fixos e CAC de reposição |
|---:|---:|---:|---:|---:|
| 100 | R$ 10.490,00 | R$ 125.880,00 | R$ 5.660,77 | R$ -24.825,23 |
| 1.000 | R$ 104.900,00 | R$ 1.258.800,00 | R$ 56.607,70 | R$ 21.747,70 |
| 5.000 | R$ 524.500,00 | R$ 6.294.000,00 | R$ 283.038,50 | R$ 228.738,50 |
| 10.000 | R$ 1.049.000,00 | R$ 12.588.000,00 | R$ 566.077,00 | R$ 487.477,00 |

Exemplo de fixos mensais R$ 30 mil (cenário, não folha real): engenharia/produto, liderança/operação, CMO/marketing institucional, infraestrutura-base, contábil/jurídico/compliance, suporte fixo, administração — preencher com faturas/salários reais antes de qualquer orçamento de caixa. Cenários de 36 meses (planilha, trajetória linear entre marcos anuais): conservador 150/600/1.400 pagantes, base 350/1.800/4.800, otimista 750/4.500/14.700 (marcos iniciais são hipóteses novas; ano 3 retoma o BP histórico). Sem receita de agências/comissão/fintech no cenário B2C. **Não representa previsão de caixa completa** — faltam capital inicial, investimentos, tributos efetivos, data de pagamento, folha real, capital de giro, taxas de pagamento/loja e despesas contratuais reais.

### 5.4 Fontes e estado de integração

- OpenAI — developers.openai.com/api/docs/pricing (texto US$0,75/US$4,50 por milhão tokens entrada/saída; transcrição US$0,003/min). Preço de síntese de voz é reserva de planejamento, não decisão de modelo.
- Meta WhatsApp — developers.facebook.com/docs/whatsapp/pricing; tabela BR de 01/10/2026 consultada via blog de terceiro — considerar franquia por número/conta, categoria, impostos, volume, moeda, BSP e fatura real antes de fixar.
- Resend — resend.com/pricing (caixa adicional US$1/mês de referência; tarifa por mensagem é hipótese do modelo).
- DocuSign — ecom.docusign.com/pt-BR/plans-and-pricing (referência pública, não contratada — licença/volume a negociar).
- Supabase (supabase.com/pricing) e Vercel (vercel.com/pricing): rateio marginal e fixos são hipóteses, não despesas conhecidas.
- Impostos 6% e CAC R$81/churn 6%: hipóteses históricas do BP, não parecer tributário nem métrica observada. **Nenhum custo de Stripe no cenário.** Demais quantidades/mix/câmbio/custos de comunidade e fixos: hipóteses internas de planejamento de 03/12/2026.

## 6. Segurança de assinatura e permissões (reafirma regras já aprovadas)

Nenhuma funcionalidade paga liberada só por flag · entitlement exige confirmação válida de pagamento ou autorização administrativa auditada · permissão verificada no backend, nunca só na interface · nenhum upgrade automático com cobrança sem autorização · revalidar permissões em ações já enfileiradas, inclusive as que dependem de voz/e-mail/benefícios/materiais/assinatura/prospecção/equipe · preservar histórico/dados/contratos/bookings em qualquer mudança de assinatura · preservar separação entre artistas/equipes/agências · nunca alterar assinatura existente nem aplicar valor novo retroativamente sem política de transição aprovada. Testes a prever: upgrade, downgrade, renovação, falha de pagamento, cancelamento, estado legado, sincronização entre dispositivos.

## 7. Atualização omnicanal obrigatória (quando a implementação for autorizada)

Inventariar e auditar toda ocorrência de preço/plano/gate em: site institucional (desktop e mobile), web mobile, página de preços/comparativo, cadastro/onboarding, dashboard do artista, painel do booker, Minha equipe, **comunidade**, **benefícios**, configurações de assinatura, app iOS, app Android, Admin, backend, entitlements, notificações, e-mails/comunicações comerciais, FAQ/suporte, jurídico, documentação técnica/comercial, billing e arquitetura de pagamento (Stripe/PSP — ainda não integrado, ver seções 1 e 5). **Uma única fonte de verdade** para planos/preços/funcionalidades/limites/entitlements/permissões — nunca hardcoded separadamente em cada interface, nunca em moeda/território divergente. Autorização sempre no servidor pra voz/e-mail/benefícios-resgates/materiais/assinatura/prospecção/equipe e demais extras — nenhum acesso pago só por flag. Mesmo usuário e estado em web/app; revalidar autorização imediatamente antes de executar ações em fila. Testar upgrade/downgrade/falha de pagamento/cancelamento/estado legado; comunicar transição sem retroatividade nem cobrança sem autorização. **Não publicar capacidade planejada como já disponível.** Preparar tudo isso na branch `commercial-catalog-spec`, com evidência de auditoria de código, matriz de estado real e screenshots antes da revisão — ver `docs/master-plan/ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md`. Nenhuma alteração de preço de assinatura vigente, Stripe, PSP, migration, merge ou deploy sem gate de aprovação separado.

## 8. Engenharia — sem motores paralelos

Preservar tudo já definido sobre DNA Criativo, memória evolutiva, Network Intelligence, Career Intelligence, Booking Ativo e negociação agente-a-agente (ver `docs/ai/decisions/0017-dna-criativo-memoria-afinidade.md` e `docs/master-plan/CONTRATO_INTEGRACAO_MIGUEL.md` §5) — **nenhum motor paralelo** de inteligência, matching, memória ou controle de custo. Separar sempre capacidade (o que o plano libera) de autorização (o que o usuário efetivamente consentiu) — um controle de autonomia nunca pré-autoriza um recurso que o plano ainda não libera. Continuar a sequência de protótipos já aprovada; **não expandir unilateralmente** o contrato comercial de Miguel (US$ 2.400/6 semanas) — qualquer evolução de escopo (Network Intelligence, Booking Ativo, comparação de talentos, hirer intelligence, agente-a-agente) é proposta formal em `CONTRATO_INTEGRACAO_MIGUEL.md` §5, nunca um adendo informal.

## 9. Apresentação visual (quando desenhada)

Manter identidade visual atual. Três planos individuais apresentados de forma minimalista, elegante, objetiva:
- Doopla — R$ 49,90 — "Sua representante inteligente."
- Doopla Pro — R$ 149,90 — "Sua carreira conectada."
- Doopla Elite — R$ 299,90 — "Sua operação ampliada."

Agências em comunicação B2B própria. Comparação detalhada disponível sem virar a home uma tabela extensa. Preservar busca de talentos na home, estrutura do site e design system existentes — **não redesenhar o dashboard do artista**. Nunca divulgar funcionalidade ainda indisponível como se já estivesse operacional.

## 10. O que isto não é

Não aprova migration, integração de meio de pagamento, ativação de cobrança real, alteração de assinatura existente, automação comercial, publicação em loja, merge ou deploy. Não fixa os limites quantitativos exatos de uso por plano (pendente de telemetria real de beta — ver seção 5). Não substitui a necessidade de uma especificação omnicanal própria (inventário de superfícies, matriz de funcionalidades, arquitetura de entitlements, estratégia de transição, screenshots, critérios de aceitação) — ver `docs/master-plan/ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` (branch `commercial-catalog-spec`), em preparação. Não autoriza expandir unilateralmente o contrato de Miguel (ver `CONTRATO_INTEGRACAO_MIGUEL.md` §5).
