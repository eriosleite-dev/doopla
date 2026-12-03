'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

import type { BookingPreviewProfile } from '@/lib/supabase/types';
import { EyeLogo } from '../_home/EyeLogo';
import { searchBookingPreviewAction } from './actions';
import { BrandPlaceholderTile } from './BrandPlaceholderTile';
import { BOOKING_PREVIEW_EXAMPLES, DEFAULT_CATALOG_EXAMPLE_QUERY } from './examples';
import { formatEventDate, parseEventDate, parseLocation } from './parse-request';
import { PhotoGallery } from './PhotoGallery';
import styles from './preview.module.css';

const PHOTO_SRC: Record<string, string> = {
  club: '/encontrar/club.jpg',
  live: '/encontrar/live.jpg',
};

// Achado da fundadora (01/12/2026, spec de evolução do /encontrar):
// "não utilize imagens genéricas de festivais, multidões ou bancos de
// imagem como substituição à fotografia principal do artista real" —
// as 2 fotos de demonstração (club.jpg/live.jpg) são exatamente isso.
// Desligado permanentemente; o catálogo demo usa DEMO_ARTIST_PHOTOS
// abaixo ou o tile de marca, nunca banco de imagem genérico.
const SHOW_DEMO_STOCK_PHOTOS = false;

// Fotos SINTÉTICAS (geradas por IA pela própria fundadora, não fotos
// de pessoa real — confirmado 01/12/2026 antes de usar) pros perfis
// fictícios do catálogo demo (migration 0133/0135). Mapeadas por
// `name` (não por id, pra sobreviver a um reseed do catálogo). Todo
// perfil do catálogo tem foto própria — achado da fundadora: "tira o
// card que não tem foto, não quero ele sem foto" (sobre "Traço Fino",
// que reaproveitava a foto de Canto Leste e, depois de perder essa
// foto duplicada, ficou com o ícone de placeholder — ela preferiu
// remover o perfil inteiro a deixar um card sem foto; ver migration
// 0138, que apaga a linha).
const DEMO_ARTIST_PHOTOS: Record<string, string> = {
  'Sala 04': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Neon%20Nightclub%20DJ%20Set-3%20(1).png',
  'Pulso Baixo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Curly-Haired%20Man%20in%20Urban%20Streetwear-1%20(1).png',
  'Luz Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Sunlit%20Tattooed%20Artist%20in%20His%20Studio-4%20(1).png',
  'Canto Leste': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Moody%20Singer%20in%20a%20Warm%20Studio-2%20(1).png',
  // Rodada 2 (01/12/2026, migration 0137) — achado da fundadora: "subi
  // várias fotos... para a gente ter mais variedade". Conferidas uma a
  // uma: são 19 pessoas DIFERENTES, cada uma virou um perfil novo
  // (nunca juntadas na galeria de um perfil existente).
  'Cabine Vermelha': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/01_dj_01.jpg',
  'Luz de Âmbar': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/02_dj_02.jpg',
  'Setor Noturno': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/03_dj_03.jpg',
  'Voz de Vidro': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/05_cantora_02.jpg',
  'Corda Solta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/06_musico_01.jpg',
  'Sopro Azul': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/07_saxofonista_01.jpg',
  'Estúdio Aberto': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/08_produtor_musical_01.jpg',
  'Luz Cruzada': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/09_fotografa_01.jpg',
  'Grão Fino': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/10_fotografo_01.jpg',
  'Alfaiataria Solta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/11_stylist_01.jpg',
  'Tela Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/12_artista_01.jpg',
  'Caimento Certo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/13_stylist_02.jpg',
  'Linha Mestra': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/14_designer_01.jpg',
  'Riff Solto': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/15_guitarrista_01.jpg',
  'Gesto Cru': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/16_artista_02.jpg',
  'Direção Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/17_diretora_criativa_01.jpg',
  'Forma Solta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/18_artista_03.jpg',
  'Sombra Clara': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/19_fotografa_02.jpg',
  'Quadro Vivo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/20_fotografo_02.jpg',
};

// Achado da fundadora (revisão do painel de filtros, 01/12/2026): "não
// limite as possibilidades de pesquisa aos dados fictícios atualmente
// cadastrados" — o teto de 4 perfis vinha justamente de uma referência
// de densidade visual (grade 2x2), mas ela já pediu em outro momento
// pra não limitar artificialmente. Removido: mostra todo o catálogo
// que a busca/filtro devolver.

const PROFESSION_LABELS: Record<string, string> = {
  dj: 'DJ',
  fotografo: 'Fotógrafo(a)',
  maquiador: 'Maquiador(a)',
  musico: 'Músico(a)',
  // Rodada 2 (migration 0137) — profissões novas trazidas pelas fotos
  // que a fundadora subiu ("mais variedade"). profession_key é texto
  // livre (sem enum), mas sem entrada aqui cairia no fallback de
  // mostrar a chave crua (`?? profile.profession_key`) em vez de um
  // rótulo legível.
  estilista: 'Estilista',
  artista: 'Artista',
  designer: 'Designer',
  diretor_criativo: 'Diretor(a) Criativo(a)',
};

// Achado da fundadora (revisão do painel de filtros): só "mais
// relevantes" e "melhores avaliações" dependem de dado que sempre
// existe; "mais próximos" precisa de uma localização (pedida de forma
// contextual quando ausente — nunca um campo desativado "Em breve") e
// "novos talentos" usa created_at, que já existe na tabela real.
type SortBy = 'relevant' | 'topRated' | 'closest' | 'newest';
type SlideAnim = '' | 'outLeft' | 'outRight' | 'inLeft' | 'inRight';

const FAVORITES_STORAGE_KEY = 'doopla_encontrar_favoritos_demo';

// Achado da fundadora ("adicione um ícone discreto de favorito"): o
// `public.favorites` real (migration 0029) referencia profile_id de
// usuário de verdade — não dá pra apontar pra uma linha fictícia de
// booking_preview_profiles sem confundir as duas coisas. Até esta
// prévia usar artistas reais, o favorito aqui é só local (localStorage,
// por navegador), nunca persistido numa conta — ver resposta sobre a
// Fase 2 (favoritos de verdade, reaproveitando a tabela que já existe).
function useDemoFavorites() {
  const [ids, setIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
        if (raw) setIds(new Set(JSON.parse(raw)));
      } catch {
        // localStorage indisponível (ex.: aba privada) — segue sem favoritos.
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  function toggle(id: string) {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // idem — segue só na memória da sessão.
      }
      return next;
    });
  }
  return { ids, toggle };
}

// Selo de verificação — achado da fundadora (revisão desktop): "selo
// azul de verificação ao lado do nome, conforme a referência".
function VerifiedBadge({ className, size = 12 }: { className?: string; size?: number }) {
  return (
    <span
      className={[styles.verifiedBadge, className].filter(Boolean).join(' ')}
      style={{ width: size + 6, height: size + 6 }}
      title="Perfil verificado"
      aria-label="Perfil verificado"
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 13l4.5 4.5L19 7" />
      </svg>
    </span>
  );
}

