'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from './preview.module.css';

export type GalleryPhoto = { src: string; alt: string };

// Lightbox genérico (1..5 fotos) — usado pela prévia demonstrativa
// (cada perfil fictício tem 1 foto só) e reaproveitável por "Ver meu
// card" no painel (artista real, até 5 fotos). Fechar sempre volta pro
// mesmo perfil/busca — isto é um overlay local, nunca uma navegação.
export function PhotoGallery({ photos, onClose }: { photos: GalleryPhoto[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);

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
      <div className={styles.galleryStage}>
        {index > 0 && (
          <button type="button" className={styles.galleryNav} onClick={() => setIndex((i) => i - 1)} aria-label="Foto anterior">
            ‹
          </button>
        )}
        <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className={styles.galleryPhoto} />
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
        <p className={styles.galleryCount}>
          {index + 1} de {photos.length}
        </p>
      )}
    </div>
  );
}
