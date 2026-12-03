# Modelo Comercial da Doopla — estrutura definitiva (03/12/2026)

- **Status:** decisão de produto **aprovada e definitiva** quanto à estrutura (planos, preços, catálogo por plano, princípios). **Planejado** quanto à implementação — nenhuma migration, entitlement real ou cobrança foi alterada. Limites quantitativos exatos (mensagens, colaboradores, prospecções etc.) seguem **não definidos**, pendentes de medição real de custo.
- **Substitui:** as referências de preço do `DOOPLA_APP_MASTER_PLAN.md` original (R$29,90/R$69,90 — preservado como histórico em `docs/master-plan/originais/`, nunca editado).
- **Autorização:** exclusivamente documental, especificação e prototipagem. Não autoriza migration de produção, ativação de cobrança, alteração de assinatura real, merge ou deploy.

## 1. Estrutura de planos

| Plano | Preço | Posicionamento |
|---|---|---|
| Doopla | R$ 49,90/mês | Representação inteligente para profissionais independentes |
| Doopla Pro | R$ 149,90/mês | Representação integrada ao profissional, seu booker e sua equipe |
| Doopla Elite | R$ 299,90/mês | Representação de alta capacidade para carreiras com operação mais intensa |
| Doopla para Agências | Sob consulta (B2B) | Solução independente dos planos individuais — gestão de múltiplos artistas |

**Sem** créditos, recargas, moeda virtual, cobrança por pergunta ou compra avulsa de capacidade de IA. Assinatura, com migração pra plano superior quando a operação crescer.

## 2. Premissa central — nunca violar

**A qualidade da inteligência é a mesma em todos os planos.** Todos os assinantes (incluindo o plano de entrada) têm acesso a DNA Criativo, memória individual, personalização, representação comercial e desenvolvimento profissional. As diferenças entre planos estão em **capacidade operacional, volume, recursos de gestão/colaboração, profundidade de análises e integrações** — nunca em qual modelo/qualidade de IA responde. Não confundir qualidade da inteligência com capacidade de utilização.

## 3. Catálogo por plano

### Doopla — R$ 49,90
Até 5 bookings/mês · representação comercial pelo WhatsApp · atendimento de clientes · negociação de cachês e condições · envio de propostas · confirmação autorizada de bookings · follow-ups comerciais · cobranças e acompanhamento de pagamentos · agenda inteligente · gestão de clientes e histórico comercial · configuração de autonomia · personalidade e voz · múltiplos formatos de trabalho · DNA Criativo · memória individual evolutiva · matching inteligente · Network Intelligence · Career Intelligence · identificação de oportunidades · prospecção autorizada em capacidade essencial · recomendações profissionais · inteligência comercial e financeira essencial · criação/atualização assistida de bio, press kit, apresentações, portfólio e riders · conferência inteligente de materiais e documentos · contratos Doopla ou modelos próprios · assinatura digital dentro da capacidade contratada · perfil público · comunidade Doopla · programa de benefícios · importação inteligente de histórico profissional · integrações essenciais · web + app nativo.

**Não inclui:** painel do booker, gestão de equipe própria, e-mail exclusivo de representação Doopla.

### Doopla Pro — R$ 149,90
Tudo do Doopla, mais: bookings ilimitados · e-mail de representação Doopla · painel do booker · Minha equipe · integração com managers/colaboradores · gestão compartilhada de bookings · permissões individuais por membro · conversas integradas artista/booker/Doopla no WhatsApp · maior capacidade operacional de inteligência · maior capacidade de atendimento e negociação · prospecção ativa ampliada · reativação inteligente de clientes · planejamento de viagens e turnês · inteligência comercial e financeira avançada · maior capacidade de materiais e de processamento de documentos/contratos · integrações profissionais avançadas.

**Reafirmado:** booker e equipe própria entram a partir do Pro — nunca exclusividade do Elite.

### Doopla Elite — R$ 299,90
Tudo do Pro, mais: capacidade operacional significativamente superior · mais colaboradores · maior volume de atendimento/negociações simultâneas · prospecção intensiva · estratégias contínuas de desenvolvimento comercial · reativação ampliada · planejamento avançado de viagens/turnês · inteligência comercial/financeira/de carreira em nível estratégico · análise de mercados/territórios/oportunidades/histórico de performance · maior capacidade de materiais e de assinaturas · integrações ampliadas · suporte prioritário.

**O Elite não é uma inteligência diferente — é capacidade de operação superior.**

