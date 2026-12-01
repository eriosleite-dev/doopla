# Doopla — Especificação oficial da feature `/encontrar` (descoberta e contratação)

- **Status:** VIGENTE. Substitui qualquer orientação anterior (em chat ou commit) que conflite com o que está escrito aqui. Decisões mais recentes sempre substituem as anteriores — nunca se acumulam.
- **Última atualização:** 2026-12-01, commit `fcfacb5` (branch `feature/previa-booking-contratante`).
- **Como manter este documento:** toda vez que a fundadora aprovar uma mudança que contradiga o que está aqui, esta seção e a tabela de auditoria (seção 9) devem ser atualizadas no MESMO commit que implementa a mudança — nunca depois, nunca "quando der tempo".
- **Relacionado:** `docs/ai/AI_ENGINEERING_CHARTER.md`; ADR 0014 (consultiva vs. operacional); ADR 0015 (desenho do motor operacional, pendente de aprovação).

## 0. O que é esta feature

`/encontrar` é um **beta público de descoberta e contratação**, hoje demonstrado inteiramente sobre um catálogo **fictício** (`public.booking_preview_profiles`, migrations 0133/0135) — nunca artistas reais, nunca gera contato/booking real. Existe lado a lado com a plataforma real (perfil público `/[slug]`, `artist_profiles`, `favorites`, `reviews`, etc.), que esta feature está destinada a substituir como entrada principal de descoberta quando o catálogo passar a usar artista real (dependência técnica explícita, seção 9).

## 1. Identidade visual

- **Header: fundo vermelho de marca (`#e2291c`, inalterado desde o início do projeto), logo preta (`#121110`) sobre ele.** Decisão final depois de várias rodadas de experimento nesta mesma data (chumbo → vermelho pleno → off-white uniforme → preto com logo vermelha → **esta**). Ícones do header (voltar, talentos salvos, conta) em preto sobre o vermelho. Mesmo tratamento no header do perfil expandido.
- **Resto da página (grid, painel de filtros, corpo do perfil expandido) — onde aparecem as fotos: PRETO (`#121110`)**, texto em creme (`#fbf9f2`). O vermelho de marca também aparece em acentos pequenos nessa parte: selo "ativo" (contador de salvos, filtro com preferência ativa, switches/radios marcados), coração preenchido.
- `viewport.themeColor` escopado a `/encontrar` (`src/app/encontrar/layout.tsx`) = `#e2291c` (acompanha o header, logo abaixo da barra de status), `colorScheme: dark` (a maior parte da página é escura).
- Logo visível no header em QUALQUER tela desta feature — inclusive no perfil expandido. O perfil expandido tem seu próprio header, mesmo alinhamento lateral e mesma cor do header principal.
- Fotografias como protagonistas, cards próximos (gap pequeno), toda informação sobreposta à foto — nunca uma faixa separada abaixo dela.
- Nome + selo azul de verificação (`#1c8ffb`) na mesma linha; avaliação branca discreta à direita; profissão/especialidade/localização em linhas próprias, nunca uma linha longa só.
- Coração no canto superior direito de cada mini card.

## 2. Responsividade

- **Mobile (base) e tablet (≥640px):** grid fixo de 2 e 3 colunas respectivamente — contagem fixa, como sempre foi. Margens laterais simétricas (16px / 20px).
- **Desktop (≥1024px):** sem teto de largura máxima no container principal. Margens laterais via `clamp(24px, 3vw, 40px)` (entre 24 e 40px, como pedido). Grid **fluido**: `grid-template-columns: repeat(auto-fit, minmax(230px, 1fr))` — a quantidade de colunas nasce da largura real da tela, nunca um número fixo por breakpoint; `auto-fit` (não `auto-fill`) evita vão vazio à direita quando há poucos itens, deixando os cards existentes esticarem pra preencher a largura.
- Header, barra de busca ("Explore talentos" + filtros) e grid sempre alinhados no mesmo eixo horizontal — mesma margem lateral em cada breakpoint. Busca tem largura própria (`max-width:640px`), independente da largura do grid, sempre centralizada.
- Proporção dos cards sempre 3:4 em qualquer contagem de colunas.
- Perfil expandido: margem lateral da foto (`.photoArea`) é a MESMA do padding lateral do corpo de texto (`.body`, 20px) — history: antes a foto tinha 12px contra os 20px do texto, o que criava um desalinhamento visual real ("a foto parece mais à esquerda"), corrigido.

