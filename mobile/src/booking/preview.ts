// Fictional profiles for the pre-launch experience; never used to send inquiries.
export const artists = [
  { id: 'sala', name: 'Sala 04', genre: 'House · Disco', bio: 'Um duo de DJs que mistura disco brasileiro e house em sets cheios de groove.', category: ['dj', 'djs', 'duo', 'eletronica', 'eletronico'], styles: ['house', 'disco', 'groove'] },
  { id: 'pulso', name: 'Pulso Baixo', genre: 'Techno · Electro', bio: 'Sets de madrugada com baixos marcados, baterias de máquina e uma seleção de electro.', category: ['dj', 'djs', 'eletronica', 'eletronico'], styles: ['techno', 'electro'] },
  { id: 'canto', name: 'Canto Leste', genre: 'MPB · Soul', bio: 'Voz, guitarra e percussão em um show intimista que aproxima MPB e soul.', category: ['banda', 'bandas', 'cantora', 'voz', 'show'], styles: ['mpb', 'soul'] },
] as const;

export const example = 'Quero contratar um DJ de música eletrônica em São Paulo no dia 18/12.';
export const previewNote = 'Prévia com perfis fictícios e fotos ilustrativas. Datas e disponibilidade serão consultadas no lançamento.';

export function findPreviewArtists(brief: string) {
  const words = new Set(brief.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/));
  const has = (terms: readonly string[]) => terms.some(term => words.has(term));
  const hasCategory = artists.some(artist => has(artist.category));
  const hasStyle = artists.some(artist => has(artist.styles));
  if (!hasCategory && !hasStyle) return [];
  return artists.filter(artist => (!hasCategory || has(artist.category)) && (!hasStyle || has(artist.styles)));
}
