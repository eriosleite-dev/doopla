'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

import type { BookingPreviewProfile } from '@/lib/supabase/types';
import { EyeLogo } from '../_home/EyeLogo';
import { searchBookingPreviewAction } from './actions';
import { BrandPlaceholderTile } from './BrandPlaceholderTile';
import { BOOKING_PREVIEW_EXAMPLES, DEFAULT_CATALOG_EXAMPLE_QUERY } from './examples';
import { MascotEyes } from './MascotEyes';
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
// `name` (não por id, pra sobreviver a um reseed do catálogo) — só
// pras 4 que têm foto; "Traço Fino" (maquiador) fica no ícone de
// profissão até ter uma foto condizente.
const DEMO_ARTIST_PHOTOS: Record<string, string> = {
  'Sala 04': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Neon%20Nightclub%20DJ%20Set-3%20(1).png',
  'Pulso Baixo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Curly-Haired%20Man%20in%20Urban%20Streetwear-1%20(1).png',
  'Luz Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Sunlit%20Tattooed%20Artist%20in%20His%20Studio-4%20(1).png',
  'Canto Leste': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Moody%20Singer%20in%20a%20Warm%20Studio-2%20(1).png',
  'Traço Fino': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Moody%20Singer%20in%20a%20Warm%20Studio-2%20(1).png',
};

// Achado da fundadora: "é até 4 profissionais por enquanto" — teto de
// densidade da referência visual (grade 2x2). O catálogo fictício
// (migration 0133) continua com 5 linhas no banco; só a exibição é
// limitada a 4 por enquanto, sem apagar dado nenhum.
const MAX_VISIBLE_PROFILES = 4;

const PROFESSION_LABELS: Record<string, string> = {
  dj: 'DJ',
  fotografo: 'Fotógrafo(a)',
  maquiador: 'Maquiador(a)',
  musico: 'Músico(a)',
};

type SortBy = 'relevant' | 'topRated';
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