### Doopla para Agências (B2B)
Gestão de múltiplos artistas · painel centralizado de bookers · gestão de roster · equipes e permissões granulares · inteligência comercial multiartista · Talent Scouting · Network Intelligence · prospecção multiartista · gestão de comissões · indicadores comerciais/operacionais · capacidade dimensionada pela operação. Preserva o programa de parceria de agências já definido.

**Nunca confundir:** uma equipe que representa um único artista (disponível a partir do Pro) com uma agência que representa múltiplos artistas (solução própria, B2B).

## 4. Capacidade operacional e unit economics (referência interna, não pública)

| Plano | Capacidade de referência | Custo operacional estimado/assinante/mês |
|---|---|---|
| Doopla | 1x | R$ 11,74 |
| Pro | ~3x | R$ 36,05 |
| Elite | ~6x | R$ 72,52 |

Meta preliminar de margem de contribuição: **65%**, sujeita a validação financeira real. Estas proporções são referência interna de custo, **não franquias definitivas** de mensagens/tokens/tarefas — medir custo real antes de fixar limites quantitativos; apresentar proposta fundamentada só depois da medição. "Bookings ilimitados" não significa consumo irrestrito de serviços externos. Ao atingir um limite operacional: nunca interromper abruptamente negociação em andamento, booking confirmado, cobrança ou compromisso já assumido — desenhar aviso antecipado, upgrade e continuidade seguros.

## 5. Admin e controle de custos

Reaproveitar `usage_cost`/`admin/ia-custo` (já existente, real — não criar sistema paralelo). Evoluir pra acompanhar: custo por usuário/plano/organização/artista/booking/negociação; consumo de IA por modelo e operação; custo de WhatsApp/voz/transcrição/documentos/assinaturas/prospecção/ferramentas externas/infraestrutura/armazenamento; receita recorrente; margem de contribuição; distribuição de consumo por plano; alertas de utilização; upgrades/downgrades/cancelamentos; rentabilidade por assinatura. Nunca expor ao usuário a complexidade interna de tokens/processamento.

## 6. Segurança de assinatura e permissões (reafirma regras já aprovadas)

Nenhuma funcionalidade paga liberada só por flag · entitlement exige confirmação válida de pagamento ou autorização administrativa auditada · permissão verificada no backend, nunca só na interface · nenhum upgrade automático com cobrança sem autorização · revalidar permissões em ações já enfileiradas · preservar histórico/dados/contratos/bookings em qualquer mudança de assinatura · preservar separação entre artistas/equipes/agências · nunca alterar assinatura existente nem aplicar valor novo retroativamente sem política de transição aprovada. Testes a prever: upgrade, downgrade, renovação, falha de pagamento, cancelamento, sincronização entre dispositivos.

## 7. Atualização omnicanal obrigatória (quando a implementação for autorizada)

Auditar e atualizar: site institucional (desktop/mobile), página de preços/comparativo, cadastro/onboarding, dashboard do artista, painel do booker, Minha equipe, configurações de assinatura, app iOS, app Android, Admin, backend, entitlements, billing, Stripe/arquitetura de pagamento, e-mails/comunicações comerciais, FAQ/suporte, documentação técnica/comercial. Considerar exigências das lojas de app pra assinatura — nunca presumir que o fluxo web se reproduz igual no app. Web e apps compartilham mesma identidade/assinatura/permissões. **Uma única fonte de verdade** para planos/preços/funcionalidades/limites/entitlements — nunca hardcoded separadamente em cada interface.

## 8. Apresentação visual (quando desenhada)

Manter identidade visual atual. Três planos individuais apresentados de forma minimalista, elegante, objetiva:
- Doopla — R$ 49,90 — "Sua representante inteligente."
- Doopla Pro — R$ 149,90 — "Sua carreira conectada."
- Doopla Elite — R$ 299,90 — "Sua operação ampliada."

Agências em comunicação B2B própria. Comparação detalhada disponível sem virar a home uma tabela extensa. Preservar busca de talentos na home, estrutura do site e design system existentes — **não redesenhar o dashboard do artista**. Nunca divulgar funcionalidade ainda indisponível como se já estivesse operacional.

## 9. O que isto não é

Não aprova migration, ativação de cobrança real, alteração de assinatura existente, publicação em loja, merge ou deploy. Não fixa os limites quantitativos exatos por plano (pendente de medição real de custo). Não substitui a necessidade de uma especificação omnicanal própria (inventário de superfícies, matriz de funcionalidades, arquitetura de entitlements, estratégia de transição, screenshots, critérios de aceitação) — ver `docs/master-plan/ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` (branch `commercial-catalog-spec`), em preparação.
