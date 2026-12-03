# Especificação comercial omnicanal — planos Doopla (em preparação)

- **Branch isolada:** `commercial-catalog-spec`, a pedido explícito da fundadora ("preparar a especificação comercial dos três planos e sua implementação omnicanal em um PR separado").
- **Status:** esqueleto criado em 03/12/2026. As seções abaixo marcadas **[PENDENTE]** ainda precisam do trabalho de auditoria/levantamento real — este documento ainda não é a entrega completa pedida.
- **Base de decisão:** `docs/master-plan/MODELO_COMERCIAL_2026-12.md` (estrutura de planos/preços/catálogo já definitiva).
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
| Configurações de assinatura | — | — | Não |
| App iOS | — | — | Não |
| App Android | — | — | Não |
| Admin | — | — | Não |
| Backend/entitlements | — | — | Não |
| Billing/Stripe | — | — | Não |
| E-mails/comunicações comerciais | — | — | Não |
| FAQ/suporte | — | — | Não |
| Documentação técnica/comercial | — | — | Não |

## 2. Matriz de funcionalidades por plano [RASCUNHO — ver `MODELO_COMERCIAL_2026-12.md` §3 pra prosa completa]

Converter a prosa de `MODELO_COMERCIAL_2026-12.md` §3 numa matriz funcionalidade × plano (linhas = funcionalidade, colunas = Doopla/Pro/Elite/Agências, célula = incluído/não incluído/capacidade diferenciada) — formato melhor pra desenvolvimento e pra QA do que a lista em prosa. **[PENDENTE]**

## 3. Diferença entre funcionalidades existentes e futuras [PENDENTE]

Pra cada item do catálogo (seção 3 do Modelo Comercial): já **implementado** (código real) / **prototipado** (desenho, sem backend) / **planejado** (nenhum artefato ainda). Crítico pra nunca vender no site o que ainda não existe (achado permanente da fundadora).

## 4. Proposta de arquitetura de entitlements e limites [PENDENTE]

Como representar capacidade/limite por plano sem hardcode espalhado — provável extensão de `subscription_entitlement` (ver `CONTRATO_INTEGRACAO_MIGUEL.md`). Decisão de arquitetura real, não deve ser presumida aqui sem alinhamento com Miguel/ChatGPT.

## 5. Estratégia de transição comercial [PENDENTE]

Assinantes atuais nos preços antigos (R$29,90/R$69,90, se algum existir em produção) — política de transição, nunca aplicar valor novo retroativamente sem acordo (já reafirmado em `MODELO_COMERCIAL_2026-12.md` §6).

## 6. Dependências de implementação [PENDENTE]

Depende de: alinhamento Miguel/ChatGPT sobre arquitetura de entitlements; medição real de custo (`usage_cost`) antes de fixar limites quantitativos; decisão de provedor de pagamento/billing (não escolhido, ver Anexo C do Master Plan original).

## 7. Screenshots desktop/mobile/app [PENDENTE]

Requer protótipo visual da página de preços e das telas de assinatura — ainda não desenhado.

## 8. Critérios de aceitação e testes [PENDENTE]

Rascunho de partida (expandir depois da arquitetura de entitlements): upgrade/downgrade real sem perda de dado; falha de pagamento não derruba operação em andamento; mesma assinatura reconhecida em web/app/admin; preço/regra nunca hardcoded em mais de um lugar.
