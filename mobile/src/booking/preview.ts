import { supabase } from '@/lib/supabase';

// Beta "Busca, perfis e booking" — catálogo fictício/demonstrativo
// (migration 0133, booking_preview_profiles) é a MESMA fonte de dados
// do Web (/encontrar) — nenhum catálogo local duplicado aqui, nunca um
// pacote compartilhado entre src/ e mobile/ pra chegar nela (instrução
// direta da fundadora, ver PROGRESS.md #118): os dois lados chamam a
// mesma function Postgres (search_booking_preview) via supabase-js.

export type BookingPreviewProfile = {
  id: string;
  name: string;
  profession_key: string;
  match_terms: string[];
  genre_label: string;
  bio: string;
  photo_kind: 'club' | 'live' | 'placeholder';
  display_order: number;
  created_at: string;
};

// As 3 frases de exemplo do beta — pequenas o bastante pra duplicar do
// lado do Web (src/app/encontrar/examples.ts) em vez de criar uma
// ponte entre os dois pacotes só por isto.
export const BOOKING_PREVIEW_EXAMPLES = [
  'Quero contratar um DJ de música eletrônica para o dia 18/12.',
  'Preciso de um maquiador pra hoje.',
  'Procuro um fotógrafo de casamento para este sábado.',
];

export const previewNote = 'Prévia com perfis fictícios e fotos ilustrativas. Datas e disponibilidade serão consultadas no lançamento.';

export async function findPreviewArtists(brief: string): Promise<BookingPreviewProfile[]> {
  if (!brief.trim()) return [];
  const { data, error } = await supabase.rpc('search_booking_preview', { p_query: brief });
  if (error) return [];
  return (data ?? []) as BookingPreviewProfile[];
}
