# Atualizações para Business Plan, planilha financeira e Cérebro Mestre (03/12/2026)

- **Propósito:** lista incremental de tudo que mudou nesta rodada de reconciliação comercial, formatada pra quem for atualizar o BP, a planilha financeira e o Cérebro Mestre — não é narrativa, é checklist de delta.
- **Fonte de cada item:** linkada, pra quem precisar do detalhe completo.

## Preços e estrutura de planos

- [ ] Substituir em todo lugar que ainda cite R$29,90/R$69,90 (ou R$19,90/R$39,90, estrutura ainda mais antiga) pelos preços definitivos: **Doopla R$49,90 · Pro R$149,90 · Elite R$299,90 · Agências sob consulta**. (`MODELO_COMERCIAL_2026-12.md` §1)
- [ ] Elite é plano novo — se o BP/planilha só modela 2 planos individuais, precisa de uma 3ª coluna. **Elite ainda não existe em código** (schema/UI/RPC) — tratar como projeção, não como receita corrente.

## Catálogo por plano

- [ ] Básico fica enxuto: atendimento por texto, até 5 bookings/mês, negociação/agenda/acompanhamento essencial, perfil profissional, comunidade. **Sem** booker/equipe, e-mail de representação, voz/áudio, materiais assistidos, contratos/assinatura digital, prospecção ativa, integrações avançadas, benefícios.
- [ ] Esses 9 itens entram a partir do Pro (decisão definitiva, 03/12). (`MODELO_COMERCIAL_2026-12.md` §1-2)
- [ ] **Comunidade ≠ benefícios** — comunidade é Básico+, benefícios são Pro+. Se o BP tratava como a mesma linha, separar em duas.

## Booker — três linhas de produto, não uma

- [ ] **Booker convidado por artista** (Pro/Elite) — já incluso na assinatura do artista, sem segunda cobrança. Já é receita indireta do plano do artista, não uma linha própria.
- [ ] **Doopla for Bookers** (booker independente, pessoa física, carteira própria) — linha de produto própria, **nome novo** (era "Booker Pro" no código/produto). **Monetização ainda não definida** — não lançar número de receita projetada até isso ser decidido. Hoje, em produção: R$0 (Básico, 1 artista) / R$49/mês nominal (Pro, ilimitado) mas **sem cobrança real nenhuma** — nenhum centavo de receita real até agora.
- [ ] **Doopla para Agências** — Enterprise B2B, sob consulta, sem preço/comissão fixados ainda. Pipeline de qualificação já funciona (lead), produto operacional ainda planejado.
- Fonte: `MODELO_COMERCIAL_2026-12.md` (seção "Doopla for Bookers"), `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §11.

## Modelo financeiro — correção de premissa

- [ ] **Preço de IA corrigido:** a planilha provavelmente usa US$0,75/US$4,50 por milhão de tokens (entrada/saída) como premissa — o preço **realmente configurado em produção** é US$0,25/US$2,00 (modelo gpt-5-mini). **Ainda não confirmado contra fatura real do provedor** — tratar como melhor dado disponível, não como número fechado.
- [ ] **Novo custo direto por assinatura:** Doopla R$11,03 (era R$14,41) · Pro R$55,07 (era R$63,52) · Elite R$111,05 (era R$127,95).
- [ ] **Nova margem de contribuição:** Doopla 71,9% (era 65,1%) · Pro 57,3% (era 51,6%) · Elite 57,0% (era 51,3%). **Meta de 65% ainda não é atingida no Pro/Elite em nenhum dos dois cenários.**
- [ ] Memória de cálculo completa, componente por componente, com a explicação de por que a queda de custo de IA não se traduz proporcionalmente em margem: `MODELO_COMERCIAL_2026-12.md` §5.2.1.
- [ ] 21 dos 23 componentes de custo do modelo **não têm nenhuma instrumentação real** ainda (WhatsApp, voz, DocuSign, materiais, benefícios, integrações, equipe etc.) — qualquer número da planilha pra esses componentes é 100% hipótese de planejamento, nunca gasto medido.

## Voucher Founder e Beta Fechado — números reais (consulta read-only, 03/12)

- [ ] **Voucher Founder: 0 emitidos, 0 resgatados.** Nenhum impacto financeiro real hoje — mecanismo existe no código, nunca foi usado.
- [ ] **Beta Fechado: 1 código ativo ("DOOPLABETA"), 1 resgate, 1 assinatura com acesso Pro grátis e permanente, sem data de expiração declarada** (ativo desde 07/10/2026). Se a planilha assume algum número de usuários beta gratuitos, usar exatamente 1 — não uma faixa estimada.
- Fonte: `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §14.

## Booker Pro — estado real (pra quem for projetar receita dessa linha)

- [ ] Único diferencial real hoje: limite de 1 artista ativo (Básico) vs. ilimitado (Pro) — tudo o mais é idêntico nos dois.
- [ ] **Nenhum processador de pagamento** — ninguém paga de verdade pelo Booker Pro hoje, mesmo quem está "no Pro".
- [ ] Incidente histórico (06/10): um bug concedeu Pro grátis por engano a quem fazia upgrade — corrigido, sem recorrência.
- Fonte: `ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §11.

## Jurídico

- [ ] Documento próprio com as 7 situações de autonomia da IA, pronto pra envio à advogada: `ALINHAMENTO_JURIDICO_AUTONOMIA_IA_2026-12.md`. Nenhuma capacidade operacional (negociação, confirmação, prospecção, agente-a-agente) deve ser tratada como "em desenvolvimento ativo" no BP até a definição jurídica sair — hoje é só desenho conceitual.

## Infraestrutura

- [ ] Sem ambiente de staging hoje — proposta completa em `BRIEFING_CTO_2026-12.md` §8, aguardando decisão/recursos.
- [ ] Sem Stripe, sem DocuSign, sem nenhum PSP integrado — se o BP assume receita cobrada automaticamente em algum mês específico, isso depende de pelo menos um desses dois fornecedores existirem primeiro.

## O que NÃO mudou nesta rodada (pra evitar retrabalho)

- Preços dos 3 planos individuais e Agências sob consulta — já estavam corretos desde a rodada anterior.
- Princípio de qualidade de IA igual em todos os planos — reafirmado, não alterado.
- "Sem créditos/recargas/cobrança por uso" — reafirmado, não alterado.