## 3. Navegação

Header contém: logo, ícone de "Talentos salvos" (coração com contador) e ícone de conta (aponta pro `/login` real da plataforma — não um sistema de autenticação novo). Mesmos dois ícones em qualquer largura, e também presentes no header do perfil expandido (só o logo lá, sem os ícones de ação — esses ficam na própria tela do perfil, ver seção 7).

## 4. Favoritos

- Coração em todo mini card e no perfil expandido; contorno quando não salvo, preenchido em vermelho quando salvo; sincronizado entre as duas telas (mesmo estado, `useDemoFavorites`).
- Área "Talentos salvos" (bottom sheet/modal) lista, permite remover; comparar aparece visível mas desativado até a ferramenta de comparação estar de fato ligada a esta página.
- **Limitação técnica atual, não um bug:** `public.favorites` (real) referencia `profiles.id` de artista real; o catálogo aqui é fictício, então o favorito hoje é só local (`localStorage`, por navegador) — não sincroniza entre dispositivos nem sobrevive a cadastro ainda. Isso só se resolve quando o catálogo usar artista real (dependência técnica, seção 9).
- Cadastro contextual ao clicar o coração sem conta: **não implementado ainda**, pelo motivo acima — não haveria o que persistir de verdade além do que o localStorage já faz.

## 5. Filtros — especificação definitiva

O painel (`Filtros`) contém **exclusivamente**:

- **Preferências:** "Apenas perfis verificados", "Profissionais bem avaliados" (nota ≥ 4.5) — switches desenhados à mão, nunca `<select>` nativo.
- **Ordenar por:** Mais relevantes · Melhores avaliações · Mais próximos · Novos talentos (usa `created_at` real da tabela) — radios à mão.
- **Refinamento em linguagem livre:** título "Tem algo específico em mente?", textarea que entra na MESMA chamada real de busca (concatenada ao texto da barra principal) — nunca decorativo.
- Ações: Limpar, Fechar, Aplicar filtros.

**Removido para sempre:** dropdown de categoria profissional, dropdown de cidade, chips de estilo/especialidade, campos individuais de data/orçamento, qualquer campo com texto "Em breve". A busca aceita qualquer cidade/país/categoria em texto livre — o catálogo fictício nunca define a capacidade da plataforma. "Mais próximos" sem localização detectada pede a informação contextualmente (texto dinâmico), nunca aparece desativado.

## 6. Busca inteligente

Hoje: `search_booking_preview` (RPC, SECURITY DEFINER) faz correspondência por termos (`match_terms`) contra o texto combinado (busca principal + refinamento) — real, mas é correspondência de palavras-chave, não interpretação de linguagem natural por modelo de IA. Interpretar frases como "fotógrafo para campanha em Paris, 3 mil euros" com extração estruturada de intenção (categoria, local, data, orçamento) **ainda não existe** — é a evolução natural da "inteligência consultiva" da ADR 0014, não implementada nesta rodada.

## 7. Perfil expandido

Redesenhado nesta rodada (ver seção 10 do histórico de decisões): foto quase full-bleed com margem simétrica, cantos menos arredondados; topo só com fechar/compartilhar/coração (texto de posição "X de Y" removido); nome+selo+nota, depois categoria e localização em linhas próprias; bio; seção "Especialidades" com título — nunca uma seção vazia (Portfólio/Trabalhos anteriores/Vídeos não aparecem porque o catálogo fictício não tem esse dado). CTA "Solicitar orçamento" sempre acessível, nunca sobrepõe conteúdo (irmão da área de scroll, não fixo-por-cima). Desktop: foto fixa à esquerda, informação à direita — não é o modal mobile ampliado. Compartilhamento usa a URL da própria busca (`?q=&i=`), que reabre o mesmo perfil — **ainda não** a rota pública real `/[slug]` (essa é a rota certa quando o catálogo usar artista real; hoje apontar pra lá seria um link morto, já que perfis fictícios não têm linha em `profiles`).

