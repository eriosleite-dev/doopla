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
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [consultSummary, setConsultSummary] = useState<string | null>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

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

  function move(step: number) {
    setIndex((i) => Math.max(0, Math.min(displayResults.length - 1, i + step)));
    setConsultSummary(null);
    setGalleryOpen(false);
  }

  useEffect(() => {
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
  }, [displayResults.length, galleryOpen]);

  const artist = displayResults[index];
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

  return (
    <main className={styles.screen}>
      <div className={styles.layout}>
        <div className={styles.sidebar}>
          <Link href="/" aria-label="Voltar ao site da Doopla">
            <EyeLogo className={styles.brand} />
          </Link>
          <p className={styles.label}>Booking · Em breve</p>

          {!searched ? (
            <>
              <h1>Encontre seu artista</h1>
              <p className={styles.intro}>
                Descreva o que você precisa: tipo de artista, estilo, data, cidade. Quanto mais detalhes, melhor a Doopla encontra o
                profissional certo pra você. Gostou do perfil? A Doopla entra em contato com o artista.
              </p>
            </>
          ) : (
            <p className={styles.foundIntro}>
              {loading
                ? 'Buscando...'
                : results.length > 0
                  ? `A Doopla encontrou alguém pra você${eventDate ? ` para ${formatEventDate(eventDate)}` : ''}${location ? `, em ${location}` : ''}, dentro do que você buscou. Quanto mais detalhes você der, melhor a Doopla refina a busca.`
                  : `Não encontramos ninguém pra esse pedido${eventDate ? ` em ${formatEventDate(eventDate)}` : ''} ainda. Tenta DJ, fotógrafo, maquiador ou banda.`}
            </p>
          )}

          <form
            className={searched ? styles.refineForm : undefined}
            onSubmit={(event) => {
              event.preventDefault();
              runSearch(input);
            }}
          >
            {searched && (
              <label htmlFor="brief" className={styles.refineLabel}>
                Quer dar mais detalhes pra Doopla? Escreva aqui:
              </label>
            )}
            <textarea
              id="brief"
              aria-label="Descreva quem você procura, para quando e onde"
              rows={2}
              maxLength={600}
              value={input}
              placeholder={BOOKING_PREVIEW_EXAMPLES[placeholderIndex]}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(event) => setInput(event.target.value)}
            />
            <div className={styles.actions}>
              <button type="submit" disabled={!input.trim()}>
                {searched ? 'Atualizar busca' : 'Buscar'}
              </button>
            </div>
          </form>

          <MascotEyes />
        </div>

        <section className={styles.stage} aria-live="polite">
          {artist && (
            <article
              className={styles.card}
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
                    <Image alt="" src={PHOTO_SRC[artist.photo_kind]} fill sizes="(max-width: 880px) 100vw, 70vw" className={styles.photo} priority />
                  </button>
                ) : (
                  <BrandPlaceholderTile professionKey={artist.profession_key} />
                )}
                {displayResults.length > 1 && (
                  <>
                    <button type="button" className={styles.carouselArrow} onClick={() => move(-1)} disabled={index === 0} aria-label="Perfil anterior">
                      ‹
                    </button>
                    <button
                      type="button"
                      className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
                      onClick={() => move(1)}
                      disabled={index + 1 === displayResults.length}
                      aria-label="Próximo perfil"
                    >
                      ›
                    </button>
                  </>
                )}
                {artist.verified && (
                  <span className={styles.verifiedBadge} title="Perfil verificado" aria-label="Perfil verificado">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4.5 4.5L19 7" />
                    </svg>
                  </span>
                )}
              </div>
              <div className={styles.body}>
                <div className={styles.metaRow}>
                  <p className={styles.label}>
                    {index + 1} de {displayResults.length} · {searched ? 'Perfil ilustrativo' : 'Exemplo ilustrativo'}
                  </p>
                  {artist.rating != null && (
                    <p className={styles.rating}>
                      ★ {artist.rating.toFixed(1)}
                      {artist.review_count != null && ` · ${artist.review_count}`}
                    </p>
                  )}
                </div>
                <h2>{artist.name}</h2>
                <strong>{artist.genre_label}</strong>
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
          )}
        </section>
      </div>

      {galleryOpen && artist && hasRealPhoto && (
        <PhotoGallery photos={[{ src: PHOTO_SRC[artist.photo_kind], alt: `${artist.name}, perfil ilustrativo` }]} onClose={() => setGalleryOpen(false)} />
      )}
    </main>
  );
}
