'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';

import { BOOKING_PREVIEW_EXAMPLES } from '../encontrar/examples';

// Beta "Busca, perfis e booking" — barra de busca pra quem procura um
// profissional, injetada na abertura (mesma ilha React-do-lado-do-
// HTML-cru já usada em LoginModal/AgencyQualificationModal), inline no
// slot #home-booking-search-slot (não é um overlay — fica dentro do
// fluxo normal da abertura). Nunca mexe no CTA de artista nem no
// restante da abertura da marca.
//
// Achado da fundadora (30/11/2026): na Home, buscar NUNCA navega pra
// /encontrar direto — mostra um modal "Em breve" (clicável pra quem
// quiser mesmo assim ver a prévia de exemplo). /encontrar continua
// existindo e acessível por esse link dentro do modal.

const ROTATE_MS = 3400;

export function HomeBookingSearchBar() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [value, setValue] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [comingSoonQuery, setComingSoonQuery] = useState<string | null>(null);

  useEffect(() => {
    // setTimeout(.., 0) — mesmo padrão já usado em notifications-context.tsx/
    // booking-drawer-shell.tsx pra nunca chamar setState síncrono direto
    // no corpo do efeito (react-hooks/set-state-in-effect).
    const timer = setTimeout(() => setSlot(document.getElementById('home-booking-search-slot')), 0);
    return () => clearTimeout(timer);
  }, []);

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

  // Rotação só roda com o campo vazio e sem foco — tocar no campo
  // pausa imediatamente (dependência de `focused`), e um exemplo nunca
  // é enviado sozinho (ver submit abaixo, que ignora campo vazio).
  useEffect(() => {
    if (focused || value || reducedMotion) return;
    const id = window.setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % BOOKING_PREVIEW_EXAMPLES.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [focused, value, reducedMotion]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    setComingSoonQuery(text);
  }

  if (!slot) return null;

  return (
    <>
      {createPortal(
        <form onSubmit={submit} className="home-booking-search" role="search">
          <label htmlFor="home-booking-search-input" className="home-booking-search-label">
            Quem você procura?
          </label>
          <div className="home-booking-search-row">
            <input
              id="home-booking-search-input"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={BOOKING_PREVIEW_EXAMPLES[placeholderIndex]}
              aria-label="Descreva quem você procura, para quando e onde"
              autoComplete="off"
            />
            <button type="submit">Buscar</button>
          </div>
        </form>,
        slot
      )}
      {comingSoonQuery !== null &&
        createPortal(
          <div id="site-chrome" className="pro-shell contents">
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6" role="presentation">
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setComingSoonQuery(null)} aria-hidden="true" />
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Busca de profissionais — em breve"
                className="relative w-full max-w-[400px] rounded-[20px] border border-[rgba(226,41,28,.3)] bg-[var(--pro-panel-solid)] p-7 text-center shadow-[0_0_70px_rgba(226,41,28,.25)]"
              >
                <button
                  type="button"
                  onClick={() => setComingSoonQuery(null)}
                  aria-label="Fechar"
                  className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-[var(--pro-tx-30)] hover:text-[var(--pro-off)]"
                >
                  ✕
                </button>
                <p className="font-doopla-mono text-[11px] font-semibold uppercase tracking-[.16em] text-[var(--pro-red)]">Em breve</p>
                <p className="mt-3 text-[15px] text-[var(--pro-off)]">
                  Estamos preparando a busca de profissionais pela Doopla. Em breve você vai poder contratar direto por
                  aqui.
                </p>
                <Link
                  href={`/encontrar?q=${encodeURIComponent(comingSoonQuery)}`}
                  className="mt-5 inline-block text-[13px] font-semibold text-[var(--pro-red)] underline underline-offset-2"
                >
                  Ver como vai funcionar →
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
