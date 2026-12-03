# Alinhamento jurídico — autonomia da IA da Doopla (03/12/2026)

**Documento preparado para encaminhamento à advogada responsável pelos Termos de Uso e Política de Privacidade da Doopla.**

## Contexto

A Doopla é uma plataforma de representação artística com assistência de inteligência artificial — a IA ("sua Doopla") atende, negocia e acompanha bookings em nome do profissional representado. O produto está desenhando uma camada de **autonomia configurável**: o profissional liga, por categoria, o quanto a IA pode agir sem intervenção humana em cada situação. Antes de qualquer uma dessas capacidades ser ativada de verdade, pedimos a confirmação de dois pontos específicos:

1. **O que tecnicamente conta como "aprovação prévia e específica"**, exigida pelos Termos de Uso atuais (cláusulas vii, 1.5, 3.2 e 3.3) — uma confirmação por instância (cada proposta, cada negociação, individualmente), ou uma autorização configurada antecipadamente por categoria (o toggle de autonomia) pode valer, e sob que condições.
2. **Se prospecção ativa e negociação agente-a-agente** (descritas abaixo) exigem uma cláusula contratual nova nos Termos de Uso, ou se já podem ser enquadradas na redação atual.

**Posição do produto até a resposta:** um toggle de autonomia **não é considerado suficiente**, por si só, para substituir as aprovações que os Termos de Uso já exigem. Nenhuma das capacidades mais autônomas listadas abaixo (a partir de "Envio de propostas") é ativada operacionalmente antes dessa confirmação — o desenho de produto continua, mas só como especificação, não como funcionalidade ativa.

## As sete situações

| # | Situação | O que a IA faz (hoje ou no desenho já aprovado internamente) | Grau de autonomia envolvido | O que os Termos de Uso atuais dizem | Avaliação preliminar do produto (não é posição jurídica) |
|---|---|---|---|---|---|
| 1 | **Atendimento informativo** | Responde perguntas sobre o profissional e sua disponibilidade, sem assumir nenhum compromisso | Nenhuma — é consultivo | Nenhuma cláusula de aprovação se aplica — é informação, não ação em nome do usuário | Não parece exigir nada novo |
| 2 | **Elaboração de propostas** | Monta o conteúdo de uma proposta comercial (valores, condições) a partir do contexto da conversa | Baixa — ainda não compromete ninguém, nada é enviado | Não especificado diretamente nos Termos atuais | A confirmar |
| 3 | **Envio de propostas** | Envia ao contratante a proposta já elaborada | Média — é uma ação externa, visível a terceiros | Cláusula 3.3: uma proposta só é enviada ao contratante **com aprovação prévia do usuário profissional** | Entendemos que um toggle geral, ligado uma vez, **não substitui** essa aprovação até confirmação em contrário |
| 4 | **Negociação dentro de parâmetros previamente definidos** | Responde contrapropostas do contratante dentro de limites que o próprio profissional já configurou (ex.: cachê mínimo, datas aceitáveis) | Média-alta — decide em tempo real, ainda que dentro de limites | Cláusulas vii/1.5/3.2: a IA "não está autorizada e não possui capacidade sistêmica para... negociar... em nome do USUÁRIO" sem aprovação prévia e específica | Mesmo "dentro de parâmetros" pode não equivaler a "aprovação prévia e específica" — pedimos confirmação |
| 5 | **Confirmação de bookings** | Confirma um compromisso de data/pagamento em nome do profissional | Alta — gera obrigação real perante terceiros | Mesma exigência de aprovação prévia e específica das cláusulas acima | Mesma dúvida da situação 4 |
| 6 | **Prospecção ativa** | A IA inicia contato com um potencial contratante que ainda não procurou o profissional, com autorização prévia do profissional pra esse tipo de abordagem | Alta — é representação proativa, não resposta a alguém que já chegou | **Nenhuma cláusula própria hoje.** A seção 8.6 dos Termos trata da responsabilidade quando o **próprio usuário profissional** faz prospecção/marketing direto sem consentimento do destinatário — não cobre o caso em que é a IA, autorizada por toggle, quem inicia o contato | Parece uma lacuna de redação, não só uma questão de interpretação — pedimos avaliação sobre a necessidade de cláusula nova |
| 7 | **Negociação agente-a-agente** | Dois agentes de IA — representando partes diferentes (ex. o agente do profissional e o agente de um contratante que também usa automação) — negociam entre si, sem um humano acompanhando em tempo real | Máxima — nenhum humano no laço durante a negociação em si | **Nenhuma previsão nos Termos de Uso atuais.** É o cenário mais distante do texto vigente | Entendemos que provavelmente exige mudança contratual explícita, não só interpretação — pedimos confirmação |

## O que pedimos à advogada

1. Confirmar, tecnicamente, o que satisfaz "aprovação prévia e específica" nas cláusulas vii/1.5/3.2/3.3 — uma instância por vez, ou autorização antecipada por categoria sob certas condições (e quais).
2. Avaliar se as situações 6 (prospecção ativa) e 7 (negociação agente-a-agente) podem ser cobertas pela redação atual dos Termos, ou se exigem cláusula nova.
3. Qualquer orientação adicional sobre consentimento, tratamento de dados e responsabilidade que as sete situações acima levantem, mesmo que não estejam listadas explicitamente.

## O que isto não é

Este documento não aprova nenhuma das sete capacidades para ativação operacional. Não substitui revisão completa dos Termos de Uso ou da Política de Privacidade. É um levantamento factual do texto já publicado, preparado pela equipe de produto/engenharia para orientar a conversa com a advogada — não uma conclusão jurídica.

---
*Gerado a partir da auditoria de código e da leitura integral de `src/app/termos/page.tsx` e `src/app/privacidade` em 03/12/2026. Referência completa (incluindo o restante da auditoria comercial): `docs/master-plan/ESPECIFICACAO_COMERCIAL_OMNICANAL_2026-12.md` §3 e §13.*
