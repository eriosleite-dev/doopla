# ADR 0018 — Intelligence Core: Estratégia Comercial como competência compartilhada, não etapa de onboarding

- **Data:** 2026-12-08
- **Status:** PROPOSTA PENDENTE DE APROVAÇÃO. Documento/arquitetura apenas — nenhuma migration, nenhuma ferramenta de escrita, nenhum código de produção foi tocado pra escrever isto. Nada aqui deve ser implementado antes da fundadora aprovar e do ChatGPT (Head of AI) revisar. Mapeamento de "Estratégia Comercial" (e, provisoriamente, "Personalidade e Voz") contra as **Competências já definidas no Doopla App Master Plan original §22** — este ADR reconcilia, não inventa um conceito novo.
- **Autor:** Claude Code (Principal AI Engineer), a pedido explícito da fundadora (08/12/2026), pra uso na revisão do ChatGPT.
- **Relacionado:** `docs/master-plan/originais/DOOPLA_APP_MASTER_PLAN.md` §21 (Doopla Control Center / painel "Intelligence Core") e §22 (Arquitetura unificada — fonte desta decisão); `docs/ai/AI_ENGINEERING_CHARTER.md` §2 regra 3 (fronteiras de tenant) e §5 Fase 1 (memória com aprendizado controlado); ADR 0004 (`commercial_restriction`, nível 2); ADR 0012 (supersessão); ADR 0015 (motor de negociação, `hirer_memories` espelhado); ADR 0017 (DNA Criativo — taxonomia `nature`/`kind`/`scope`/`usage_scope`); `CONTRATO_INTEGRACAO_MIGUEL.md` (painel "Intelligence Core" ainda parcial); `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G Protótipo 4 (histórico do protótipo de Estratégia Comercial, rodadas 1-2).

## 0. O que a fundadora pediu (08/12/2026, resumido)

Ao aprovar conceitualmente a rodada 2 do protótipo de Estratégia Comercial, ela pediu, antes de encerrar a etapa: (1) Estratégia Comercial não deve existir só como etapa do onboarding — deve ser camada permanente do **Intelligence Core**, compartilhada entre representação/bookers/equipes/agências e a inteligência de contratação do lado do contratante, respeitando isolamento de dados e permissões por parte; (2) consulta/correção pelo painel e pela conversa; (3) onboarding simples, configurações avançadas nunca barreira de entrada; (4) mínimo confidencial nunca objetivo nem acessível ao contratante; (5) alteração de autonomia respeita histórico/autorizações específicas/ações pendentes; (6) exceção/inferência da IA nunca vira preferência permanente automaticamente; (7) documentar claramente protótipo vs. backend real vs. pendente — testes do protótipo nunca confundidos com testes do motor real. Fechando: Personalidade e Voz (próximo protótipo) deve evoluir com interações reais e alimentar o mesmo Intelligence Core que Estratégia Comercial, Memória e Autonomia — nunca motores paralelos.

## 1. Isto já estava decidido — não é um conceito novo (leitura do índice antes de propor)

O Master Plan original já definia isto, **antes** de qualquer protótipo desta sessão:

- **§21 (Doopla Control Center):** o menu do painel privado já lista "Intelligence Core" como item próprio, com conteúdo definido em §22: "testes por competência, versões/baseline, regressões, evidência, latência/custo, cenário, falhas reais, severidade. Bloquear release com violação crítica de autorização, vazamento, duplicidade irreversível, compromisso indevido mesmo com nota geral alta."
- **§22 (Arquitetura unificada):** "Identidade + autorização + serviços de domínio + inteligência compartilham IDs e eventos... Uma fonte canônica por perfil, material/versão, cliente, projeto, booking, conversa, contrato/versão, pagamento, obrigação, permissão, assinatura e conexão. **Contextos privados de artista/contratante/equipe isolados.**" E, na frase que nomeia as competências: **"Memory, Commercial, Hiring, Operational, Career e Network Intelligence (não obrigatoriamente seis agentes)."**
- **Charter §2, regra 3:** "Tenant boundaries always apply... Never allow one professional's information to appear in another professional's memory or response."
- **`CONTRATO_INTEGRACAO_MIGUEL.md`:** já registra que o painel "Intelligence Core" descrito no Master Plan está só parcialmente implementado (painel de avaliação de 711 linhas existe, sem baseline/versionamento/bloqueio automático de release) — "importante não presumir que já cobre isso".

**Conclusão:** o pedido da fundadora não cria um conceito — pede pra eu parar de tratar "Estratégia Comercial" como se fosse uma tela isolada do onboarding e reconectar explicitamente com a competência **Commercial** já nomeada em §22, com as mesmas regras de isolamento que o Master Plan e o Charter já exigem pra tudo.

## 2. Mapeamento: protótipos desta sessão × competências já definidas

| Competência (Master Plan §22) | O que já existe/foi decidido | Onde este protótipo entra |
|---|---|---|
| **Commercial** | Playbook comercial (ADR 0006), `commercial_preference`/`commercial_restriction` (ADR 0004 nível 2) | **Estratégia Comercial** (este protótipo) é a superfície de interação desta competência — não uma coisa nova ao lado dela |
| **Memory** | ADR 0017 (DNA Criativo): taxonomia `nature`/`kind`/`scope`/`usage_scope`, `memory-policy.ts` real (propose/review/revoke) | Estratégia Comercial **usa** essa taxonomia pra proveniência (declarado/aprendido/sugestão/exceção) — nunca uma taxonomia paralela (já corrigido na rodada 2, ver `ONBOARDING_MASTER_UPGRADE_2026-12.md` §G) |
| **Hiring** | ADR 0015: `hiring_needs`, `negotiations`, `negotiation_proposals`, `negotiation_events`, **`hirer_memories`** (mesmo desenho de `professional_memories`, já planejado) | É a **"inteligência de contratação do lado do contratante"** que a fundadora cita no pedido (1). Já tem memória espelhada planejada — a extensão necessária (seção 4 abaixo) é só de visibilidade/`usage_scope`, não um motor novo |
| **Network Intelligence** | Já formalizado como pilar próprio nesta sessão (ver `ROADMAP_MESTRE.md`, correção da fundadora 08/12: evolui independente da negociação) | Consome DNA Criativo como sinal; não compete com Commercial |
| **Operational** | Autonomia da representante (protótipo 2, 8 capacidades), execução de ações | **Proposta aberta, não decidida aqui:** Personalidade e Voz (próximo protótipo) provavelmente é uma faceta desta competência — como a Doopla se comunica, não uma 7ª competência nova. **Minha recomendação:** tratar Personalidade e Voz como parte de Operational Intelligence, mas isso precisa confirmação da fundadora/revisão do ChatGPT antes de eu tratar como decidido — registrado aqui como pendência explícita, não fato |
| **Career** | Career Intelligence citado em outros documentos (`CONTRATO_INTEGRACAO_MIGUEL.md`) | Objetivos/posicionamento (campo já presente na visão geral de Estratégia Comercial) provavelmente alimenta esta competência também — mesma pendência de confirmação acima |

## 3. Isolamento de dados por parte — tradução concreta do princípio já aprovado

Nenhuma regra nova aqui — é §22 ("contextos privados... isolados") e Charter regra 3 aplicados ao caso concreto de Estratégia Comercial:

| Parte | O que pode ver | O que nunca vê |
|---|---|---|
| **Artista dono** | Tudo — todos os campos, confidenciais inclusive, de todos os seus contextos | — |
| **Booker convidado** (dentro do escopo concedido pelo artista, 3 níveis já definidos nesta sessão) | O que o artista explicitamente autorizou compartilhar com aquele booker — nunca por padrão | Valores confidenciais, a menos que explicitamente liberados |
| **Equipe** (Minha equipe, Pro/Elite) | Conforme permissão individual por membro (já existe como conceito no catálogo) | Nada além do escopo concedido |
| **Agência (Doopla for Agencies, multiartista)** | Dados agregados/indicadores da operação (já existe como padrão em `CONTRATO_INTEGRACAO_MIGUEL.md`) | **Nunca** a estratégia comercial individual de um artista vazando pra outro artista da mesma agência, nem pro painel de outro artista, sem agregação apropriada |
| **Contratante (lado do booking, Hiring)** | O cachê de referência, **só quando a Commercial Intelligence decide citá-lo** durante uma negociação real | **Nunca** o valor mínimo confidencial, a política de descontos, ou qualquer campo marcado confidencial — mesmo mediado pela IA, nunca um vazamento direto |

## 4. Gap em aberto, não resolvido aqui: `usage_scope` da ADR 0017 precisa de mais granularidade

A ADR 0017 já modela `usage_scope` (dimensão 7): `internal_ranking_only` · `visible_to_professional` · `visible_to_other_professionals` · `public_profile`. Isto é **centrado em profissional-profissional** (matching/recomendação) e não cobre explicitamente booker/equipe/agência/contratante como audiências distintas. **Não decido a extensão aqui** — registro como o gap técnico concreto que o pedido (1) da fundadora expõe, pra o ChatGPT revisar junto com a ADR 0017: provavelmente `usage_scope` precisa virar uma lista de audiências (não um enum de 4 valores únicos), ou um campo adicional `shared_with` por registro de memória.

## 5. Consulta/correção pelo painel e pela conversa (pedido 2)

Já demonstrado no protótipo rodada 2 e arquiteturalmente genérico, não um caso especial: `openConversa(contextId)` é uma função reutilizável — o mesmo estado (`CONTEXTS`) é lido e escrito tanto pela visão geral (painel) quanto pela conversa de aprendizado. Na implementação real, isso significa: o mesmo registro de memória (`professional_memories`) é editável tanto por uma tela de configurações quanto por uma correção dita em conversa real — nunca dois caminhos de escrita divergentes.

## 6. Onboarding simples, configurações avançadas nunca barreira (pedido 3)

Reafirma princípio já estabelecido nesta sessão (protótipos 1-4): núcleo curto + configuração progressiva, nunca formulário. Nenhuma mudança de arquitetura — já é a premissa de todos os protótipos entregues.

## 7. Mínimo confidencial — invariante, nunca meta nem informação acessível ao contratante (pedido 4)

Reafirma o que já foi testado (33 testes Playwright, rodada 2): valor mínimo nunca aparece no painel externo da negociação simulada. **Registrado aqui como invariante de arquitetura pra implementação real:** a checagem de "isto é confidencial" precisa acontecer no nível de política determinística (mesmo princípio do `policy-gate.ts` já citado no Charter §3), nunca só como uma convenção de UI — um LLM nunca deve ter acesso de leitura ao campo confidencial dentro do contexto que gera a mensagem pro contratante.

## 8. Autonomia respeita histórico, autorizações específicas e ações pendentes (pedido 5)

Já demonstrado no protótipo (Cenário 5): uma decisão já resolvida nunca é reescrita quando a autonomia muda depois; uma decisão **ainda não resolvida** ("ação pendente de execução") passa a refletir a configuração vigente no momento em que é efetivamente resolvida, nunca a de quando apareceu na tela. **Registrado como requisito de implementação definitiva** (mesmo princípio já usado em Materiais Profissionais e em ADR 0017 §5 item 8 — "revalidação da permissão imediatamente antes de cada envio, não só no momento em que a autorização foi concedida"): uma ação enfileirada que ainda não executou precisa reconsultar a autorização vigente no momento da execução, nunca confiar numa autorização lida no momento em que foi enfileirada.

## 9. Exceção/inferência nunca vira preferência permanente automaticamente (pedido 6)

Já demonstrado (Cenário 4 do protótipo — `addException()` grava um registro de histórico à parte, nunca sobrescreve o campo permanente). Mapeia diretamente pra dimensão 6 da ADR 0017 (`scope`): uma `behavioral_observation` ou uma exceção pontual tem `scope` limitado àquela negociação específica; um `commercial_restriction` permanente (o mínimo) só muda por ação explícita e deliberada do profissional, nunca por inferência automática repetida.

## 10. O que está demonstrado no protótipo × o que já existe no backend real × o que depende de implementação (pedido 7)

| Item | Protótipo (HTML, `estrategia-comercial-prototype.html`) | Backend real hoje | Depende de |
|---|---|---|---|
| Visão geral por contexto, proveniência | Demonstrado, estado em memória JS | **Não existe** — zero tabela de contexto comercial | Schema novo (`commercial_context` ou extensão de `professional_memories` com `kind: commercial_preference/commercial_restriction` + `scope` por contexto) |
| Aprendizado via conversa (chips) | Demonstrado, heurística fixa de UI | `memory-policy.ts` **existe e roda em produção** (ADR 0017, confirmado por auditoria de código), mas com o flag `professional_memory_confirmation_enabled = false` — vira no-op antes de escrever | Ativar o flag + conectar o fluxo de conversa real ao `proposeMemory`/`reviewMemory` já existente |
| Negociação com múltiplos fatores, contraproposta inteligente | Demonstrado, lógica simulada e fixa (números hardcoded) | **Não existe** — ADR 0015 ainda é proposta, 0 ferramentas de escrita de negociação em produção | Motor de negociação real (ADR 0015), nunca a heurística do protótipo tratada como mecanismo definitivo |
| Exceção pontual sem sobrescrever regra permanente | Demonstrado, histórico só em memória JS (perdido ao recarregar a página) | Parcial — ADR 0012 (supersessão) já resolve o conceito geral de versionamento/conflito de memória, reaproveitável aqui | Aplicar ADR 0012 ao `kind: commercial_restriction` especificamente |
| Autonomia não reescreve histórico | Demonstrado, em memória JS | Autonomia é política determinística (Charter), não implementada para cachês ainda | Motor de negociação (ADR 0015) + política de autonomia aplicada a ele |
| Isolamento booker/equipe/agência/contratante | **Não demonstrado no protótipo** — fora de escopo de uma simulação de tela única | RLS/tenant boundaries já é regra do Charter pra todo o sistema | Aplicar ao schema novo quando ele existir; `usage_scope` estendido (seção 4) |

**Nenhum teste Playwright deste protótipo testa o motor de negociação real — todos testam exclusivamente a simulação de interface.** Isto está registrado também no cabeçalho do arquivo de teste (`test_estrategia_comercial_prototype.js`), não só aqui.

## 11. Testes

Nenhum teste de produção é afetado — isto é documento de arquitetura, zero código tocado. Critério de aceitação deste ADR: a fundadora e o ChatGPT concordarem com o mapeamento da seção 2 (inclusive a pendência explícita sobre Personalidade e Voz) antes de qualquer schema novo ser desenhado.

## 12. Riscos

- **Risco de over-engineering:** tentar desenhar o schema compartilhado completo antes de Personalidade e Voz existir como protótipo pode produzir um modelo errado por falta de um segundo caso de uso real. **Mitigação:** este ADR só registra o mapeamento e os gaps — nenhum schema é proposto aqui.
- **Risco de vazamento de dados confidenciais entre partes** se a extensão de `usage_scope` (seção 4) não for revisada com cuidado antes da implementação real. **Mitigação:** marcado explicitamente como gap aberto, não como decisão — não implementar até revisão do ChatGPT.

## 13. Rollback

Documento apenas — não há o que reverter em produção. Se o mapeamento da seção 2 for rejeitado ou corrigido, este ADR é revisado em rodada própria, mesmo padrão das ADRs 0015/0017.

## 14. Próximos passos

1. Enviar este ADR pra revisão do ChatGPT (Head of AI), junto com a pendência explícita da seção 2 (mapeamento de Personalidade e Voz).
2. Protótipo de Estratégia Comercial permanece aguardando validação visual/funcional da fundadora (`ONBOARDING_MASTER_UPGRADE_2026-12.md` §G) — este ADR não antecipa essa aprovação.
3. Quando Personalidade e Voz for desenhado, usar o mesmo princípio desta ADR (reconciliar com competências já nomeadas, nunca presumir uma nova) antes de propor telas.