function VerifiedBadge({ className, size = 12 }: { className: string; size?: number }) {
  return (
    <span className={className} title="Perfil verificado" aria-label="Perfil verificado">
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 13l4.5 4.5L19 7" />
      </svg>
    </span>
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

  const [input, setInput] = useState(initialQuery);
  const [brief, setBrief] = useState(initialQuery);
  const [results, setResults] = useState<BookingPreviewProfile[]>([]);
  const [exampleResults, setExampleResults] = useState<BookingPreviewProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(Boolean(initialQuery));
  const [index, setIndex] = useState(initialIndex);
  const [detailOpen, setDetailOpen] = useState(Boolean(initialQuery));
  const [slideAnim, setSlideAnim] = useState<SlideAnim>('');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [consultSummary, setConsultSummary] = useState<string | null>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  // Achado da fundadora: "separe tecnicamente filtros de ordenação" —
  // dois estados distintos, nunca um "filtro" genérico misturando os
  // dois.
  const [sortBy, setSortBy] = useState<SortBy>('relevant');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [styleFilter, setStyleFilter] = useState('');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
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

  // Achado da fundadora: a tela não podia abrir vazia esperando a 1ª
  // busca — carrega o catálogo fictício inteiro (ver
  // DEFAULT_CATALOG_EXAMPLE_QUERY) como exemplo ilustrativo assim que a
  // página monta, só quando ninguém já chegou com uma busca pela URL.
  useEffect(() => {
    if (initialQuery) return;
    let active = true;
    searchBookingPreviewAction(DEFAULT_CATALOG_EXAMPLE_QUERY).then((data) => {
      if (active) setExampleResults(data);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    if (!brief) {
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
    searchBookingPreviewAction(brief).then((data) => {
      if (!active) return;
      setResults(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [brief]);

  // Mantém texto do pedido + posição na seleção NA URL — é o que
  // garante "ao voltar de um perfil, mantenha o texto e a posição",
  // inclusive depois de abrir um link externo em outra aba/guia.
  useEffect(() => {
    const params = new URLSearchParams();
    if (brief) params.set('q', brief);
    if (index > 0) params.set('i', String(index));
    const qs = params.toString();
    router.replace(qs ? `/encontrar?${qs}` : '/encontrar', { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brief, index]);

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

  function runSearch(text: string) {
    const trimmed = text.trim();
    setInput(trimmed);
    setBrief(trimmed);
    setSearched(Boolean(trimmed));
    setIndex(0);
    setConsultSummary(null);
    setGalleryOpen(false);
  }

  // Antes da 1ª busca real, o "palco" mostra o catálogo fictício
  // inteiro (exampleResults) como exemplo ilustrativo; depois que a
  // pessoa busca, vira os resultados de verdade — nunca os dois
  // misturados.
  const displayResults = searched ? results : exampleResults;

  // Cidades e estilos pro filtro vêm do próprio catálogo devolvido
  // (nunca uma lista inventada à parte) — acompanha automaticamente o
  // que existir em booking_preview_profiles.
  const availableCities = useMemo(() => [...new Set(displayResults.map((p) => p.city).filter((c): c is string => Boolean(c)))].sort(), [displayResults]);
  const availableStyles = useMemo(
    () => [...new Set(displayResults.filter((p) => !categoryFilter || p.profession_key === categoryFilter).flatMap((p) => p.style_tags))].sort(),
    [displayResults, categoryFilter],
  );

  const visibleResults = displayResults
    .filter((p) => !verifiedOnly || p.verified)
    .filter((p) => !categoryFilter || p.profession_key === categoryFilter)
    .filter((p) => !cityFilter || p.city === cityFilter)
    .filter((p) => !styleFilter || p.style_tags.includes(styleFilter))
    .slice()
    .sort((a, b) => (sortBy === 'topRated' ? (b.rating ?? 0) - (a.rating ?? 0) : 0))
    .slice(0, MAX_VISIBLE_PROFILES);

  const activeFilterCount = [verifiedOnly, categoryFilter, cityFilter, styleFilter, sortBy !== 'relevant'].filter(Boolean).length;

  function openDetail(i: number) {
    setIndex(i);
    setConsultSummary(null);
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
  const eventDate = brief ? parseEventDate(brief) : null;
  const location = brief ? parseLocation(brief) : null;
  const artistPhoto = artist ? DEMO_ARTIST_PHOTOS[artist.name] : undefined;
  const hasRealPhoto = Boolean(artistPhoto) || (SHOW_DEMO_STOCK_PHOTOS && artist && artist.photo_kind !== 'placeholder');

  function simulateConsult() {
    if (!artist) return;
    const parts = [`Você escolheu ${artist.name}.`];
    if (eventDate) parts.push(`Data: ${formatEventDate(eventDate)} (ilustrativa).`);
    if (location) parts.push(`Local: ${location} (ilustrativo).`);
    parts.push('No lançamento, a Doopla consultará o artista pelo WhatsApp após sua autorização.');
    parts.push('Nenhuma mensagem foi enviada.');
    setConsultSummary(parts.join(' '));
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

  const noResults = !loading && visibleResults.length === 0;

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
          <span aria-hidden="true" />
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
          <svg className={styles.searchPillIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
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
              <circle cx="9" cy="7" r="2" fill="#242425" stroke="currentColor" />
              <line x1="4" y1="17" x2="20" y2="17" />
              <circle cx="16" cy="17" r="2" fill="#242425" stroke="currentColor" />
            </svg>
            {activeFilterCount > 0 && <span className={styles.filterDot} aria-hidden="true" />}
          </button>
        </div>

        {noResults ? (
          <div className={styles.emptyState}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <p className={styles.emptyStateTitle}>Nenhum resultado encontrado</p>
            <p className={styles.emptyStateText}>Tenta ajustar os filtros ou explorar outras categorias.</p>
            <button
              type="button"
              className={styles.emptyStateButton}
              onClick={() => {
                setVerifiedOnly(false);
                setCategoryFilter('');
                setCityFilter('');
                setStyleFilter('');
                setSortBy('relevant');
              }}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className={styles.resultsGrid}>
            {visibleResults.map((profile, i) => {
              const profilePhoto = DEMO_ARTIST_PHOTOS[profile.name];
              const profileHasPhoto = Boolean(profilePhoto) || (SHOW_DEMO_STOCK_PHOTOS && profile.photo_kind !== 'placeholder');
              return (
                <button type="button" key={profile.id} className={styles.gridCard} onClick={() => openDetail(i)}>
                  <div className={styles.gridPhoto}>
                    {profileHasPhoto ? (
                      <Image alt="" src={profilePhoto ?? PHOTO_SRC[profile.photo_kind]} fill sizes="(max-width: 880px) 46vw, 220px" className={styles.photo} />
                    ) : (
                      <BrandPlaceholderTile professionKey={profile.profession_key} />
                    )}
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
                </button>
              );
            })}
          </div>
        )}

        <MascotEyes />
      </div>

      {filterSheetOpen && (
        <div className={styles.sheetOverlay} onClick={(event) => event.target === event.currentTarget && setFilterSheetOpen(false)}>
          <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="Filtrar e ordenar">
            <div className={styles.sheetHandle} aria-hidden="true" />
            <div className={styles.sheetHeader}>
              <h2 className={styles.sheetTitle}>Filtrar e ordenar</h2>
              <button
                type="button"
                className={styles.sheetClearLink}
                onClick={() => {
                  setVerifiedOnly(false);
                  setCategoryFilter('');
                  setCityFilter('');
                  setStyleFilter('');
                  setSortBy('relevant');
                }}
              >
                Limpar
              </button>
            </div>

            <div className={styles.sheetBody}>
              <label className={styles.sheetField}>
                <span className={styles.sheetFieldLabel}>Categoria profissional</span>
                <select
                  className={styles.sheetSelect}
                  value={categoryFilter}
                  onChange={(event) => {
                    setCategoryFilter(event.target.value);
                    setStyleFilter('');
                  }}
                >
                  <option value="">Qualquer categoria</option>
                  {Object.entries(PROFESSION_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.sheetField}>
                <span className={styles.sheetFieldLabel}>Localização</span>
                <select className={styles.sheetSelect} value={cityFilter} onChange={(event) => setCityFilter(event.target.value)}>
                  <option value="">Qualquer cidade</option>
                  {availableCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>

              {/* Achado da fundadora: data do trabalho, disponibilidade e
                  faixa de orçamento também foram pedidos aqui — ainda
                  sem dado real pra filtrar de verdade (agenda/preço não
                  existem neste catálogo fictício). Mostrados desativados
                  em vez de fingir que funcionam (ver resposta, Fase 2). */}
              <div className={styles.sheetField}>
                <span className={styles.sheetFieldLabel}>Data do trabalho</span>
                <div className={styles.sheetSelectDisabled}>Em breve</div>
              </div>
              <div className={styles.sheetField}>
                <span className={styles.sheetFieldLabel}>Faixa de orçamento</span>
                <div className={styles.sheetSelectDisabled}>Em breve</div>
              </div>

              {availableStyles.length > 0 && (
                <div className={styles.sheetField}>
                  <span className={styles.sheetFieldLabel}>Estilos e especialidades</span>
                  <div className={styles.sheetChips}>
                    {availableStyles.map((style) => (
                      <button
                        type="button"
                        key={style}
                        className={`${styles.sheetChip} ${styleFilter === style ? styles.sheetChipActive : ''}`}
                        onClick={() => setStyleFilter((current) => (current === style ? '' : style))}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <label className={styles.sheetToggleRow}>
                <span className={styles.sheetFieldLabel}>Apenas perfis verificados</span>
                <input type="checkbox" className={styles.sheetToggle} checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} />
              </label>

              <label className={styles.sheetField}>
                <span className={styles.sheetFieldLabel}>Ordenar por</span>
                <select className={styles.sheetSelect} value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)}>
                  <option value="relevant">Mais relevantes</option>
                  <option value="topRated">Melhores avaliados</option>
                </select>
              </label>
            </div>

            <div className={styles.sheetFooter}>
              <button type="button" className={styles.sheetApplyButton} onClick={() => setFilterSheetOpen(false)}>
                Ver {visibleResults.length} {visibleResults.length === 1 ? 'resultado' : 'resultados'}
              </button>
            </div>
          </div>
        </div>
      )}

      {detailOpen && artist && (
        <div className={styles.detailOverlay}>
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
              <div className={styles.photoArea}>
                {hasRealPhoto ? (
                  <button type="button" className={styles.photoButton} onClick={() => setGalleryOpen(true)} aria-label="Ver foto em tamanho maior">
                    <Image alt="" src={artistPhoto ?? PHOTO_SRC[artist.photo_kind]} fill sizes="(max-width: 880px) 100vw, 480px" className={styles.photo} priority />
                  </button>
                ) : (
                  <BrandPlaceholderTile professionKey={artist.profession_key} />
                )}

                <button type="button" className={styles.detailClose} onClick={() => setDetailOpen(false)} aria-label="Fechar perfil">
                  ×
                </button>
                <span className={styles.detailPositionChip}>
                  {index + 1} de {visibleResults.length} · {artist.name}
                </span>
                <div className={styles.detailTopRightActions}>
                  <button type="button" className={styles.iconButton} onClick={shareArtist} aria-label="Compartilhar perfil">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 16V4M7 8l5-5 5 5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={`${styles.iconButton} ${favorites.ids.has(artist.id) ? styles.iconButtonActive : ''}`}
                    onClick={() => favorites.toggle(artist.id)}
                    aria-pressed={favorites.ids.has(artist.id)}
                    aria-label={favorites.ids.has(artist.id) ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill={favorites.ids.has(artist.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                      <path d="M12 20.5s-7.5-4.6-9.7-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.7 5.5c-2.2 4.4-9.7 9-9.7 9Z" />
                    </svg>
                  </button>
                </div>
                {shareFeedback && <span className={styles.shareFeedback}>{shareFeedback}</span>}

                {visibleResults.length > 1 && (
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
                    </p>
                  )}
                </div>
                <p className={styles.bodyMeta}>
                  {PROFESSION_LABELS[artist.profession_key] ?? artist.profession_key}
                  {artist.style_tags[0] && ` · ${artist.style_tags[0]}`}
                  {artist.city && ` · ${artist.city}`}
                </p>
                <p className={styles.bodyBio}>{artist.bio}</p>
                {artist.style_tags.length > 0 && (
                  <div className={styles.channelsPreview}>
                    {artist.style_tags.map((tag) => (
                      <span key={tag} className={styles.styleChip}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {/* Nunca um link de verdade pro Instagram/site/e-mail do
                    artista — mesmo em simulação (achado da fundadora,
                    30/11/2026): se a pessoa pudesse sair direto pro
                    Instagram, ela pularia a Doopla, que é quem
                    representa o artista no contato. */}
                <div className={styles.channelsPreview}>
                  <span className={styles.channelChip}>📷 Instagram</span>
                  <span className={styles.channelChip}>🔗 portfólio</span>
                  <span className={styles.channelChip}>✉️ e-mail</span>
                </div>
                {consultSummary && <p role="status">{consultSummary}</p>}
                <p className={styles.channelsNote}>Simulado. No lançamento, o contato sempre passa pela Doopla.</p>
              </div>
            </article>
          </div>
          {/* Achado da fundadora: "mantenha o botão principal
              'Solicitar orçamento' facilmente acessível, preferencialmente
              fixo na parte inferior" — fixo fora da área rolável. */}
          <div className={styles.detailCta}>
            <button type="button" className={styles.detailCtaButton} onClick={simulateConsult} disabled={Boolean(consultSummary)}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
              Solicitar orçamento
            </button>
          </div>
        </div>
      )}

      {galleryOpen && artist && hasRealPhoto && (
        <PhotoGallery photos={[{ src: artistPhoto ?? PHOTO_SRC[artist.photo_kind], alt: `${artist.name}, perfil ilustrativo` }]} onClose={() => setGalleryOpen(false)} />
      )}
    </main>
  );
}
