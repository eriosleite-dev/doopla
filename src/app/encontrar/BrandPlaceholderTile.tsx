import styles from './preview.module.css';

// Tile de capa pros perfis fictícios sem foto autorizada ainda (ver
// migration 0133, comentário do catálogo demonstrativo) — nunca uma
// foto fabricada de uma pessoa que não existe, só a marca Doopla sobre
// um gradiente. Puramente visual, sem props.
export function BrandPlaceholderTile() {
  return (
    <div className={styles.placeholderTile} aria-hidden="true">
      <span className={styles.placeholderEye} />
      <span className={styles.placeholderEye} />
    </div>
  );
}
