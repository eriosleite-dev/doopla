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
import { MascotEyes } from './MascotEyes';
import { formatEventDate, parseEventDate, parseLocation } from './parse-request';
import { PhotoGallery } from './PhotoGallery';
import styles from './preview.module.css';

const PHOTO_SRC: Record<string, string> = {
  club: '/encontrar/club.jpg',
  live: '/encontrar/live.jpg',
};

type SlideAnim = '' | 'outLeft' | 'outRight' | 'inLeft' | 'inRight';
type ResultFilter = 'all' | 'verified' | 'topRated' | 'withPhoto';

const RESULT_FILTERS: { key: ResultFilter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'verified', label: 'Verificados' },
  { key: 'topRated', label: 'Mais bem avaliados' },
  { key: 'withPhoto', label: 'Com foto' },
];

function VerifiedBadge({ className }: { className: string }) {
  return (
    <span className={className} title="Perfil verificado" aria-label="Perfil verificado">
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 13l4.5 4.5L19 7" />
      </svg>
    </span>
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
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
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

  // Achado da fundadora ("filtros não é pra aparecer todos, é um
  // ícone — faça como os apps grandes fazem"): vira um menu que abre
  // sob demanda, fecha com Esc ou clique fora, igual qualquer
  // dropdown de filtro.
  useEffect(() => {
    if (!filterMenuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setFilterMenuOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filterMenuOpen]);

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

  // Achado da fundadora: filtros em cima da grade ("apenas
  // verificados", "mais bem avaliados" etc.) — nunca mudam o que a
  // busca encontrou, só como esses resultados aparecem ordenados/
  // filtrados. "Mais bem avaliados" ordena (não esconde ninguém sem
  // nota); os outros dois filtram de verdade.
  const visibleResults =
    resultFilter === 'all'
      ? displayResults
      : resultFilter === 'topRated'
        ? [...displayResults].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        : displayResults.filter((p) => (resultFilter === 'verified' ? p.verified : p.photo_kind !== 'placeholder'));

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
  const hasRealPhoto = artist && artist.photo_kind !== 'placeholder';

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

  const statusText = loading
    ? 'Buscando...'
    : searched
      ? results.length > 0
        ? `A Doopla encontrou ${results.length > 1 ? `${results.length} perfis` : 'alguém'} pra você${eventDate ? ` para ${formatEventDate(eventDate)}` : ''}${location ? `, em ${location}` : ''}, dentro do que você buscou. Quanto mais detalhes você der, melhor a Doopla refina a busca.`
        : `Não encontramos ninguém pra esse pedido${eventDate ? ` em ${formatEventDate(eventDate)}` : ''} ainda. Tenta DJ, fotógrafo, maquiador ou banda.`
      : 'A Doopla representa você: atende, prospecta, negocia e acompanha cada booking.';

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
        <p className={styles.statusCaption}>{statusText}</p>

        <form
          className={styles.searchPill}
          onSubmit={(event) => {
            event.preventDefault();
            runSearch(input);
          }}
        >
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
          <button type="submit" aria-label="Buscar" disabled={!input.trim()}>
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </form>

        {/* Achado da fundadora ("filtros não é pra aparecer todos, é um
            ícone — faça como os apps grandes fazem"): ícone só, abre as
            opções sob demanda, nunca ocupa espaço sozinho na tela. */}
        <div className={styles.filterBar}>
          <button
            type="button"
            className={`${styles.filterToggle} ${resultFilter !== 'all' ? styles.filterToggleActive : ''}`}
            aria-label="Filtrar resultados"
            aria-expanded={filterMenuOpen}
            onClick={() => setFilterMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none" />
              <line x1="4" y1="17" x2="20" y2="17" />
              <circle cx="16" cy="17" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </button>
          {filterMenuOpen && (
            <div className={styles.filterMenu} role="menu">
              {RESULT_FILTERS.map((f) => (
                <button
                  type="button"
                  key={f.key}
                  role="menuitemradio"
                  aria-checked={resultFilter === f.key}
                  className={`${styles.filterMenuItem} ${resultFilter === f.key ? styles.filterMenuItemActive : ''}`}
                  onClick={() => {
                    setResultFilter(f.key);
                    setIndex(0);
                    setFilterMenuOpen(false);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.resultsGrid}>
          {visibleResults.map((profile, i) => (
            <button type="button" key={profile.id} className={styles.gridCard} onClick={() => openDetail(i)}>
              <div className={styles.gridPhoto}>
                {profile.photo_kind !== 'placeholder' ? (
                  <Image alt="" src={PHOTO_SRC[profile.photo_kind]} fill sizes="(max-width: 880px) 46vw, 220px" className={styles.photo} />
                ) : (
                  <BrandPlaceholderTile professionKey={profile.profession_key} />
                )}
                {profile.verified && <VerifiedBadge className={styles.gridVerified} />}
              </div>
              <p className={styles.gridName}>{profile.name}</p>
              <p className={styles.gridMeta}>
                {profile.genre_label}
                {profile.rating != null && <span className={styles.gridRating}> · ★ {profile.rating.toFixed(1)}</span>}
              </p>
            </button>
          ))}
        </div>

        <MascotEyes />
      </div>

      {detailOpen && artist && (
        <div className={styles.detailOverlay} onClick={(event) => event.target === event.currentTarget && setDetailOpen(false)}>
          <button type="button" className={styles.detailClose} onClick={() => setDetailOpen(false)} aria-label="Fechar perfil">
            ×
          </button>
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
                  <Image alt="" src={PHOTO_SRC[artist.photo_kind]} fill sizes="(max-width: 880px) 100vw, 480px" className={styles.photo} priority />
                </button>
              ) : (
                <BrandPlaceholderTile professionKey={artist.profession_key} />
              )}
              {visibleResults.length > 1 && (
                <>
                  <button type="button" className={styles.carouselArrow} onClick={() => move(-1)} disabled={index === 0} aria-label="Perfil anterior">
                    ‹
                  </button>
                  <button
                    type="button"
                    className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
                    onClick={() => move(1)}
                    disabled={index + 1 === visibleResults.length}
                    aria-label="Próximo perfil"
                  >
                    ›
                  </button>
                </>
              )}
              {artist.verified && <VerifiedBadge className={styles.verifiedBadge} />}
              <button type="button" className={styles.shareButton} onClick={shareArtist} aria-label="Compartilhar perfil">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 16V4M7 8l5-5 5 5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
                </svg>
              </button>
              {shareFeedback && <span className={styles.shareFeedback}>{shareFeedback}</span>}
              {/* Achado da fundadora: "deixe mais parecido com o do
                  Bumble" — nome/profissão/nota direto em cima da foto
                  (degradê), não mais numa seção separada abaixo. */}
              <div className={styles.photoOverlay}>
                <p className={styles.overlayLabel}>
                  {index + 1} de {visibleResults.length} · {searched ? 'Perfil ilustrativo' : 'Exemplo ilustrativo'}
                </p>
                <h2 className={styles.overlayName}>{artist.name}</h2>
                <p className={styles.overlayGenre}>
                  {artist.genre_label}
                  {artist.rating != null && (
                    <span className={styles.overlayRating}>
                      {' '}
                      · ★ {artist.rating.toFixed(1)}
                      {artist.review_count != null && ` · ${artist.review_count}`}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className={styles.body}>
              <p>{artist.bio}</p>
              {/* Nunca um link de verdade pro Instagram/site/e-mail do
                  artista — mesmo em simulação (achado da fundadora,
                  30/11/2026): se a pessoa pudesse sair direto pro
                  Instagram, ela pularia a Doopla, que é quem
                  representa o artista no contato. Só emblemas
                  informativos; o único botão de ação continua
                  "Entre em contato". */}
              <div className={styles.channelsPreview}>
                <span className={styles.channelChip}>📷 Instagram</span>
                <span className={styles.channelChip}>🔗 portfólio</span>
                <span className={styles.channelChip}>✉️ e-mail</span>
              </div>
              <div className={styles.actions}>
                <button onClick={simulateConsult} disabled={Boolean(consultSummary)}>
                  Entre em contato
                </button>
              </div>
              {consultSummary && <p role="status">{consultSummary}</p>}
              <p className={styles.channelsNote}>Simulado. No lançamento, o contato sempre passa pela Doopla.</p>
            </div>
          </article>
        </div>
      )}

      {galleryOpen && artist && hasRealPhoto && (
        <PhotoGallery photos={[{ src: PHOTO_SRC[artist.photo_kind], alt: `${artist.name}, perfil ilustrativo` }]} onClose={() => setGalleryOpen(false)} />
      )}
    </main>
  );
}
