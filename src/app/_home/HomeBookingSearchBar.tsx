'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';

import { BOOKING_PREVIEW_EXAMPLES } from '../encontrar/examples';

// Beta "Busca, perfis e booking" — barra de busca pra quem procura um
// profissional, injetada no hero (mesma ilha React-do-lado-do-HTML-cru
// já usada em LoginModal/AgencyQualificationModal), só que inline no
// slot #home-booking-search-slot em vez de portal pra document.body
// (não é um overlay — fica dentro do fluxo normal do hero). Nunca mexe
// no CTA de artista acima ("Começar agora") nem na abertura da marca.

const ROTATE_MS = 3400;

export function HomeBookingSearchBar() {
  const router = useRouter();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [value, setValue] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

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
    router.push(`/encontrar?q=${encodeURIComponent(text)}`);
  }

  if (!slot) return null;

  return createPortal(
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
        />
        <button type="submit">Buscar</button>
      </div>
      <p className="home-booking-search-note">Booking · Em breve — explore perfis de exemplo</p>
    </form>,
    slot
  );
}
