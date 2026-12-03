'use client';

import { useEffect, useRef } from 'react';
import styles from './preview.module.css';

// Mascote da Doopla, só os olhos (achado da fundadora, 30/11/2026: o
// corpo da bola vermelha sumiria no fundo vermelho da página — fica só
// o par de olhos, mesmo visual de .mascot-eye/.mascot-pupil/
// .legacy-eyes-eye já usados na Home). Pupilas seguem o cursor — mesma
// funcionalidade já aprovada em home.js (initMascotEyes), só que
// implementada aqui como efeito React local (esta página não carrega
// home.js, que é escopado a #home-marketing). Respeita
// prefers-reduced-motion (sem tracking nesse caso, mesma regra de lá).
export function MascotEyes() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const eyes = Array.from(root.querySelectorAll<HTMLElement>('[data-eye]'));
    const pupils = Array.from(root.querySelectorAll<HTMLElement>('[data-pupil]'));

    function onMove(event: MouseEvent) {
      eyes.forEach((eye, i) => {
        const rect = eye.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const angle = Math.atan2(dy, dx);
        const maxOffset = rect.width * 0.18;
        const distance = Math.min(Math.hypot(dx, dy) / 8, maxOffset);
        pupils[i].style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;
      });
    }

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div ref={rootRef} className={styles.mascotEyes} aria-hidden="true">
      <span className={styles.mascotEye} data-eye>
        <span className={styles.mascotPupil} data-pupil />
      </span>
      <span className={styles.mascotEye} data-eye>
        <span className={styles.mascotPupil} data-pupil />
      </span>
    </div>
  );
}
