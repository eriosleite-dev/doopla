'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styles from './preview.module.css';

export type GalleryPhoto = { src: string; alt: string };

// Lightbox genérico (1..5 fotos) — usado pela prévia demonstrativa
// (cada perfil fictício tem no máximo 1 foto hoje) e reaproveitável
// por "Ver meu card" no painel (artista real, até 5 fotos — migration
// 0133). Fechar sempre volta pro mesmo perfil/busca — isto é um
// overlay local, nunca uma navegação. Clique na própria foto alterna
// um zoom simples (achado da fundadora: "permitir zoom") — sem pinch
// nativo pra simular em desktop; no mobile o pinch do navegador já
// funciona sozinho (nenhum CSS aqui desativa user-scalable).
export function PhotoGallery({ photos, onClose }: { photos: GalleryPhoto[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setIndex((i) => Math.min(photos.length - 1, i + 1));
      if (event.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, photos.length]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div className={styles.galleryOverlay} role="dialog" aria-modal="true" aria-label="Galeria de fotos">
      <button type="button" className={styles.galleryClose} onClick={onClose} aria-label="Fechar galeria">
        ×
      </button>
      <div
        className={styles.galleryStage}
        // Achado da fundadora: "dentro da galeria, o swipe troca
        // fotografias, não artistas" — handler próprio, isolado do
        // onTouchStart/onTouchEnd do .card no perfil (DOM separado,
        // nunca borbulha até lá), então nunca aciona a troca de
        // artista por engano.
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchRef.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          if (!touchRef.current) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - touchRef.current.x;
          const dy = touch.clientY - touchRef.current.y;
          touchRef.current = null;
          if (Math.abs(dx) < 45 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
          if (dx < 0) setIndex((i) => Math.min(photos.length - 1, i + 1));
          else setIndex((i) => Math.max(0, i - 1));
        }}
      >
        {index > 0 && (
          <button type="button" className={styles.galleryNav} onClick={() => setIndex((i) => i - 1)} aria-label="Foto anterior">
            ‹
          </button>
        )}
        <button
          type="button"
          className={styles.galleryZoomButton}
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Diminuir zoom' : 'Aumentar zoom'}
        >
          <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className={`${styles.galleryPhoto} ${zoomed ? styles.galleryPhotoZoomed : ''}`} />
        </button>
        {index + 1 < photos.length && (
          <button
            type="button"
            className={`${styles.galleryNav} ${styles.galleryNavRight}`}
            onClick={() => setIndex((i) => i + 1)}
            aria-label="Próxima foto"
          >
            ›
          </button>
        )}
      </div>
      {photos.length > 1 && (
        <div className={styles.galleryThumbs}>
          {photos.map((p, i) => (
            <button
              key={p.src + i}
              type="button"
              className={`${styles.galleryThumb} ${i === index ? styles.galleryThumbActive : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === index}
            >
              <Image src={p.src} alt="" fill sizes="44px" className={styles.photo} />
            </button>
          ))}
        </div>
      )}
      {photos.length > 1 && (
        <p className={styles.galleryCount}>
          {index + 1} de {photos.length}
        </p>
      )}
    </div>
  );
}
