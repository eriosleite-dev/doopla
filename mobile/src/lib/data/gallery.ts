import { decode } from 'base64-arraybuffer';

import { supabase } from '@/lib/supabase';

// Beta "Busca, perfis e booking" (migration 0133) — galeria real do
// artista, até 5 fotos, mesmo backend/RPCs do Web
// (dashboard/perfil/gallery-actions.ts): nunca uma lógica paralela.
// Upload direto do app pro Storage via supabase-js (RLS por path do
// dono, mesmo bucket "artist-gallery" — nunca passa pela API do Web,
// diferente de closeAccount, que precisa de service_role; aqui não).

const BUCKET = 'artist-gallery';

export type GalleryPhoto = { id: string; url: string };

export async function fetchGalleryPhotos(profileId: string): Promise<GalleryPhoto[]> {
  const { data, error } = await supabase
    .from('artist_profile_photos')
    .select('id, storage_path')
    .eq('profile_id', profileId)
    .order('position', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    url: supabase.storage.from(BUCKET).getPublicUrl(row.storage_path).data.publicUrl,
  }));
}

// crypto.randomUUID() não é garantido no Hermes — só getRandomValues é
// polyfillado (react-native-get-random-values, importado em
// lib/supabase.ts). Um nome de arquivo só precisa ser único, não um
// UUID formalmente válido.
function randomFileId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomPath(profileId: string): string {
  return `${profileId}/${randomFileId()}.jpg`;
}

export type PickedPhoto = { base64: string; mimeType?: string | null };

export async function uploadGalleryPhoto(profileId: string, photo: PickedPhoto): Promise<void> {
  const path = randomPath(profileId);
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, decode(photo.base64), { contentType: photo.mimeType ?? 'image/jpeg' });
  if (uploadError) throw uploadError;

  const { error: rpcError } = await supabase.rpc('add_artist_photo', { p_storage_path: path });
  if (rpcError) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw rpcError;
  }
}

// Upload do arquivo NOVO primeiro (path novo, nunca sobrescreve o
// antigo) — só depois do RPC confirmar a troca é que o antigo é
// apagado. Se o upload falhar, a foto anterior nunca é tocada.
export async function replaceGalleryPhoto(profileId: string, photoId: string, photo: PickedPhoto): Promise<void> {
  const newPath = randomPath(profileId);
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(newPath, decode(photo.base64), { contentType: photo.mimeType ?? 'image/jpeg' });
  if (uploadError) throw uploadError;

  const { data, error: rpcError } = await supabase.rpc('replace_artist_photo', {
    p_photo_id: photoId,
    p_new_storage_path: newPath,
  });
  if (rpcError) {
    await supabase.storage.from(BUCKET).remove([newPath]);
    throw rpcError;
  }

  const oldPath = data?.[0]?.old_storage_path;
  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);
}

export async function deleteGalleryPhoto(photoId: string): Promise<void> {
  const { data, error } = await supabase.rpc('delete_artist_photo', { p_photo_id: photoId });
  if (error) throw error;
  const path = data?.[0]?.storage_path;
  if (path) await supabase.storage.from(BUCKET).remove([path]);
}

export async function reorderGalleryPhotos(photoIds: string[]): Promise<void> {
  const { error } = await supabase.rpc('reorder_artist_photos', { p_photo_ids: photoIds });
  if (error) throw error;
}
