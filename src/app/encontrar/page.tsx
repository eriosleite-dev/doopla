'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { example, findPreviewArtists, previewNote } from '../../../mobile/src/booking/preview';
import stage from '../../../mobile/assets/booking/club.jpg';
import live from '../../../mobile/assets/booking/live.jpg';
import styles from './preview.module.css';

export default function BookingPreview() {
  const [input, setInput] = useState('');
  const [brief, setBrief] = useState('');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const results = findPreviewArtists(brief);
  const artist = results[index];
  function search(text: string) {
    setInput(text);
    setBrief(text.trim());
    setIndex(0);
    setSelected(false);
  }
  function move(step: number) {
    setIndex(current => Math.max(0, Math.min(results.length - 1, current + step)));
    setSelected(false);
  }
  return <main className={styles.screen}>
    <div className={styles.wrap}>
      <Link href="/" className={styles.brand} aria-label="Voltar ao site da Doopla">doopla</Link>
      <p className={styles.label}>Booking · Em breve</p>
      <h1>Quem você quer<br />no seu evento?</h1>
      <form onSubmit={event => { event.preventDefault(); search(input); }}>
        <label htmlFor="brief">Conte quem você procura, onde e quando.</label>
        <textarea id="brief" rows={2} maxLength={600} value={input} placeholder={example} onChange={event => setInput(event.target.value)} />
        <div className={styles.actions}>
          <button type="submit" disabled={!input.trim()}>Buscar na prévia</button>
          <button type="button" onClick={() => search(example)}>Usar exemplo</button>
        </div>
      </form>
      <p className={styles.note}>{previewNote}</p>
      <section aria-live="polite">
        {brief && !artist && <p>Nenhum perfil de exemplo para esse pedido. Experimente DJ, house, techno ou MPB.</p>}
        {artist && <article className={styles.card}
          onTouchStart={event => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY }; }}
          onTouchEnd={event => {
            if (!touch.current) return;
            const point = event.changedTouches[0];
            const dx = point.clientX - touch.current.x;
            if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(point.clientY - touch.current.y)) move(dx < 0 ? 1 : -1);
            touch.current = null;
          }}>
          <Image alt="" src={artist.id === 'canto' ? live : stage} sizes="(max-width: 700px) 100vw, 640px" className={styles.photo} />
          <div className={styles.body}>
            <p className={styles.label}>{index + 1} de {results.length} · Perfil ilustrativo</p>
            <h2>{artist.name}</h2><strong>{artist.genre}</strong><p>{artist.bio}</p>
            <details><summary>Instagram e canais</summary><p>No lançamento, os links serão os que o artista adicionar ao perfil.</p></details>
            <div className={styles.actions}>
              <button onClick={() => move(-1)} disabled={index === 0}>Anterior</button>
              <button onClick={() => move(1)} disabled={index + 1 === results.length}>Próximo</button>
              <button onClick={() => setSelected(true)} disabled={selected}>Simular consulta</button>
            </div>
            {selected && <p role="status">Você escolheu {artist.name}. No lançamento, a Doopla consultará o artista pelo WhatsApp após sua autorização. Nenhuma mensagem foi enviada.</p>}
          </div>
        </article>}
      </section>
    </div>
  </main>;
}
