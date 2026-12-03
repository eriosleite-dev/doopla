# ADR 0017 — DNA Criativo: memória de afinidade criativa, estética e profissional

- **Data:** 2026-12-03.
- **Status:** Proposto. Esta ADR é uma extensão de taxonomia e um contrato de dados sobre a memória de profissional já desenhada (ADR 0004, ADR 0012) — não abre nenhuma capacidade operacional nova, não liga nenhuma automação, não aplica nenhuma migration. Fica pendente de revisão do ChatGPT (Head of AI) antes de qualquer schema real, conforme `docs/ai/AI_ENGINEERING_CHARTER.md` §4.
- **Autor:** Claude Code (Principal AI Engineer), a partir de instrução direta da fundadora (03/12/2026), depois retomada e nomeada por ela mesma como "Creative DNA" dentro do pedido maior de Master Upgrade do Onboarding (mesma data).
- **Relacionado:** ADR 0004 (memória de contato/relacionamento, taxonomia de categorias pendente — ver §2 abaixo); ADR 0012 (supersessão contextual de memória, regra de artefato derivado — ver §4); ADR 0015 §3.9 (`hiring_needs.source`, caminho de prospecção ativa); `CONTRATO_INTEGRACAO_MIGUEL.md` linha 39 (`memory_item`, taxonomia de 5 categorias ainda não mapeada) e linha 44 (`recommendation`, "nunca um motor de matching próprio e paralelo"); ADR 0016 (estrelinhas/olhinhos, UX de intervenção de IA).

## 1. O que a fundadora pediu (03/12/2026, resumido)

Além de conhecer condições comerciais/operacionais de cada profissional, a Doopla precisa compreender seu universo criativo, estético, cultural e profissional: referências de inspiração (Instagram, TikTok, sites, portfólios, artistas, marcas, eventos, imagens, projetos), coletadas num momento opcional de onboarding ("O que te inspira?") e também naturalmente em conversas futuras — sempre perguntando o *motivo* da relevância quando necessário (estética, afinidade profissional, objetivo de carreira, cliente desejado, colaborador potencial). A partir disso, construir uma "representação individual e evolutiva" cobrindo nichos/subnichos, estética, posicionamento, marcas/mercados de interesse, objetivos/ambições, afinidades com outros profissionais, histórico comportamental (buscas/favoritos/conexões/contratações) e feedback sobre recomendações — combinando declaração explícita, memória, análise semântica, referências visuais autorizadas e sinais comportamentais, **nunca tratando inferência como fato confirmado**. Aplicação prática: personalizar comunidade, melhorar matching entre profissionais, recomendar colaboradores, identificar clientes potenciais e prospectar ativamente (ex.: um DJ pedindo um fotógrafo — a Doopla deve entender que estilo de profissional combina com o universo dele e com a necessidade do projeto). Arquitetura: integrar à memória individual, Network Intelligence, Career Intelligence, Booking Ativo e busca/recomendação existentes — **"não criar um motor isolado"**. Avaliar embeddings semânticos/multimodais, ranking personalizado, aprendizado progressivo por feedback. Validar limites de acesso a plataformas externas (permissões, privacidade, direitos sobre material). Profissional pode corrigir/excluir/atualizar a qualquer momento; nada privado publica automaticamente. Premissa central: o algoritmo deve evoluir com a carreira da pessoa, objetivo é gerar conexões/contratações/oportunidades reais, nunca maximizar tempo de tela ou engajamento artificial.

## 2. Onde isto entra na arquitetura real — extensão, não motor novo

A auditoria do código (feita antes de escrever esta ADR, não por suposição) encontrou exatamente o que a fundadora pediu para não duplicar:

- **`src/lib/intelligence/memory-policy.ts`** já modela `ProfessionalMemory{professional_id, kind, value, evidence, confidence, status}` com ciclo de vida `proposeMemory → reviewMemory(approved/rejected) → revokeMemory` (soft-revoke, trilha auditável mantida). `MemoryKind` hoje: `communication_style`, `operational_preference`, `commercial_preference` (+ `commercial_restriction`, proposto e ainda não implementado). **Zero wiring em runtime** — nenhuma migration aplicada, nenhum reconhecedor ligado, confirmado por leitura direta repetidas vezes ao longo desta sessão.
- **ADR 0012** já resolve supersessão (comparação por `kind`+`subjectKey`+`aspect`, quatro desfechos — `coexist`/`supersede_candidate`/`ambiguous→clarify_aspect_difference` — versionamento otimista, 42 testes passando, também não ligado em produção).
- **`CONTRATO_INTEGRACAO_MIGUEL.md` linha 39** já registra que a fundadora pediu uma taxonomia de 5 categorias (preferências / fatos / observações / contatos / autorizações) para a memória, e que **ela ainda não foi mapeada 1:1 contra o `MemoryKind` que existe no código** — essa pendência é anterior a este pedido de DNA Criativo, não foi criada por ele.

