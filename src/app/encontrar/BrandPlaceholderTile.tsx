import styles from './preview.module.css';

// Tile de capa pros perfis fictícios sem foto autorizada ainda (ver
// migration 0133, comentário do catálogo demonstrativo) — nunca uma
// foto fabricada de uma pessoa que não existe (mesmo "só pra
// simular"), só um ícone relacionado à profissão sobre um gradiente
// de marca. Achado da fundadora (30/11/2026): o tile anterior (duas
// bolinhas genéricas) parecia inacabado — ícone por profissão é mais
// "card de verdade" sem inventar retrato de ninguém.
const ICONS: Record<string, React.ReactNode> = {
  dj: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
      <rect x="1" y="14" width="6" height="7" rx="2" />
      <rect x="17" y="14" width="6" height="7" rx="2" />
    </svg>
  ),
  fotografo: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  ),
  maquiador: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3h6l-1 6H10z" />
      <path d="M8 9h8l-1.3 10.5a1.5 1.5 0 0 1-1.49 1.5H10.8a1.5 1.5 0 0 1-1.49-1.5Z" />
    </svg>
  ),
  musico: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  ),
};

export function BrandPlaceholderTile({ professionKey }: { professionKey: string }) {
  return (
    <div className={styles.placeholderTile} aria-hidden="true">
      {ICONS[professionKey] ?? (
        <>
          <span className={styles.placeholderEye} />
          <span className={styles.placeholderEye} />
        </>
      )}
    </div>
  );
}
