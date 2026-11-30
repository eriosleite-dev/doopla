// As 3 frases de exemplo do beta — compartilhadas pela barra da Home
// (HomeBookingSearchBar) e pelo "Usar exemplo" aqui em /encontrar. Os
// dois vivem em src/, mesmo pacote — nada a ver com a regra de nunca
// criar ponte entre src/ e mobile/ (ver parse-request.ts).
export const BOOKING_PREVIEW_EXAMPLES = [
  'Quero contratar um DJ de música eletrônica para o dia 18/12.',
  'Preciso de um maquiador pra hoje.',
  'Procuro um fotógrafo de casamento para este sábado.',
];

// Achado da fundadora (30/11/2026): a tela abria vazia até a pessoa
// digitar e buscar — parecia quebrada. Esta busca cobre os match_terms
// de profissão de todo o catálogo fictício (migration 0133), então
// search_booking_preview devolve as 5 fichas demonstrativas inteiras
// sem precisar de uma 2ª função no banco — só usada antes da 1ª busca
// real da pessoa (ver page.tsx).
export const DEFAULT_CATALOG_EXAMPLE_QUERY = 'dj fotografo maquiador musico banda';