## 8. Proteção de contatos

**Achado que precisa de decisão da fundadora, não resolvido nesta rodada:** `/[slug]` (perfil público real) já expõe `instagram_url`/`portfolio_url` pra qualquer visitante anônimo em produção, hoje — contradiz a política de proteção de contato descrita aqui e no documento anterior. É anterior a tudo que `/encontrar` faz e não foi alterado sem aprovação explícita. `/encontrar` em si nunca mostra link de contato real (os chips "Instagram/portfólio/e-mail" no perfil expandido são decorativos, claramente marcados "Simulado").

## 9. Tabela de dependências técnicas e escopo

| Item | Depende de |
|---|---|
| Favoritos sincronizados entre conta/dispositivos | Catálogo usar artista real (FK de `favorites` exige `profiles.id` real) |
| Cadastro contextual ao salvar/contratar | Idem — nada pra persistir além do localStorage hoje |
| Compartilhar apontando pra `/[slug]` | Idem |
| Interpretação de linguagem natural por IA (não por palavra-chave) | Nova ferramenta consultiva (ver ADR 0014) — não construída ainda |
| Comparação inteligente de perfis | Ferramenta `compare-public-profiles` já existe (`src/lib/intelligence/consultive/`), mas opera em artista REAL por slug — não foi (ainda) wireada a nenhuma UI, muito menos ao catálogo fictício de `/encontrar` |
| Política de proteção de contato consistente (`/[slug]` vs. `/encontrar`) | Decisão da fundadora — achado reportado, não uma dependência técnica |
| Negociação, consulta de disponibilidade, representação do contratante, memória do contratante, agente-a-agente | **Escopo do motor operacional — ADR 0015, pendente de aprovação arquitetural. Nenhuma migration ou ferramenta de escrita implementada.** |
| Casting inteligente (múltiplas categorias por projeto) | Idem, evolução futura do mesmo motor |

## 10. Histórico de decisões relevantes (mais recente primeiro)

- **2026-12-01 (noite, definitivo):** correção da correção anterior — header é vermelho (como sempre foi), logo preta; o resto do site (onde aparecem as fotos) é preto, não off-white. Commit `fcfacb5`.
- **2026-12-01 (noite, final):** simplificação definitiva do header — preto com logo vermelha, resto off-white. Encerra a sequência de experimentos de cor desta data (chumbo → vermelho pleno → off-white uniforme → esta). Commit `ad0c1fb`.
- **2026-12-01 (noite):** correção de responsividade e identidade visual — remove de vez qualquer faixa colorida no header (os dois experimentos de fundo vermelho/chumbo desta mesma data foram só isso, experimentos, nunca a decisão final); logo visível também no perfil expandido; corrige o desalinhamento real entre a margem da foto (12px) e o padding do corpo de texto (20px) no perfil expandido; desktop passa a ser full-width com grid fluido (`auto-fit`), sem teto de largura máxima. Commit `f8272e2`.
- **2026-12-01 (tarde):** redesign completo do perfil expandido (remoção do texto de posição, hierarquia de informação em linhas próprias, CTA nunca sobrepõe, desktop em duas colunas) + painel de filtros reescrito do zero sem dropdown algum + grid responsivo 2/3/4/5 colunas (depois substituído pelo grid fluido acima) + fundo off-white definitivo. Commit `c1536b5`.
- **2026-12-01 (meio-dia):** aprovação da distinção formal consultiva/operacional (ADR 0014 §6); aprovação da ferramenta `compare-public-profiles` (dado real, só leitura, sem canal de contato); fotos sintéticas (IA, geradas pela fundadora) nos perfis demo.
- **2026-12-01 (manhã):** fundo chumbo (revertido na mesma tarde — ver acima); migration 0135 (cidade/estilo do catálogo fictício) aplicada em produção.