// Assinatura visual única de toda intervenção proativa da IA (achado
// da fundadora, 02/12/2026, ADR 0016) — usada tanto no .aiNote do
// perfil individual quanto na sugestão de análise da seleção na lista
// de salvos. Extraído pra componente só porque as duas cópias tinham
// ficado byte-a-byte idênticas (nunca a mesma coisa que "três linhas
// parecidas" — aqui é literalmente a mesma marcação, duas vezes).
function AiEyes() {
  return (
    <span className={styles.aiNoteEyes} aria-hidden="true">
      <span className={styles.aiNoteEye}>
        <span className={styles.aiNoteEyePupil} />
      </span>
      <span className={styles.aiNoteEye}>
        <span className={styles.aiNoteEyePupil} />
      </span>
    </span>
  );
}

// Linguagem visual de IA em toda a plataforma (achado da fundadora,
// 02/12/2026 — ver ADR 0016 §8): estrelinhas = ação inteligente
// iniciada pelo usuário (este ícone); olhinhos (AiEyes acima) =
// intervenção espontânea da IA. Nunca o mesmo ícone pros dois.
function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M11 2.5c.18 2.29 1.9 4.01 4.19 4.19a.31.31 0 0 1 0 .62c-2.29.18-4.01 1.9-4.19 4.19a.31.31 0 0 1-.62 0c-.18-2.29-1.9-4.01-4.19-4.19a.31.31 0 0 1 0-.62c2.29-.18 4.01-1.9 4.19-4.19a.31.31 0 0 1 .62 0Z" />
      <path d="M18.3 13.2c.11 1.37 1.14 2.4 2.51 2.51a.19.19 0 0 1 0 .38c-1.37.11-2.4 1.14-2.51 2.51a.19.19 0 0 1-.38 0c-.11-1.37-1.14-2.4-2.51-2.51a.19.19 0 0 1 0-.38c1.37-.11 2.4-1.14 2.51-2.51a.19.19 0 0 1 .38 0Z" />
    </svg>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" width="12" height="12" fill="currentColor" aria-hidden="true">
      <path d="M10 1.5l2.47 5.4 5.93.6-4.46 3.98 1.27 5.82L10 14.9l-5.21 2.4 1.27-5.82L1.6 7.5l5.93-.6L10 1.5Z" />
    </svg>
  );
}

// Beta "Busca, perfis e booking" — prévia pública demonstrativa
// (/encontrar). Lê só booking_preview_profiles (catálogo fictício, via
// searchBookingPreviewAction) — nunca artist_profiles. `q`/`i` na URL
// (texto do pedido + posição na seleção) sobrevivem a "voltar" depois
// de abrir um link externo, porque são a própria URL, não estado
// perdido num unmount.
export default function EncontrarPage() {
  return (
    <Suspense fallback={null}>
      <BookingPreviewScreen />
    </Suspense>
  );
}

function BookingPreviewScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialIndex = Number(searchParams.get('i') ?? '0') || 0;
  // Achado da fundadora: "digito DJ [na Home]... já vai direto para o
  // perfil de um dos DJs... não é pra pular essa etapa" — bug real: só
  // `q` na URL já abria o perfil direto, pulando a grade de
  // resultados. Isso colidia dois fluxos diferentes que usam a MESMA
  // URL: (1) uma busca nova chegando de fora (ex.: link "Ver como vai
  // funcionar" da Home, que só carrega `?q=`) deve mostrar a GRADE
  // filtrada; (2) reabrir um perfil compartilhado/voltar de uma aba
  // externa (carrega `?q=&i=`) deve reabrir aquele perfil específico.
  // `i` ausente na URL agora significa "fluxo 1" (nunca abre detalhe
  // sozinho); só a presença explícita de `i` (mesmo "i=0") significa
  // "fluxo 2".
  const hasInitialIndex = searchParams.has('i');

  const [input, setInput] = useState(initialQuery);
  const [brief, setBrief] = useState(initialQuery);
  // Achado da fundadora (revisão do painel de filtros): "área de
  // refinamento por linguagem natural" — texto complementar, nunca
  // obrigatório, que entra na MESMA busca real (nunca um campo
  // decorativo). Ver effectiveQuery abaixo.
  const [refinement, setRefinement] = useState('');
  const [results, setResults] = useState<BookingPreviewProfile[]>([]);
  const [exampleResults, setExampleResults] = useState<BookingPreviewProfile[]>([]);
  // Achado da fundadora: "a primeira página que aparece rápida é 'não
  // encontramos ninguém'... tira isso" — bug real, não só percepção:
  // no primeiro render exampleResults ainda é [] (a busca do catálogo
  // é assíncrona), e `loading` (controlado pelo efeito de busca REAL,
  // que nem roda sem query) já começa false — então noResults dava
  // true por um instante, antes do catálogo chegar. catalogLoading é
  // um estado SEPARADO, só pra essa primeira carga.
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(initialIndex);
  const [detailOpen, setDetailOpen] = useState(Boolean(initialQuery) && hasInitialIndex);
  const [slideAnim, setSlideAnim] = useState<SlideAnim>('');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [consultSummary, setConsultSummary] = useState<string | null>(null);
  // Achado da fundadora (02/12/2026): "estrelinhas = ação inteligente
  // iniciada pelo usuário" (ver ADR 0016 §8) — compareSummary é o
  // resultado dessa ação (botão "Comparar com outros talentos"),
  // sempre invalidado junto de consultSummary (mesmos 3 pontos:
  // nova busca, abrir outro perfil, navegar entre artistas).
  const [compareSummary, setCompareSummary] = useState<string | null>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  // Achado da fundadora: "separe tecnicamente filtros de ordenação" —
  // dois estados distintos, nunca um "filtro" genérico misturando os
  // dois. Preferências/ordenação são as ÚNICAS opções do painel agora
  // (revisão 01/12/2026) — sem categoria/cidade/estilo em dropdown.
  const [sortBy, setSortBy] = useState<SortBy>('relevant');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [wellRatedOnly, setWellRatedOnly] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [savedListOpen, setSavedListOpen] = useState(false);
  // Achado da fundadora: "prévia da biografia... opção 'Ler
  // biografia completa', expandindo o texto na própria tela" — nunca
  // uma página separada. bioOverflows só fica true quando o texto
  // realmente transborda o clamp de 3 linhas (medido via ref abaixo),
  // nunca um botão "ler mais" decorativo que não revela nada extra.
  const [bioExpanded, setBioExpanded] = useState(false);
  const [bioOverflows, setBioOverflows] = useState(false);
  const bioRef = useRef<HTMLParagraphElement>(null);
  const favorites = useDemoFavorites();
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const slideTimer = useRef<number | null>(null);
  const shareFeedbackTimer = useRef<number | null>(null);

  // Mesma rotação de exemplos da barra da Home (HomeBookingSearchBar) —
  // pausa com o campo focado ou preenchido, nunca envia um exemplo
  // sozinho (só placeholder; buscar exige texto digitado).
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = setTimeout(() => setReducedMotion(query.matches), 0);
    function onChange() {
      setReducedMotion(query.matches);
    }
    query.addEventListener('change', onChange);
    return () => {
      clearTimeout(timer);
      query.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    if (focused || input || reducedMotion) return;
    const id = window.setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % BOOKING_PREVIEW_EXAMPLES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [focused, input, reducedMotion]);

  // Catálogo fictício inteiro (ver DEFAULT_CATALOG_EXAMPLE_QUERY),
  // buscado sempre (não só quando não há busca inicial) — é o que
  // permite resolver "talentos salvos" por id independentemente de
  // qual busca esteja ativa agora (ver savedProfiles abaixo).
  useEffect(() => {
    let active = true;
    searchBookingPreviewAction(DEFAULT_CATALOG_EXAMPLE_QUERY).then((data) => {
      if (!active) return;
      setExampleResults(data);
      setCatalogLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Achado da fundadora (revisão do painel de filtros): o refinamento
  // em linguagem natural "deve utilizar uma integração real de busca
  // inteligente, sem simular capacidades inexistentes" — então entra
  // na MESMA chamada real (search_booking_preview), nunca um filtro
  // decorativo à parte. effectiveQuery é o texto de fato buscado;
  // input/brief continuam refletindo só o que a pessoa digitou na
  // barra principal.
  const effectiveQuery = [brief, refinement].map((s) => s.trim()).filter(Boolean).join(' ');
  const searched = Boolean(effectiveQuery);

  useEffect(() => {
    let active = true;
    if (!effectiveQuery) {
      // setTimeout(.., 0) — mesmo padrão de notifications-context.tsx,
      // nunca setState síncrono direto no corpo do efeito.
      const timer = setTimeout(() => {
        if (!active) return;
        setResults([]);
        setLoading(false);
      }, 0);
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }
    setTimeout(() => active && setLoading(true), 0);
    searchBookingPreviewAction(effectiveQuery).then((data) => {
      if (!active) return;
      setResults(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [effectiveQuery]);

  // Mantém texto do pedido + posição na seleção NA URL — é o que
  // garante "ao voltar de um perfil, mantenha o texto e a posição",
  // inclusive depois de abrir um link externo em outra aba/guia. `i`
  // só entra na URL quando o perfil está REALMENTE aberto (antes era
  // "index > 0", o que deixava uma busca comum com índice 0 idêntica
  // a uma reabertura de perfil — a raiz do achado acima); sem `i`, a
  // próxima visita a esta URL nunca abre detalhe sozinha.
  useEffect(() => {
    const params = new URLSearchParams();
    if (brief) params.set('q', brief);
    if (detailOpen) params.set('i', String(index));
    const qs = params.toString();
    router.replace(qs ? `/encontrar?${qs}` : '/encontrar', { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brief, index, detailOpen]);

  useEffect(() => {
    return () => {
      if (slideTimer.current) window.clearTimeout(slideTimer.current);
      if (shareFeedbackTimer.current) window.clearTimeout(shareFeedbackTimer.current);
    };
  }, []);

  // Fecha o modal do artista com Esc (achado da fundadora: "o card
  // cresce como um modal" — então fecha como um modal também).
  useEffect(() => {
    if (!detailOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setDetailOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailOpen]);

  // Achado da fundadora ("não quero todos os filtros expostos, é um
  // ícone — bottom sheet no mobile, painel no desktop"): abre sob
  // demanda, fecha com Esc (clique fora fecha via o próprio scrim).
  useEffect(() => {
    if (!filterSheetOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setFilterSheetOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filterSheetOpen]);

  useEffect(() => {
    if (!savedListOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSavedListOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [savedListOpen]);

  // Achado da fundadora ("ao fechar o perfil, retornar exatamente ao
  // ponto anterior"): sem isso, um scroll de mouse sobre uma área do
  // overlay fora do .detailScroll (ex.: por cima do header fixo)
  // conseguia rolar o <body> por trás dele — invisível enquanto o
  // modal está aberto, mas a grade aparecia numa posição DIFERENTE da
  // que a pessoa deixou ao fechar. Trava o scroll do body enquanto
  // qualquer overlay full-screen estiver aberto.
  useEffect(() => {
    if (!detailOpen && !filterSheetOpen && !savedListOpen && !galleryOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [detailOpen, filterSheetOpen, savedListOpen, galleryOpen]);

  function runSearch(text: string) {
    const trimmed = text.trim();
    setInput(trimmed);
    setBrief(trimmed);
    setIndex(0);
    setConsultSummary(null);
    setCompareSummary(null);
    setGalleryOpen(false);
  }

  function resetFilters() {
    setVerifiedOnly(false);
    setWellRatedOnly(false);
    setSortBy('relevant');
    setRefinement('');
  }

  // Antes da 1ª busca real, o "palco" mostra o catálogo fictício
  // inteiro (exampleResults) como exemplo ilustrativo; depois que a
  // pessoa busca, vira os resultados de verdade — nunca os dois
  // misturados.
  const displayResults = searched ? results : exampleResults;

  // Localização considerada pra "mais próximos" e pro texto de status —
  // vem do que a pessoa escreveu (barra principal + refinamento),
  // nunca de geolocalização do navegador (achado da fundadora: "sem
  // exigir acesso à localização pessoal").
  const eventDate = effectiveQuery ? parseEventDate(effectiveQuery) : null;
  const location = effectiveQuery ? parseLocation(effectiveQuery) : null;

  const visibleResults = displayResults
    .filter((p) => !verifiedOnly || p.verified)
    .filter((p) => !wellRatedOnly || (p.rating ?? 0) >= 4.5)
    .slice()
    .sort((a, b) => {
      if (sortBy === 'topRated') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === 'closest' && location) {
        // Achado: sem geocodificação real, "mais próximos" compara o
        // texto da cidade informada contra a cidade do perfil — não é
        // distância geográfica de verdade, é o que dá pra fazer
        // honestamente com o dado que existe hoje.
        const needle = location.toLowerCase();
        const aMatch = (a.city ?? '').toLowerCase().includes(needle) ? 0 : 1;
        const bMatch = (b.city ?? '').toLowerCase().includes(needle) ? 0 : 1;
        return aMatch - bMatch;
      }
      return 0;
    });

  const activeFilterCount = [verifiedOnly, wellRatedOnly, sortBy !== 'relevant', Boolean(refinement.trim())].filter(Boolean).length;

  // Talentos salvos — resolvidos contra o catálogo inteiro
  // (exampleResults), não contra visibleResults (que reflete a busca
  // ATUAL, que pode não incluir um perfil salvo antes). Achado da
  // fundadora: "acesso intuitivo aos talentos salvos".
  const savedProfiles = exampleResults.filter((p) => favorites.ids.has(p.id));

  function openDetail(i: number) {
    setIndex(i);
    setConsultSummary(null);
    setCompareSummary(null);
    setGalleryOpen(false);
    setDetailOpen(true);
  }

  // Achado da fundadora: trocar de perfil (dentro do modal) tem que
  // parecer o Tinder — o card sai pro lado e o próximo entra do lado
  // oposto, nunca uma troca instantânea de conteúdo. Sem animação sob
  // prefers-reduced-motion (mesma regra do resto da página).
  function move(step: number) {
    const nextIndex = Math.max(0, Math.min(visibleResults.length - 1, index + step));
    if (nextIndex === index) return;
    setConsultSummary(null);
    setCompareSummary(null);
    setGalleryOpen(false);
    if (reducedMotion) {
      setIndex(nextIndex);
      return;
    }
    if (slideTimer.current) window.clearTimeout(slideTimer.current);
    setSlideAnim(step > 0 ? 'outLeft' : 'outRight');
    slideTimer.current = window.setTimeout(() => {
      setIndex(nextIndex);
      setSlideAnim(step > 0 ? 'inRight' : 'inLeft');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSlideAnim(''));
      });
    }, 200);
  }

  useEffect(() => {
    if (!detailOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (galleryOpen) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleResults.length, galleryOpen, index, detailOpen]);

  const artist = visibleResults[index];
  const artistPhoto = artist ? DEMO_ARTIST_PHOTOS[artist.name] : undefined;
  const hasRealPhoto = Boolean(artistPhoto) || (SHOW_DEMO_STOCK_PHOTOS && artist && artist.photo_kind !== 'placeholder');

  // Achado da fundadora: "a foto demora pra carregar e troca o nome,
  // tem um bug aí" — real: o nome vem do estado (pinta na hora), mas a
  // foto do PRÓXIMO artista só começa a buscar na rede no instante em
  // que o swipe troca o índice (200ms de animação não é tempo
  // suficiente pra isso numa rede real) — daí o descompasso nome/foto.
  // Pré-carrega a foto do vizinho anterior/seguinte (mesmo `sizes` do
  // <Image> real abaixo, pra bater com a mesma URL otimizada e virar
  // cache hit) assim que o perfil abre ou o índice muda, então na
  // hora de deslizar a foto já está pronta no cache do navegador.
  const prevNeighbor = detailOpen ? visibleResults[index - 1] : undefined;
  const nextNeighbor = detailOpen ? visibleResults[index + 1] : undefined;
  const prevNeighborPhoto = prevNeighbor ? DEMO_ARTIST_PHOTOS[prevNeighbor.name] : undefined;
  const nextNeighborPhoto = nextNeighbor ? DEMO_ARTIST_PHOTOS[nextNeighbor.name] : undefined;

  // Mede se a bio clampada (3 linhas, ver .bodyBioClamped) realmente
  // transborda — só então o botão "Ler biografia completa" aparece.
  // Reseta pra fechado a cada troca de perfil (swipe/seta), senão o
  // próximo artista herdaria o estado expandido do anterior. Depende
  // também de detailOpen (não só artist?.id): o artista no índice 0 já
  // está "selecionado" antes mesmo do perfil abrir, então sem
  // detailOpen aqui o efeito rodaria uma única vez cedo demais — bioRef
  // ainda null, porque o overlay nem está no DOM — e nunca mais de
  // novo pro 1º perfil (achado ao testar: o botão nunca aparecia).
  useEffect(() => {
    if (!detailOpen) return;
    // setTimeout(.., 0) — mesmo padrão de notifications-context.tsx,
    // nunca setState síncrono direto no corpo do efeito.
    const timer = setTimeout(() => {
      setBioExpanded(false);
      const el = bioRef.current;
      setBioOverflows(el ? el.scrollHeight > el.clientHeight + 1 : false);
    }, 0);
    return () => clearTimeout(timer);
  }, [artist?.id, detailOpen]);

  // IA contextual discreta (ADR 0014 §6 — só consultiva: "explicação
  // de relevância"/"sugestões contextuais", nunca ação operacional).
  // Achado da fundadora (02/12/2026, rodada 3): "você mencionou DJ —
  // por isso Pulso Baixo apareceu" não acrescenta informação relevante
  // (é só ecoar a própria busca da pessoa) — "a Doopla deve explicar a
  // compatibilidade... considerando estilo, experiência, especialidade
  // e necessidades do evento... se não houver informação relevante,
  // não é necessário exibir nenhuma intervenção". Por isso: profissão
  // sozinha batendo NUNCA é motivo suficiente (é o próprio critério de
  // busca, não uma explicação); só dispara com um sinal mais específico
  // e REAL — especialidade (style_tags) ou cidade — e, quando dispara,
  // soma prova social real (nota/avaliações) quando existe, em vez de
  // só repetir o termo buscado. matchesWord cobre a variação singular/
  // plural mais comum ("casamento" buscado vs. tag "Casamentos") sem
  // virar um matching fuzzy de verdade.
  const aiNote = (() => {
    if (!artist) return null;
    if (searched && effectiveQuery) {
      const q = effectiveQuery.toLowerCase();
      const stem = (s: string) => s.toLowerCase().replace(/s$/, '');
      const matchesWord = (word: string) => q.includes(stem(word)) || stem(q).includes(stem(word));

      const matchedTag = artist.style_tags.find((tag) => matchesWord(tag));
      const hasCredibility = artist.rating != null && artist.rating >= 4.5 && (artist.review_count ?? 0) >= 10;
      if (matchedTag) {
        const credibility = hasCredibility ? `, com nota ${artist.rating!.toFixed(1)} em ${artist.review_count} avaliações` : '';
        return `${artist.name} tem ${matchedTag} como especialidade${credibility} — compatível com o que você busca.`;
      }

      const cityFirstPart = artist.city?.split(',')[0]?.trim();
      if (cityFirstPart && matchesWord(cityFirstPart)) {
        return `${artist.name} atua em ${artist.city}, dentro da região que você busca.`;
      }

      // Profissão sozinha batendo (sem especialidade/cidade) não é
      // informação nova — a pessoa já sabe que buscou "DJ" e viu um DJ.
      return null;
    }
    return `Explorando sem uma busca específica? Posso ajudar a consultar disponibilidade ou solicitar uma proposta para ${artist.name} — é só tocar no botão abaixo.`;
  })();

  function simulateConsult() {
    if (!artist) return;
    const parts = [`Você escolheu ${artist.name}.`];
    if (eventDate) parts.push(`Data: ${formatEventDate(eventDate)} (ilustrativa).`);
    if (location) parts.push(`Local: ${location} (ilustrativo).`);
    parts.push('No lançamento, a Doopla consultará o artista pelo WhatsApp após sua autorização.');
    parts.push('Nenhuma mensagem foi enviada.');
    setConsultSummary(parts.join(' '));
  }

  // Achado da fundadora (02/12/2026): "Comparar com outros talentos"
  // (estrelinhas — ação do usuário, não sugestão espontânea da IA; ver
  // ADR 0016 §8). Mesma disciplina de simulateConsult: nunca inventa
  // um resultado de análise (ADR 0014 §1.4 proíbe % de compatibilidade
  // fictícia), só confirma o pedido e diz honestamente que a análise
  // em si — perfil, especialidades, portfólio, avaliações, adequação
  // ao evento, direto na conversa com a Doopla — ainda não existe.
  // Contexto vem da busca/favoritos atuais, nunca de uma lista
  // montada manualmente (achado explícito).
  function simulateCompare() {
    if (!artist) return;
    const others = savedProfiles.filter((p) => p.id !== artist.id);
    const parts = [
      others.length > 0
        ? `Comparando ${artist.name} com ${others.length === 1 ? others[0].name : `os outros ${others.length} talentos favoritados`} nesta busca.`
        : `Comparando ${artist.name} com outros talentos relevantes para esta busca.`,
    ];
    parts.push('No lançamento, a Doopla vai analisar perfil, especialidades, portfólio, avaliações e adequação ao evento direto na conversa — sem precisar montar uma lista manualmente.');
    parts.push('Nenhuma análise foi realizada ainda.');
    setCompareSummary(parts.join(' '));
  }

  // Achado da fundadora ("gostei da opção de share a página do
  // artista", referência: Bumble) — compartilha a URL atual, que já
  // carrega q/i (texto do pedido + posição) pelos efeitos acima, então
  // quem recebe o link abre direto nesse mesmo perfil. Web Share API
  // quando existe (celular); clipboard como fallback (desktop).
  async function shareArtist() {
    if (!artist) return;
    const url = window.location.href;
    const shareData = { title: `${artist.name} · Doopla`, text: `Dá uma olhada no perfil de ${artist.name} na Doopla.`, url };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // pessoa cancelou o share nativo — não é erro, não faz nada.
      }
      return;
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setShareFeedback('Link copiado!');
      if (shareFeedbackTimer.current) window.clearTimeout(shareFeedbackTimer.current);
      shareFeedbackTimer.current = window.setTimeout(() => setShareFeedback(null), 1800);
    }
  }

  // Achado da fundadora: "remova completamente a frase 'a Doopla
  // representa você...'" — essa linha falava com artistas, não com
  // quem está descobrindo/contratando.
  const statusText = loading
    ? 'Buscando...'
    : searched
      ? results.length > 0
        ? `A Doopla encontrou ${results.length > 1 ? `${results.length} perfis` : 'alguém'} pra você${eventDate ? ` para ${formatEventDate(eventDate)}` : ''}${location ? `, em ${location}` : ''}, dentro do que você buscou.`
        : null
      : null;

  const noResults = !loading && !catalogLoading && visibleResults.length === 0;

  return (
    <main className={styles.screen}>
      {/* Achado da fundadora: "quero a cor vermelha de fundo só na
          parte que aparece o logo" — faixa própria, de ponta a ponta,
          nunca mais a tela inteira vermelha. */}
      <div className={styles.topBarWrap}>
        <div className={styles.topBar}>
          <Link href="/" aria-label="Voltar ao site da Doopla" className={styles.backButton}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <EyeLogo className={styles.brand} />
          {/* Achado da fundadora (revisão desktop): "reorganize o
              header para desktop, incluindo acesso à conta e aos
              talentos salvos" — mesmos botões em qualquer largura. */}
          <div className={styles.topBarActions}>
            <button
              type="button"
              className={styles.topBarIconButton}
              aria-label="Talentos salvos"
              onClick={() => setSavedListOpen(true)}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20.5s-7.5-4.6-9.7-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.7 5.5c-2.2 4.4-9.7 9-9.7 9Z" />
              </svg>
              {favorites.ids.size > 0 && <span className={styles.topBarBadge}>{favorites.ids.size}</span>}
            </button>
            <Link href="/login" className={styles.topBarIconButton} aria-label="Entrar ou criar conta">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="3.4" />
                <path d="M4.5 20c1.3-3.6 4.2-5.5 7.5-5.5s6.2 1.9 7.5 5.5" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.layout}>
        {statusText && <p className={styles.statusCaption}>{statusText}</p>}

        <form
          className={styles.searchPill}
          onSubmit={(event) => {
            event.preventDefault();
            runSearch(input);
          }}
        >
          {/* Achado da fundadora (revisão desktop): "garanta que exista
              uma forma evidente de enviar a pesquisa, tanto pelo
              teclado quanto pelo ícone de busca" — o ícone agora
              também é um botão de verdade, não só decorativo. */}
          <button type="submit" className={styles.searchPillIcon} aria-label="Buscar">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
          <input
            id="brief"
            type="text"
            aria-label="Descreva quem você procura, para quando e onde"
            maxLength={600}
            value={input}
            placeholder={BOOKING_PREVIEW_EXAMPLES[placeholderIndex]}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(event) => setInput(event.target.value)}
          />
        </form>

        {/* Achado da fundadora: "Explore talentos" à esquerda, ícone de
            filtros (sliders horizontais) à direita — nunca os chips
            todos expostos como antes. */}
        <div className={styles.exploreBar}>
          <span className={styles.exploreLabel}>Explore talentos</span>
          <button
            type="button"
            className={styles.filterToggle}
            aria-label="Filtrar e ordenar resultados"
            aria-expanded={filterSheetOpen}
            onClick={() => setFilterSheetOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <circle cx="9" cy="7" r="2" fill="#121110" stroke="currentColor" />
              <line x1="4" y1="17" x2="20" y2="17" />
              <circle cx="16" cy="17" r="2" fill="#121110" stroke="currentColor" />
            </svg>
            {activeFilterCount > 0 && <span className={styles.filterDot} aria-hidden="true" />}
          </button>
        </div>

        {noResults && (
          <div className={styles.emptyState}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <p className={styles.emptyStateTitle}>Nenhum resultado encontrado</p>
            <p className={styles.emptyStateText}>
              {/* Achado da fundadora: "não impeça a pessoa de pesquisar" —
                  ausência de resultado pra uma busca específica nunca
                  é apresentada como limite da plataforma. */}
              Ainda não encontrei um talento assim no catálogo de demonstração. Tenta ajustar os filtros ou descrever de outro jeito.
            </p>
            <button type="button" className={styles.emptyStateButton} onClick={resetFilters}>
              Limpar filtros
            </button>
          </div>
        )}
      </div>

      {/* Achado da fundadora (galeria editorial full-bleed, 01/12/2026):
          "o grid deve ocupar 100% da largura disponível... remova
          qualquer max-width, padding, margin ou classe container que
          esteja limitando sua largura" — por isso a grade é irmã do
          .layout (que tem padding pra busca/título), nunca filha dele;
          nada herdado. MascotEyes removido daqui também (achado: "os
          olhos gigantes aparecendo isoladamente abaixo do grid" — a
          identidade de IA só deve aparecer durante interação real). */}
      {!noResults && (
        <div className={styles.resultsGrid}>
          {visibleResults.map((profile, i) => {
            const profilePhoto = DEMO_ARTIST_PHOTOS[profile.name];
            const profileHasPhoto = Boolean(profilePhoto) || (SHOW_DEMO_STOCK_PHOTOS && profile.photo_kind !== 'placeholder');
            const isFavorite = favorites.ids.has(profile.id);
            return (
              // <div role="button"> porque o coração dentro é um <button> de
              // verdade — HTML não permite <button> dentro de <button>
              // (achado no log de hidratação); onKeyDown cobre o teclado.
              <div
                key={profile.id}
                role="button"
                tabIndex={0}
                className={styles.gridCard}
                onClick={() => openDetail(i)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openDetail(i);
                  }
                }}
              >
                <div className={styles.gridPhoto}>
                  {profileHasPhoto ? (
                    <Image alt="" src={profilePhoto ?? PHOTO_SRC[profile.photo_kind]} fill sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw" className={styles.photo} />
                  ) : (
                    <BrandPlaceholderTile professionKey={profile.profession_key} />
                  )}
                  {/* Achado da fundadora (revisão desktop): "coração
                      discreto no canto superior direito de cada
                      card". stopPropagation pra não abrir o detalhe
                      ao favoritar direto da grade. */}
                  <button
                    type="button"
                    className={`${styles.gridHeart} ${isFavorite ? styles.gridHeartActive : ''}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      favorites.toggle(profile.id);
                    }}
                    aria-pressed={isFavorite}
                    aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                      <path d="M12 20.5s-7.5-4.6-9.7-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.7 5.5c-2.2 4.4-9.7 9-9.7 9Z" />
                    </svg>
                  </button>
                  <div className={styles.gridOverlay}>
                    <div className={styles.gridTopRow}>
                      <p className={styles.gridName}>
                        {profile.name}
                        {profile.verified && <VerifiedBadge className={styles.gridVerified} size={11} />}
                      </p>
                      {profile.rating != null && (
                        <p className={styles.gridRating}>
                          <StarIcon /> {profile.rating.toFixed(1)}
                        </p>
                      )}
                    </div>
                    <p className={styles.gridMeta}>
                      {PROFESSION_LABELS[profile.profession_key] ?? profile.profession_key}
                      {profile.style_tags[0] && ` · ${profile.style_tags[0]}`}
                    </p>
                    {profile.city && <p className={styles.gridCity}>{profile.city}</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filterSheetOpen && (
        <div className={styles.sheetOverlay} onClick={(event) => event.target === event.currentTarget && setFilterSheetOpen(false)}>
          <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="Filtros">
            <div className={styles.sheetHandle} aria-hidden="true" />
            <div className={styles.sheetHeader}>
              <h2 className={styles.sheetTitle}>Filtros</h2>
              <button type="button" className={styles.sheetClearLink} onClick={resetFilters}>
                Limpar
              </button>
            </div>

            <div className={styles.sheetBody}>
              {/* Achado da fundadora (revisão do painel de filtros,
                  01/12/2026): "o painel deve conter exclusivamente"
                  preferências + ordenação + refinamento livre — sem
                  categoria/cidade/estilo/data/orçamento em campo
                  separado. A Doopla atende qualquer cidade/categoria;
                  o catálogo de demonstração não define a capacidade da
                  plataforma. */}
              <div className={styles.filterSection}>
                <label className={styles.switchRow}>
                  <span className={styles.switchLabel}>
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#1c8ffb" strokeWidth="2">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M8.5 12.3l2.2 2.2 4.8-4.8" />
                    </svg>
                    Apenas perfis verificados
                  </span>
                  <span className={styles.switchTrack}>
                    <input type="checkbox" className={styles.switchInput} checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} />
                    <span className={styles.switchThumb} aria-hidden="true" />
                  </span>
                </label>
                <label className={styles.switchRow}>
                  <span className={styles.switchLabel}>
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#121110" strokeWidth="1.8" strokeLinejoin="round">
                      <path d="M12 3.5l2.47 5.4 5.93.6-4.46 3.98 1.27 5.82L12 16.4l-5.21 2.4 1.27-5.82-4.46-3.98 5.93-.6L12 3.5Z" />
                    </svg>
                    Profissionais bem avaliados
                  </span>
                  <span className={styles.switchTrack}>
                    <input type="checkbox" className={styles.switchInput} checked={wellRatedOnly} onChange={(event) => setWellRatedOnly(event.target.checked)} />
                    <span className={styles.switchThumb} aria-hidden="true" />
                  </span>
                </label>
              </div>

              <div className={styles.filterSection}>
                <h3 className={styles.filterSectionTitle}>Ordenar por</h3>
                {(
                  [
                    { value: 'relevant', label: 'Mais relevantes' },
                    { value: 'topRated', label: 'Melhores avaliações' },
                    { value: 'closest', label: 'Mais próximos' },
                    { value: 'newest', label: 'Novos talentos' },
                  ] as const
                ).map((option) => (
                  <label className={styles.sortRow} key={option.value}>
                    <span>{option.label}</span>
                    <span className={styles.radioOuter}>
                      <input
                        type="radio"
                        name="sortBy"
                        className={styles.radioInput}
                        checked={sortBy === option.value}
                        onChange={() => setSortBy(option.value)}
                      />
                      <span className={styles.radioDot} aria-hidden="true" />
                    </span>
                  </label>
                ))}
                {sortBy === 'closest' && !location && (
                  <p className={styles.filterContextualHint}>Me diga sua cidade ou região aqui embaixo pra eu ordenar por proximidade.</p>
                )}
              </div>

              <div className={styles.filterSection}>
                <div className={styles.refineHeader}>
                  <span className={styles.refineIcon} aria-hidden="true">
                    <span />
                    <span />
                  </span>
                  <h3 className={styles.filterSectionTitle}>Tem algo específico em mente?</h3>
                </div>
                <p className={styles.refineDescription}>Me conte um pouco mais sobre o que você procura. Vou encontrar os talentos que mais combinam com você.</p>
                <textarea
                  className={styles.refineTextarea}
                  value={refinement}
                  onChange={(event) => setRefinement(event.target.value)}
                  placeholder="Cidade, data, horário, orçamento, estilo ou qualquer outro detalhe..."
                  rows={3}
                  maxLength={300}
                />
              </div>
            </div>

            <div className={styles.sheetFooter}>
              <button type="button" className={styles.sheetApplyButton} onClick={() => setFilterSheetOpen(false)}>
                Aplicar filtros
              </button>
            </div>
          </div>
        </div>
      )}

      {savedListOpen && (
        <div className={styles.sheetOverlay} onClick={(event) => event.target === event.currentTarget && setSavedListOpen(false)}>
          <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="Talentos salvos">
            <div className={styles.sheetHandle} aria-hidden="true" />
            <div className={styles.sheetHeader}>
              <h2 className={styles.sheetTitle}>Talentos salvos</h2>
              <button type="button" className={styles.sheetClearLink} onClick={() => setSavedListOpen(false)}>
                Fechar
              </button>
            </div>

            <div className={styles.sheetBody}>
              {savedProfiles.length === 0 ? (
                <p className={styles.savedEmpty}>Você ainda não salvou nenhum talento. Toque no coração de um perfil pra salvar aqui.</p>
              ) : (
                savedProfiles.map((profile) => {
                  const profilePhoto = DEMO_ARTIST_PHOTOS[profile.name];
                  return (
                    <div key={profile.id} className={styles.savedRow}>
                      <div className={styles.savedRowPhoto}>
                        {profilePhoto ? (
                          <Image alt="" src={profilePhoto} fill sizes="52px" className={styles.photo} />
                        ) : (
                          <BrandPlaceholderTile professionKey={profile.profession_key} />
                        )}
                      </div>
                      <div className={styles.savedRowInfo}>
                        <p className={styles.savedRowName}>
                          {profile.name}
                          {profile.verified && <VerifiedBadge className={styles.gridVerified} size={11} />}
                        </p>
                        <p className={styles.savedRowMeta}>
                          {PROFESSION_LABELS[profile.profession_key] ?? profile.profession_key}
                          {profile.style_tags[0] && ` · ${profile.style_tags[0]}`}
                          {profile.city && ` · ${profile.city}`}
                        </p>
                      </div>
                      <button type="button" className={styles.savedRowRemove} onClick={() => favorites.toggle(profile.id)} aria-label="Remover dos favoritos">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20.5s-7.5-4.6-9.7-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.7 5.5c-2.2 4.4-9.7 9-9.7 9Z" />
                        </svg>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {savedProfiles.length >= 2 && (
              <div className={styles.sheetFooter}>
                {/* Achado da fundadora (02/12/2026, premissa permanente
                    de UX — ADR 0016): a "comparação" deixa de ser um
                    botão manual ("Comparar talentos", antes desativado
                    aqui) e passa a ser uma sugestão contextual da IA,
                    com a mesma assinatura visual (olhinhos) do .aiNote
                    dentro do perfil — discreta, só aparece com contexto
                    real (2+ favoritos), nunca promete "consultar
                    disponibilidade"/"negociar" (ADR 0014 §6: isso é
                    inteligência operacional, ainda não construída —
                    ADR 0015). Continua só texto, sem botão/clique: nada
                    aqui executa uma ação real ainda. Copy evita
                    "comparar" de propósito (conotação negativa, achado
                    da fundadora) — "analisar"/"análise da seleção",
                    nunca ranquear perfis uns contra os outros. */}
                <div className={styles.aiNote}>
                  <AiEyes />
                  <p className={styles.aiNoteText}>
                    Você favoritou {savedProfiles.length} talentos. Em breve a Doopla vai poder analisar esses perfis e sugerir os mais indicados pra essa contratação.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {detailOpen && artist && (
        <div className={styles.detailOverlay}>
          {/* Pré-carrega a foto do artista anterior/seguinte, invisível
              (1x1px, fora da tela) — ver comentário em prevNeighbor/
              nextNeighbor acima. Mesmo `sizes` da foto real abaixo. */}
          {prevNeighborPhoto && (
            <div className={styles.photoPreload} aria-hidden="true">
              <Image alt="" src={prevNeighborPhoto} fill sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
          )}
          {nextNeighborPhoto && (
            <div className={styles.photoPreload} aria-hidden="true">
              <Image alt="" src={nextNeighborPhoto} fill sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
          )}
          {/* Mesma composição do header principal — reaproveita
              .topBar/.backButton/.brand/.topBarActions/.topBarIconButton
              tal qual (achado: "aparência de template" vinha, entre
              outras coisas, deste header ter uma composição diferente
              do resto do produto, só a logo solta). Fechar/favoritar/
              compartilhar saem de cima da foto — achado (mobile):
              "botão voltar, favorito e compartilhamento" pertencem ao
              header, não flutuando sobre a imagem. */}
          <div className={styles.detailHeader}>
            <div className={styles.topBar}>
              <button type="button" className={styles.backButton} onClick={() => setDetailOpen(false)} aria-label="Fechar perfil">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <EyeLogo className={styles.brand} />
              <div className={styles.topBarActions}>
                <button
                  type="button"
                  className={styles.topBarIconButton}
                  onClick={() => favorites.toggle(artist.id)}
                  aria-pressed={favorites.ids.has(artist.id)}
                  aria-label={favorites.ids.has(artist.id) ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                >
                  <svg viewBox="0 0 24 24" width="17" height="17" fill={favorites.ids.has(artist.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M12 20.5s-7.5-4.6-9.7-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.7 5.5c-2.2 4.4-9.7 9-9.7 9Z" />
                  </svg>
                </button>
                <button type="button" className={styles.topBarIconButton} onClick={shareArtist} aria-label="Compartilhar perfil">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4M7 8l5-5 5 5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
                  </svg>
                </button>
              </div>
            </div>
            {shareFeedback && <span className={styles.shareFeedback}>{shareFeedback}</span>}
          </div>
          <div className={styles.detailScroll}>
            <article
              className={[styles.card, slideAnim && styles[slideAnim]].filter(Boolean).join(' ')}
              aria-live="polite"
              onTouchStart={(event) => {
                const touch = event.touches[0];
                touchRef.current = { x: touch.clientX, y: touch.clientY };
              }}
              onTouchEnd={(event) => {
                if (!touchRef.current) return;
                const touch = event.changedTouches[0];
                const dx = touch.clientX - touchRef.current.x;
                const dy = touch.clientY - touchRef.current.y;
                if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
                touchRef.current = null;
              }}
            >
              {/* Achado da fundadora: "não quero uma fotografia dentro
                  de um card... a fotografia deve fazer parte da
                  própria arquitetura visual da página" — full-bleed,
                  0 margem/radius (ver .photoArea), sem ícones soltos
                  por cima (movidos pro header acima). Só os pontos de
                  posição continuam aqui, de propósito. */}
              <div className={styles.photoArea}>
                {hasRealPhoto ? (
                  <button type="button" className={styles.photoButton} onClick={() => setGalleryOpen(true)} aria-label="Ver foto em tamanho maior">
                    <Image alt="" src={artistPhoto ?? PHOTO_SRC[artist.photo_kind]} fill sizes="(max-width: 1024px) 100vw, 50vw" className={styles.photo} priority />
                  </button>
                ) : (
                  <BrandPlaceholderTile professionKey={artist.profession_key} />
                )}

                {/* Achado da fundadora: "no desktop, disponibilizar
                    setas e navegação pelo teclado" — o teclado
                    (ArrowLeft/ArrowRight) já existia; faltavam as
                    setas VISÍVEIS pra quem usa mouse. Só aparecem a
                    partir de 1024px (ver .artistNav) — no mobile a
                    navegação é por swipe, setas ali seriam redundantes
                    sobre uma foto full-bleed. */}
                {visibleResults.length > 1 && index > 0 && (
                  <button type="button" className={styles.artistNav} onClick={() => move(-1)} aria-label="Artista anterior">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                )}
                {visibleResults.length > 1 && index < visibleResults.length - 1 && (
                  <button type="button" className={`${styles.artistNav} ${styles.artistNavRight}`} onClick={() => move(1)} aria-label="Próximo artista">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}

                {/* Discreto de verdade (achado da fundadora) só funciona
                    até um número pequeno de pontos — acima disso uma
                    fileira de 1 ponto por resultado deixa de ser um
                    indicador e passa a ser ruído visual (o catálogo
                    hoje tem 23 perfis). Por isso o teto: com busca
                    ampla/sem filtro, escondemos em vez de mostrar algo
                    que não ficaria discreto (mesmo princípio já usado
                    em .galleryThumbs — nunca forçar um elemento que não
                    cabe no espírito do pedido). */}
                {visibleResults.length > 1 && visibleResults.length <= 8 && (
                  <div className={styles.dotPagination} role="tablist" aria-label="Perfis">
                    {visibleResults.map((p, i) => (
                      <span key={p.id} className={`${styles.dot} ${i === index ? styles.dotActive : ''}`} aria-hidden="true" />
                    ))}
                  </div>
                )}
              </div>
              <div className={styles.body}>
                <div className={styles.bodyTopRow}>
                  <h2 className={styles.bodyName}>
                    {artist.name}
                    {artist.verified && <VerifiedBadge className={styles.bodyVerified} size={14} />}
                  </h2>
                  {artist.rating != null && (
                    <p className={styles.bodyRating}>
                      <StarIcon className={styles.bodyRatingStar} /> {artist.rating.toFixed(1)}
                      {/* Achado da fundadora: "avaliações reais" —
                          mostra também a contagem (dado real da
                          tabela), não só a nota, quando existir. */}
                      {artist.review_count != null && <span className={styles.bodyRatingCount}> ({artist.review_count})</span>}
                    </p>
                  )}
                </div>
                {/* Achado da fundadora (redesign do perfil expandido):
                    "evite colocar profissão, especialidade e
                    localização em uma única linha longa" — cada uma
                    na sua própria linha; especialidades já têm seção
                    própria em chips logo abaixo. */}
                <p className={styles.bodyCategory}>{PROFESSION_LABELS[artist.profession_key] ?? artist.profession_key}</p>
                {artist.city && (
                  <p className={styles.bodyLocation}>
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    {artist.city}
                  </p>
                )}
                {/* Achado da fundadora: "exibir inicialmente até três
                    linhas; caso ultrapasse, apresentar 'Ler mais'; ao
                    expandir, apresentar 'Ler menos'; se a bio for
                    curta, não exibir nenhuma dessas ações" — bioOverflows
                    (medido em runtime via scrollHeight/clientHeight) é
                    exatamente esse terceiro caso: só true quando o
                    texto realmente transborda 3 linhas, nunca um botão
                    decorativo que não revela nada a mais. Um botão só,
                    alternando rótulo/ação (não dois botões distintos). */}
                <p ref={bioRef} className={bioExpanded ? styles.bodyBio : `${styles.bodyBio} ${styles.bodyBioClamped}`}>
                  {artist.bio}
                </p>
                {bioOverflows && (
                  <button
                    type="button"
                    className={styles.bioExpandButton}
                    onClick={() => setBioExpanded((v) => !v)}
                    aria-expanded={bioExpanded}
                  >
                    {bioExpanded ? 'Ler menos' : 'Ler mais'}
                  </button>
                )}
                {/* Achado da fundadora (02/12/2026, rodada 3): "perfil
                    sempre mostrar, só a bio que usuário abre pra ler
                    mais se tiver [transbordo real]" — removido o toggle
                    "Ver perfil completo"/profileExpanded: especialidades,
                    canais e a nota de IA agora sempre renderizam, nunca
                    atrás de um segundo clique. Único mecanismo de
                    expandir que resta é o da bio acima (bioOverflows),
                    exatamente como pedido. "Visual padrão" independente
                    do tamanho do texto: a bio tem seu próprio clamp de 3
                    linhas (.bodyBioClamped) antes de expandir — é esse
                    clamp que evita o painel desalinhar com textos
                    grandes, não um teto nas seções abaixo (especialidade/
                    canal são curtos por natureza, sempre quebram linha
                    via flex-wrap em vez de esticar o layout). */}
                {/* Seções com dado real — nunca uma seção vazia
                        fingindo existir (achado da fundadora: "não exiba
                        seções vazias ou funcionalidades indisponíveis").
                        Portfólio/trabalhos anteriores/vídeos ainda não têm
                        dado nenhum no catálogo fictício, então não
                        aparecem aqui até existir conteúdo de verdade. */}
                    {artist.style_tags.length > 0 && (
                      <div className={styles.profileSection}>
                        <h3 className={styles.profileSectionTitle}>Especialidades</h3>
                        <div className={styles.channelsPreview}>
                          {artist.style_tags.map((tag) => (
                            <span key={tag} className={styles.styleChip}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Nunca um link de verdade pro Instagram/site/e-mail do
                        artista — mesmo em simulação (achado da fundadora,
                        30/11/2026): se a pessoa pudesse sair direto pro
                        Instagram, ela pularia a Doopla, que é quem
                        representa o artista no contato. Ícones (não
                        emoji) — achado: "não utilizar emojis como ícones
                        de interface". */}
                    <div className={styles.channelsRow}>
                      <span className={styles.channelItem}>
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.3" cy="6.7" r=".6" fill="currentColor" stroke="none" />
                        </svg>
                        Instagram
                      </span>
                      <span className={styles.channelItem}>
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M10 13a4 4 0 0 0 5.66 0l2.83-2.83a4 4 0 0 0-5.66-5.66l-1.4 1.4" />
                          <path d="M14 11a4 4 0 0 0-5.66 0L5.5 13.83a4 4 0 0 0 5.66 5.66l1.4-1.4" />
                        </svg>
                        portfólio
                      </span>
                      <span className={styles.channelItem}>
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="M3 7l9 6 9-6" />
                        </svg>
                        e-mail
                      </span>
                    </div>
                    {/* Achado da fundadora (02/12/2026, premissa
                        permanente de UX — ver ADR 0016): "não precisamos
                        de uma ferramenta manual de comparação... remover
                        o botão 'Adicionar à comparação'... interface
                        minimalista, com apenas o coração, o
                        compartilhamento e o CTA vermelho". Removido —
                        nunca mais uma ferramenta manual aqui. A função
                        continua existindo, mas como sugestão contextual
                        da IA na lista de talentos salvos (ver .aiNote
                        reaproveitado logo abaixo de .sheetBody, no lugar
                        do antigo botão "Comparar talentos"), nunca
                        dentro do perfil de um único artista. Nome
                        também mudou (mesmo achado): "comparar" tem
                        conotação negativa (ranquear pessoas umas contra
                        as outras) — "análise da seleção" é o termo
                        certo daqui pra frente (inclusive no texto da IA
                        abaixo), nunca mais "comparar" em copy voltada
                        pro usuário. Nome técnico da função
                        (compare_public_profiles, já testada em código)
                        não muda — ninguém vê esse nome. */}
                    {/* IA contextual discreta — só aparece com uma
                        interação real (perfil aberto), nunca solta na
                        tela (achado: "a identidade da inteligência
                        artificial deve aparecer de forma discreta e
                        contextual"). Ver cálculo de aiNote: explica
                        relevância real quando vem de busca, nunca um
                        percentual ou justificativa inventada. */}
                    {aiNote && (
                      <div className={styles.aiNote}>
                        <AiEyes />
                        <p className={styles.aiNoteText}>{aiNote}</p>
                      </div>
                    )}
                    {consultSummary && (
                      <p role="status" className={styles.consultSummaryText}>
                        {consultSummary}
                      </p>
                    )}
                    <p className={styles.channelsNote}>Simulado. No lançamento, o contato sempre passa pela Doopla.</p>
                {/* Achado da fundadora: "remover o botão gigante
                    centralizado no rodapé de toda a página" — o CTA
                    deixa de ser um rodapé full-width por cima das
                    duas colunas e passa a viver DENTRO da coluna de
                    informação (ver .detailCta: position:fixed no
                    mobile funciona do mesmo jeito mesmo estando
                    aninhado aqui, porque fixed ignora o pai; sticky-ao-
                    fundo-da-coluna só no desktop). */}
                <div className={styles.detailCta}>
                  {/* Achado da fundadora (02/12/2026): "Comparar com
                      outros talentos", ícone de estrelinhas, acima do
                      CTA vermelho, texto branco centralizado sem
                      borda/fundo — ver referência anexada. Estrelinhas
                      = ação INICIADA PELO USUÁRIO (ADR 0016 §8),
                      nunca confundir com os olhinhos do .aiNote acima
                      (sugestão espontânea da IA). simulateCompare só
                      confirma o pedido com a mesma honestidade de
                      simulateConsult — nenhuma análise de verdade
                      acontece ainda (depende de conversa com a Doopla,
                      ainda não construída). */}
                  <button
                    type="button"
                    className={styles.compareAction}
                    onClick={simulateCompare}
                    disabled={Boolean(compareSummary)}
                  >
                    <SparklesIcon />
                    Comparar com outros talentos
                  </button>
                  {compareSummary && <p role="status" className={styles.compareActionSummary}>{compareSummary}</p>}
                  <button type="button" className={styles.detailCtaButton} onClick={simulateConsult} disabled={Boolean(consultSummary)}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M3 10h18M8 3v4M16 3v4" />
                    </svg>
                    Solicitar proposta
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}

      {galleryOpen && artist && hasRealPhoto && (
        <PhotoGallery photos={[{ src: artistPhoto ?? PHOTO_SRC[artist.photo_kind], alt: `${artist.name}, perfil ilustrativo` }]} onClose={() => setGalleryOpen(false)} />
      )}
    </main>
  );
}
