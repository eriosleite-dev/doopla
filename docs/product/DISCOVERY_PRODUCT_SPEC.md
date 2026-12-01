# Doopla — Especificação oficial da feature `/encontrar` (descoberta e contratação)

- **Status:** VIGENTE. Substitui qualquer orientação anterior (em chat ou commit) que conflite com o que está escrito aqui. Decisões mais recentes sempre substituem as anteriores — nunca se acumulam.
- **Última atualização:** 2026-12-01, commit `<pendente>` (branch `feature/previa-booking-contratante`).
- **Como manter este documento:** toda vez que a fundadora aprovar uma mudança que contradiga o que está aqui, esta seção e a tabela de auditoria (seção 9) devem ser atualizadas no MESMO commit que implementa a mudança — nunca depois, nunca "quando der tempo".
- **Relacionado:** `docs/ai/AI_ENGINEERING_CHARTER.md`; ADR 0014 (consultiva vs. operacional); ADR 0015 (desenho do motor operacional, pendente de aprovação).

## 0. O que é esta feature

`/encontrar` é um **beta público de descoberta e contratação**, hoje demonstrado inteiramente sobre um catálogo **fictício** (`public.booking_preview_profiles`, migrations 0133/0135) — nunca artistas reais, nunca gera contato/booking real. Existe lado a lado com a plataforma real (perfil público `/[slug]`, `artist_profiles`, `favorites`, `reviews`, etc.), que esta feature está destinada a substituir como entrada principal de descoberta quando o catálogo passar a usar artista real (dependência técnica explícita, seção 9).

## 1. Identidade visual

- **Header: fundo vermelho de marca (`#e2291c`, inalterado desde o início do projeto), logo preta (`#121110`) sobre ele.** Decisão final depois de várias rodadas de experimento nesta mesma data (chumbo → vermelho pleno → off-white uniforme → preto com logo vermelha → **esta**). Ícones do header (voltar, talentos salvos, conta) em preto sobre o vermelho. Mesmo tratamento no header do perfil expandido.
- **Resto da página (grid, painel de filtros, corpo do perfil expandido) — onde aparecem as fotos: PRETO (`#121110`)**, texto em creme (`#fbf9f2`). O vermelho de marca também aparece em acentos pequenos nessa parte: selo "ativo" (contador de salvos, filtro com preferência ativa, switches/radios marcados), coração preenchido.
- `viewport.themeColor` escopado a `/encontrar` (`src/app/encontrar/layout.tsx`) = `#e2291c` (acompanha o header, logo abaixo da barra de status), `colorScheme: dark` (a maior parte da página é escura).
- Logo visível no header em QUALQUER tela desta feature — inclusive no perfil expandido. O perfil expandido tem seu próprio header, mesmo alinhamento lateral e mesma cor do header principal.
- **Grid da descoberta: galeria fotográfica editorial full-bleed, não cards de marketplace.** Fotografias ocupam 100% de cada célula (`object-fit:cover`), toda informação sobreposta a ela — nunca uma faixa separada abaixo. Sem arredondamento, sem sombra, sem borda: zero aparência de "card flutuante". Gap fixo de 2px entre fotos em qualquer breakpoint — a única separação visual entre elas.
- Nome + selo azul de verificação (`#1c8ffb`) na mesma linha; avaliação branca discreta à direita; profissão/especialidade/localização em linhas próprias, nunca uma linha longa só.
- Coração no canto superior direito de cada mini card.
- **Sem mascote/"olhos" soltos na tela de descoberta.** `MascotEyes` foi removido desta página (achado da fundadora: "a identidade da inteligência artificial deve aparecer de forma discreta e contextual quando houver uma interação real com a Doopla" — nunca solta, sem relação com nenhuma ação do usuário). O componente continua existindo (`src/app/encontrar/MascotEyes.tsx`) para um uso contextual futuro, só não é mais renderizado aqui.

## 2. Responsividade

