'use server';

import { revalidatePath } from 'next/cache';

import { requireUserAndProfile } from '../actions';

// Beta "Busca, perfis e booking" — galeria real do artista (até 5
// fotos, migration 0133). Mesmo padrão de uploadAvatarAction
// (dashboard/actions.ts): upload pro Storage primeiro, só então
// registra/atualiza no banco. "Se uma substituição falhar, a foto
// anterior continua disponível": o arquivo NOVO só é enviado com um
// nome novo (nunca sobrescreve o antigo no mesmo path) e o antigo só é
// apagado do Storage DEPOIS da RPC confirmar a troca no banco.
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const BUCKET = 'artist-gallery';

function revalidateGallery() {
  revalidatePath('/dashboard/perfil/publico');
  revalidatePath('/dashboard');
}

export async function uploadGalleryPhotoAction(
  _prevState: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const file = formData.get('photo');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Selecione uma foto.' };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { error: 'A foto precisa ter até 5MB.' };
  }

  const ctx = await requireUserAndProfile();
  if (!ctx) return { error: 'Sessão expirada. Entre novamente.' };
  const { supabase, user, profile } = ctx;
  if (profile.role !== 'artista') return { error: 'Só artistas têm galeria de fotos.' };

  const path = `${user.id}/${crypto.randomUUID()}.jpg`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
    contentType: 'image/jpeg',
  });
  if (uploadError) return { error: 'Não foi possível enviar a foto.' };

  const { error: rpcError } = await supabase.rpc('add_artist_photo', { p_storage_path: path });
  if (rpcError) {
    await supabase.storage.from(BUCKET).remove([path]);
    if (rpcError.message === 'photo_limit_reached') {
      return { error: 'Você já tem 5 fotos — exclua uma antes de adicionar outra.' };
    }
    return { error: 'Não foi possível salvar a foto.' };
  }

  revalidateGallery();
  return {};
}

export async function replaceGalleryPhotoAction(
  _prevState: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const file = formData.get('photo');
  const photoId = String(formData.get('photoId') ?? '');
  if (!photoId) return { error: 'Foto inválida.' };
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Selecione uma foto.' };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { error: 'A foto precisa ter até 5MB.' };
  }

  const ctx = await requireUserAndProfile();
  if (!ctx) return { error: 'Sessão expirada. Entre novamente.' };
  const { supabase, user, profile } = ctx;
  if (profile.role !== 'artista') return { error: 'Só artistas têm galeria de fotos.' };

  // Upload do arquivo NOVO primeiro, em path novo — nunca sobrescreve o
  // antigo. Só depois do RPC confirmar a troca é que o antigo é
  // apagado (abaixo); se o upload falhar, a foto antiga nunca é tocada.
  const newPath = `${user.id}/${crypto.randomUUID()}.jpg`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(newPath, file, {
    upsert: false,
    contentType: 'image/jpeg',
  });
  if (uploadError) return { error: 'Não foi possível enviar a foto.' };

  const { data, error: rpcError } = await supabase.rpc('replace_artist_photo', {
    p_photo_id: photoId,
    p_new_storage_path: newPath,
  });
  if (rpcError) {
    await supabase.storage.from(BUCKET).remove([newPath]);
    return { error: 'Não foi possível substituir a foto.' };
  }

  const oldPath = data?.[0]?.old_storage_path;
  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);

  revalidateGallery();
  return {};
}

export async function deleteGalleryPhotoAction(photoId: string): Promise<{ error?: string }> {
  const ctx = await requireUserAndProfile();
  if (!ctx) return { error: 'Sessão expirada. Entre novamente.' };
  const { supabase, profile } = ctx;
  if (profile.role !== 'artista') return { error: 'Só artistas têm galeria de fotos.' };

  const { data, error: rpcError } = await supabase.rpc('delete_artist_photo', { p_photo_id: photoId });
  if (rpcError) return { error: 'Não foi possível excluir a foto.' };

  const path = data?.[0]?.storage_path;
  if (path) await supabase.storage.from(BUCKET).remove([path]);

  revalidateGallery();
  return {};
}

export async function reorderGalleryPhotosAction(photoIds: string[]): Promise<{ error?: string }> {
  const ctx = await requireUserAndProfile();
  if (!ctx) return { error: 'Sessão expirada. Entre novamente.' };
  const { supabase, profile } = ctx;
  if (profile.role !== 'artista') return { error: 'Só artistas têm galeria de fotos.' };

  const { error: rpcError } = await supabase.rpc('reorder_artist_photos', { p_photo_ids: photoIds });
  if (rpcError) return { error: 'Não foi possível reordenar as fotos.' };

  revalidateGallery();
  return {};
}

// Independente de public_enabled (link público legado) e das
// preferências de privacidade da Comunidade — nunca reaproveita aquela
// coluna/UI, mesmo racional registrado na migration 0133.
export async function setDiscoveryEnabledAction(enabled: boolean): Promise<{ error?: string }> {
  const ctx = await requireUserAndProfile();
  if (!ctx) return { error: 'Sessão expirada. Entre novamente.' };
  const { supabase, user, profile } = ctx;
  if (profile.role !== 'artista') return { error: 'Só artistas participam da busca da Doopla.' };

  const { error } = await supabase.from('artist_profiles').update({ discovery_enabled: enabled }).eq('profile_id', user.id);
  if (error) return { error: 'Não foi possível salvar.' };

  revalidateGallery();
  return {};
}
