'use server';

import { createClient } from '@/lib/supabase/server';
import type { BookingPreviewProfile } from '@/lib/supabase/types';

// Beta "Busca, perfis e booking" — Server Action, mesmo padrão do
// resto do Web (nenhuma chamada direta do browser ao Supabase; ver
// src/lib/supabase/client.ts, hoje sem nenhum caller). A busca lê só
// booking_preview_profiles (catálogo fictício), nunca artist_profiles
// — a prévia pública deste beta nunca expõe artistas reais.
export async function searchBookingPreviewAction(query: string): Promise<BookingPreviewProfile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('search_booking_preview', { p_query: query });
  if (error) return [];
  // Normaliza city/style_tags mesmo que a migration 0135 ainda não
  // tenha rodado em produção (bp.* reflete o schema real da tabela) —
  // sem isso, código que chama .map()/.includes() em style_tags
  // quebraria em vez de só mostrar o card sem essas informações.
  return (data ?? []).map((row) => ({ ...row, city: row.city ?? null, style_tags: row.style_tags ?? [] }));
}
