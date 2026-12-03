# Especificação comercial omnicanal — planos Doopla (em preparação)

- **Branch isolada:** `commercial-catalog-spec`, a pedido explícito da fundadora ("preparar a especificação comercial dos três planos e sua implementação omnicanal em um PR separado").
- **Status:** esqueleto criado em 03/12/2026, inventário de superfícies ampliado na mesma data (2ª rodada) com comunidade e benefícios como superfícies próprias — a pedido explícito da fundadora, repetido em duas mensagens. As seções abaixo marcadas **[PENDENTE]** ainda precisam do trabalho de auditoria/levantamento real — este documento ainda não é a entrega completa pedida.
- **Base de decisão:** `docs/master-plan/MODELO_COMERCIAL_2026-12.md` (estrutura de planos/preços/catálogo já definitiva, agora como matriz auditável em §2, com modelo financeiro completo em §5).
- **Autorização:** documental e de especificação apenas. Não autoriza migration, ativação de cobrança, alteração de assinatura real, merge ou deploy.

## 1. Inventário de superfícies afetadas [PENDENTE — auditoria de código necessária]

Lista de partida (da instrução da fundadora, seção 9), cada uma precisa de uma linha própria depois da auditoria: arquivo(s) reais envolvidos, estado atual (hardcoded / dinâmico / ausente), o que muda.

| Superfície | Estado atual | O que muda | Auditado? |
|---|---|---|---|
| Site institucional (desktop/mobile) | — | — | Não |
| Página de preços/comparativo | — | — | Não |
| Cadastro/onboarding | — | — | Não |
| Dashboard do artista | — | — | Não |
| Painel do booker | — | — | Não |
| Minha equipe | — | — | Não |
| **Comunidade** | — | — | Não |
| **Benefícios** | — | — | Não |
| Configurações de assinatura | — | — | Não |
| App iOS | — | — | Não |
| App Android | — | — | Não |
| Admin | — | — | Não |
| Backend/entitlements | — | — | Não |
| Billing/Stripe | — | — | Não |
| E-mails/comunicações comerciais | — | — | Não |
| FAQ/suporte | — | — | Não |
| Documentação técnica/comercial | — | — | Não |

**Comunidade e benefícios são duas linhas distintas, nunca uma só** — reflete a decisão da fundadora de que acesso à comunidade (Básico+) e acesso a benefícios exclusivos (Pro+) são coisas diferentes (`MODELO_COMERCIAL_2026-12.md` §1). "Dashboard do artista" e "painel do booker" cobrem web desktop e web mobile responsivo — não é uma superfície própria separada, salvo se a auditoria encontrar uma divergência real de comportamento entre os dois.

## 2. Matriz de funcionalidades por plano [PARCIALMENTE RESOLVIDO — ver `MODELO_COMERCIAL_2026-12.md` §2]

A matriz funcionalidade × plano já existe pra Doopla/Pro/Elite em `MODELO_COMERCIAL_2026-12.md` §2 (célula Sim/Não/capacidade diferenciada) — não precisa ser recriada aqui. Falta **[PENDENTE]**: (a) coluna própria pra Agências (hoje só descrita em prosa, §2 do mesmo documento); (b) mapear cada linha da matriz pra uma chave real de entitlement (extensão de `subscription_entitlement`, ver seção 4 abaixo) — a matriz comercial e a chave de código ainda não têm correspondência 1:1 documentada.

## 3. Diferença entre funcionalidades existentes e futuras [PENDENTE]

Pra cada item do catálogo (seção 3 do Modelo Comercial): já **implementado** (código real) / **prototipado** (desenho, sem backend) / **planejado** (nenhum artefato ainda). Crítico pra nunca vender no site o que ainda não existe (achado permanente da fundadora).

## 4. Proposta de arquitetura de entitlements e limites [PENDENTE]

Como representar capacidade/limite por plano sem hardcode espalhado — provável extensão de `subscription_entitlement` (ver `CONTRATO_INTEGRACAO_MIGUEL.md`). Decisão de arquitetura real, não deve ser presumida aqui sem alinhamento com Miguel/ChatGPT.

## 5. Estratégia de transição comercial [PENDENTE]

Assinantes atuais nos preços antigos (R$29,90/R$69,90, se algum existir em produção) — política de transição, nunca aplicar valor novo retroativamente sem acordo (já reafirmado em `MODELO_COMERCIAL_2026-12.md` §6).

## 6. Dependências de implementação [PENDENTE]

Depende de: alinhamento Miguel/ChatGPT sobre arquitetura de entitlements; medição real de custo (`usage_cost`) antes de fixar limites quantitativos — modelo financeiro de planejamento já entregue (`MODELO_COMERCIAL_2026-12.md` §5, 23 componentes de custo), mas ainda não é telemetria real, não reduz esta pendência, só a instrumenta; decisão de provedor de pagamento/billing (Stripe explicitamente não integrado agora, ver §5 do mesmo documento — não escolhido como decisão final, ver Anexo C do Master Plan original).

## 7. Screenshots desktop/mobile/app [PENDENTE]

Requer protótipo visual da página de preços e das telas de assinatura — ainda não desenhado.

## 8. Critérios de aceitação e testes [PENDENTE]

Rascunho de partida (expandir depois da arquitetura de entitlements): upgrade/downgrade real sem perda de dado; falha de pagamento não derruba operação em andamento; mesma assinatura reconhecida em web/app/admin; preço/regra nunca hardcoded em mais de um lugar.