**Decisão proposta nesta ADR: DNA Criativo não é uma quarta taxonomia concorrente — é a peça que resolve a pendência da linha 39, porque as 5 categorias da fundadora não são 5 valores irmãos de um mesmo enum. São dois eixos diferentes, hoje achatados num só pedido:**

| Pedido original | O que realmente é | Onde já mora (ou deveria morar) |
|---|---|---|
| "Preferências" / "fatos" / "observações" | Grau de confiança e evidência da **mesma** reivindicação — não tipos de dado diferentes | Já modelado: `confidence` + `evidence` + `status` em `ProfessionalMemory`. Nenhum campo novo necessário. |
| "Autorizações" | Não é memória inferida — é configuração explícita de política (ver seção 8 do pedido de Master Upgrade do Onboarding, "Autonomia da representante") | Nunca deveria estar no mesmo enum de memória probabilística. Pertence à mesma distinção Nível 1/Nível 2 do charter (§2.1–2.2): é sempre Nível 2 (gate determinístico), nunca um `MemoryKind`. |
| "Contatos" | Dado sobre **outra pessoa** (o cliente/contratante), não memória sobre o profissional representado | Já identificado como entidade própria em `CONTRATO_INTEGRACAO_MIGUEL.md` linha 29 (`client`/CRM) — não é `MemoryKind`, é uma FK para um registro de cliente. |
| Nicho, estética, posicionamento, marcas/mercados, objetivos, afinidades (DNA Criativo) | Domínio/assunto da reivindicação — isto sim é o eixo que `MemoryKind` já modela (`communication_style`, `operational_preference`, `commercial_preference`) | **Extensão direta do enum existente** — ver seção 3. |

Isto fecha as duas pendências com uma decisão só: a taxonomia de 5 categorias nunca precisou de uma tabela nova — precisava ser desmembrada corretamente entre confiança/evidência (já existe), autorização (settings, não memória), CRM de cliente (entidade própria) e domínio da memória (onde DNA Criativo entra).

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

## 4. Artefato derivado ("representação individual e evolutiva") — regra de staleness obrigatória

A "representação individual e evolutiva do universo de cada profissional" que a fundadora pede não deve ser uma segunda cópia de perfil mantida em paralelo — deve ser uma **view computada** sobre as reivindicações ativas em `ProfessionalMemory` (filtradas por `status` não revogado/superado), nunca uma tabela própria que alguém esquece de invalidar. A ADR 0012 §6.5 já cobre exatamente este risco para qualquer artefato derivado: precisa carregar `source_memory_id` + versão de cada reivindicação usada, e ser tratada como obsoleta assim que a fonte for revogada ou superada. Se isto virar um cache por custo de computação (embeddings, por exemplo — seção 6), o cache precisa da mesma invalidação, nunca servir uma versão potencialmente desatualizada depois de uma correção do profissional.

## 5. Prospecção ativa — achado importante, sem checklist pré-existente

A tarefa pendente da sessão ("Revisar ADR 0004: checklist pré-expansão de prospecção ativa") pressupõe que existe um checklist já registrado em ADR 0004. **Não existe** — busquei o documento inteiro (96KB) e prospecção ativa não aparece nele nenhuma vez. O que ADR 0004 cobre, e que é pré-requisito real de qualquer prospecção (ativa ou não), é a arquitetura de opt-in/consentimento/blocklist de outreach já desenhada lá.

