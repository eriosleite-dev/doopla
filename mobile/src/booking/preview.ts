import { supabase } from '@/lib/supabase';

// Beta "Busca, perfis e booking" — catálogo fictício/demonstrativo
// (migration 0133, booking_preview_profiles) é a MESMA fonte de dados
// do Web (/encontrar) — nenhum catálogo local duplicado aqui, nunca um
// pacote compartilhado entre src/ e mobile/ pra chegar nela (instrução
// direta da fundadora, ver PROGRESS.md #118): os dois lados chamam a
// mesma function Postgres (search_booking_preview) via supabase-js.

// Campos adicionados 03/12/2026 (migrations 0134/0135) — search_booking_preview
// é `returns setof public.booking_preview_profiles`, então a RPC já
// devolve todas as colunas da tabela, incluindo estas, desde que as
// migrations rodaram; só este tipo (TypeScript, não o banco) estava
// desatualizado. Mesmos campos/nomes do tipo BookingPreviewProfile do
// Web (src/lib/supabase/types.ts) — nenhum dado novo inventado aqui.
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
  verified: boolean;
  rating: number | null;
  review_count: number | null;
  city: string | null;
  style_tags: string[];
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