- **Grid de descoberta: full-bleed, literalmente de ponta a ponta — margem e padding lateral sempre 0, em qualquer breakpoint.** `.resultsGrid` é tecnicamente IRMÃ de `.layout` no JSX (nunca filha dele) — `.layout` é quem tem o padding da busca/título, e o grid, montado direto em `.screen` (que não tem padding lateral nenhum), nunca herda esse padding. Confirmado por medição programática (Playwright + `getBoundingClientRect`): grid sempre em `x:0`, `width:100%` da viewport, em 390/820/1440/1920px, sem scroll horizontal.
- **Contagem de colunas fixa por breakpoint (não fluida)** — decisão que substitui o `auto-fit`/`minmax` anterior: **2** colunas no mobile (base), **3** a partir de 640px (tablet), **5** a partir de 1024px ("desktop convencional" — inclui o viewport de teste padrão desta sessão, 1440px), **6** a partir de 1600px (monitor maior de verdade — 1920px, por exemplo). O corte de 6 colunas foi colocado em 1600px, não em 1440px, de propósito: em 1440px exato (`min-width` é inclusivo) ele já dispararia 6 colunas, o que descaracterizaria os "5 colunas" pedidos pro desktop convencional.
- **Gap fixo de 2px entre fotos em qualquer breakpoint** (`gap:2px`), nunca um valor maior — substitui os 6/8/14px usados nas versões anteriores. Border-radius 0; proporção sempre 2:3 (substitui o 3:4 anterior), preenchida com `object-fit:cover`.
- **Bloco de navegação (busca + "Explore talentos" + filtros) compacto e coeso, colado na galeria** — refinamento sobre a versão anterior, que tinha espaços soltos demais: distâncias exatas e fixas em qualquer breakpoint — header (fundo vermelho) → busca: 16px; busca → "Explore talentos": 16px; "Explore talentos" → início do grid: 12px (é o `padding-bottom` do `.layout`, já que o grid é irmão dele, nunca filho — nada além disso no meio). Margem lateral do bloco: 16px mobile, 24px desktop (**fixo**, não mais um `clamp()` fluido) — o header (`.topBarWrap`) usa exatamente a mesma margem lateral no desktop, pra logo/ícones ficarem no mesmo eixo vertical da busca/título/grid sempre. Busca **sem `max-width` próprio**: ocupa 100% da largura útil do bloco (igual à da barra "Explore talentos" logo abaixo) — antes um teto de 640px deixava a barra pequena e isolada no centro do desktop. Altura da busca: `min-height:52px` (dentro da faixa 48–56px pedida), garantida independente da métrica da fonte/ícone. **Sem ícone de microfone**: não existe busca por voz implementada no código-fonte — adicionar um ícone decorativo seria simular uma capacidade inexistente (achado reportado, não implementado; ver seção 9).
- Perfil expandido (grid de fotos não se aplica a ele): margem lateral da foto (`.photoArea`) é a MESMA do padding lateral do corpo de texto (`.body`, 20px) — history: antes a foto tinha 12px contra os 20px do texto, o que criava um desalinhamento visual real ("a foto parece mais à esquerda"), corrigido.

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
| Busca por voz (ícone de microfone na busca) | Não implementado — não existe `SpeechRecognition`/Web Speech API no código hoje; achado reportado quando a fundadora pediu o ícone, não adicionado pra não simular capacidade inexistente |

## 10. Histórico de decisões relevantes (mais recente primeiro)

- **2026-12-01 (madrugada, refinamento do topo):** compacta o bloco header/busca/"Explore talentos"/filtros, que estava com espaços soltos demais após o grid virar full-bleed. Distâncias fixas (16/16/12px), margem lateral fixa (16/24px, sem clamp), busca sem max-width próprio (ocupa 100% do bloco), altura da busca garantida em 52px. Header (`.topBarWrap`) alinhado à mesma margem de 24px no desktop pra não desalinhar do resto do conteúdo. Pedido de ícone de microfone não implementado (busca por voz não existe no código). Commit `<pendente>`.
- **2026-12-01 (madrugada):** grid de descoberta vira galeria fotográfica editorial full-bleed — fim do grid fluido (`auto-fit`) e do card "de marketplace" (3:4, radius, sombra). Ponta a ponta (0 margem/padding lateral), gap fixo de 2px, radius 0, fotos em 2:3 cobrindo a célula inteira, contagem fixa de colunas por breakpoint (2/3/5/6). `MascotEyes` removido da tela de descoberta (identidade de IA só aparece em interação real, nunca solta). Validado com Playwright (medição programática de bounding box/gap/radius/aspect-ratio, não só visual) em 390/820/1440/1920px. Commit `a07dacc`.
- **2026-12-01 (noite, definitivo):** correção da correção anterior — header é vermelho (como sempre foi), logo preta; o resto do site (onde aparecem as fotos) é preto, não off-white. Commit `fcfacb5`.
- **2026-12-01 (noite, final):** simplificação definitiva do header — preto com logo vermelha, resto off-white. Encerra a sequência de experimentos de cor desta data (chumbo → vermelho pleno → off-white uniforme → esta). Commit `ad0c1fb`.
- **2026-12-01 (noite):** correção de responsividade e identidade visual — remove de vez qualquer faixa colorida no header (os dois experimentos de fundo vermelho/chumbo desta mesma data foram só isso, experimentos, nunca a decisão final); logo visível também no perfil expandido; corrige o desalinhamento real entre a margem da foto (12px) e o padding do corpo de texto (20px) no perfil expandido; desktop passa a ser full-width com grid fluido (`auto-fit`), sem teto de largura máxima. Commit `f8272e2`.
- **2026-12-01 (tarde):** redesign completo do perfil expandido (remoção do texto de posição, hierarquia de informação em linhas próprias, CTA nunca sobrepõe, desktop em duas colunas) + painel de filtros reescrito do zero sem dropdown algum + grid responsivo 2/3/4/5 colunas (depois substituído pelo grid fluido acima) + fundo off-white definitivo. Commit `c1536b5`.
- **2026-12-01 (meio-dia):** aprovação da distinção formal consultiva/operacional (ADR 0014 §6); aprovação da ferramenta `compare-public-profiles` (dado real, só leitura, sem canal de contato); fotos sintéticas (IA, geradas pela fundadora) nos perfis demo.
- **2026-12-01 (manhã):** fundo chumbo (revertido na mesma tarde — ver acima); migration 0135 (cidade/estilo do catálogo fictício) aplicada em produção.