**Minha recomendação:** tratar essa tarefa como "derivar o checklist agora, não reler um que não existe", e propor que ele seja exatamente estes cinco itens, todos já implícitos no que a fundadora pediu nesta ADR e no Master Upgrade do Onboarding (§08):
1. Autorização explícita e granular de "prospecção ativa" como uma das permissões separadas da seção 8 do onboarding — nunca inferida de um sinal comportamental ou de uma afinidade declarada.
2. Toda identificação de marca/evento/agência/projeto compatível usa só informação pública e verificável (perfil/site/página oficial) — nunca contato privado nem dado de terceiro sem base legal.
3. `hiring_needs.source='active_prospecting'` (já desenhado na ADR 0015 §3.9) é o único caminho de entrada — mesmo pipeline de negociação dos demais, nunca um fluxo paralelo de contato.
4. Mesmo respeito a blocklist/opt-out que outreach de contato já tem na ADR 0004, estendido a quem a Doopla tenta prospectar em nome do profissional.
5. Nenhum envio de mensagem real a uma marca/agência sem o mesmo gate de revisão humana que já existe para outreach (`resolveRequiresProfessionalReviewBeforeSend`), até haver evidência de qualidade suficiente para relaxar.

## 6. Avaliação de abordagem técnica (embeddings, ranking, aprendizado) — recomendação, não decisão fechada

A fundadora pediu para "avaliar" embeddings semânticos/multimodais, ranking personalizado e aprendizado progressivo — não decidiu a abordagem. Minha recomendação, para o ChatGPT revisar:

- **Comece só com texto** (embeddings semânticos de `value` + `evidence` das `creative_reference`/`aesthetic_positioning`/`career_ambition`), via o mesmo provedor/modelo já em uso para classificação, nunca multimodal (imagem) na primeira fase — multimodal adiciona custo, latência e uma superfície de privacidade/direitos autorais sobre material de terceiros (capas, fotos de evento) que a fundadora explicitamente pediu para validar antes ("direitos sobre os materiais").
- **Ranking personalizado só depois do motor de busca real de `/encontrar` existir** — mesma regra já registrada na linha 44 do contrato Miguel ("recommendation... nunca um motor de matching próprio e paralelo"). DNA Criativo produz *sinal* (embedding + categoria + confiança); o motor de busca/recomendação consome esse sinal; não existe um "motor de DNA Criativo" separado rankeando nada sozinho.
- **Aprendizado por feedback é Fase 4 do charter** ("medir, agrupar, propor, testar contra held-out, lançar atrás de flag") — não um loop de atualização automática de peso. Feedback sobre recomendação vira uma nova reivindicação `proposed` (não uma correção silenciosa do modelo).

## 7. O que isto NÃO é — dependências que continuam reais

- Não aplica nenhuma migration, não cria `professional_memories` (ainda não existe — Fase 1 do charter segue pendente de aprovação e implementação, com ou sem DNA Criativo).
- Não liga `app_settings.professional_memory_confirmation_enabled` (hoje `'false'`, nenhuma migration commitada liga).
- Não constrói o motor de busca/recomendação real de `/encontrar` — só define o contrato de sinal que esse motor, quando existir, vai consumir.
- Não decide a abordagem de embeddings/ranking — propõe uma direção (seção 6) para revisão do ChatGPT, conforme o papel dele no charter.
- Não resolve a integração de prospecção ativa fim-a-fim — deriva o checklist de pré-requisitos (seção 5), a implementação em si segue dependendo da arquitetura operacional da ADR 0015.

## 8. Próximos passos recomendados

1. Revisão do ChatGPT (Head of AI) sobre a extensão de `MemoryKind` (seção 3) e a reconciliação de taxonomia (seção 2) — é a peça que desbloqueia tanto DNA Criativo quanto a pendência já registrada na linha 39 do contrato Miguel.
2. Quando Fase 1 do charter (memória com aprovação controlada) for implementada, as quatro novas `kind` entram na mesma migration de `professional_memories` — não uma tabela separada.
3. A etapa "O que te inspira?" do Master Upgrade do Onboarding (documento próprio, `docs/master-plan/ONBOARDING_MASTER_UPGRADE_2026-12.md`) é o primeiro ponto real de coleta destes dados — a UI é trabalho de produto desta sessão; o armazenamento/consumo segue as regras desta ADR.
4. Atualizar `CONTRATO_INTEGRACAO_MIGUEL.md` linha 39 (`memory_item`) com a reconciliação de taxonomia desta ADR, em vez de deixá-la como pendência em aberto — feito nesta mesma rodada.
