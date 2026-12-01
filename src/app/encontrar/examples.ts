// Frases de exemplo do beta — compartilhadas pela barra da Home
// (HomeBookingSearchBar) e pelo placeholder rotativo aqui em
// /encontrar. Os dois vivem em src/, mesmo pacote — nada a ver com a
// regra de nunca criar ponte entre src/ e mobile/ (ver parse-request.ts).
// Achado da fundadora (01/12/2026, spec de evolução do /encontrar):
// "é importante que a pessoa entenda imediatamente que a Doopla atende
// diferentes categorias de profissionais criativos, não apenas DJs" —
// lista deliberadamente diversa (DJ, maquiadora, fotógrafo, stylist,
// banda, videomaker), não só a categoria mais comum no catálogo
// fictício de demonstração.
export const BOOKING_PREVIEW_EXAMPLES = [
  'Preciso de um DJ para este sábado.',
  'Procuro uma maquiadora para hoje.',
  'Quero contratar um fotógrafo de casamento.',
  'Preciso de um stylist para uma campanha de moda.',
  'Procuro uma banda de jazz para um jantar.',
  'Quero contratar um DJ de house music em São Paulo.',
  'Preciso de um videomaker para um evento.',
  'Procuro um fotógrafo para uma campanha publicitária.',
];

// Achado da fundadora (30/11/2026): a tela abria vazia até a pessoa
// digitar e buscar — parecia quebrada. Esta busca cobre os match_terms
// de profissão de todo o catálogo fictício (migration 0133), então
// search_booking_preview devolve as 5 fichas demonstrativas inteiras
// sem precisar de uma 2ª função no banco — só usada antes da 1ª busca
// real da pessoa (ver page.tsx).
export const DEFAULT_CATALOG_EXAMPLE_QUERY = 'dj fotografo maquiador musico banda';
