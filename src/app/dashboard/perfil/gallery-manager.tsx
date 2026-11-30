'use client';

import { useActionState, useRef, useState } from 'react';

import {
  deleteGalleryPhotoAction,
  replaceGalleryPhotoAction,
  reorderGalleryPhotosAction,
  uploadGalleryPhotoAction,
} from './gallery-actions';
import { proGhostButtonClass } from '../pro-format';

export type GalleryPhotoItem = { id: string; url: string };

const MAX_PHOTOS = 5;

// Beta "Busca, perfis e booking" — position=1 é sempre a capa (ver
// migration 0133). "Tornar capa" e as setas de ordem chamam a MESMA
// RPC (reorder_artist_photos) com o array completo reordenado —
// nenhuma lógica de capa separada aqui, nunca um ponteiro paralelo.
export function GalleryManager({ photos }: { photos: GalleryPhotoItem[] }) {
  const [uploadState, uploadAction, uploadPending] = useActionState(uploadGalleryPhotoAction, {});
  const [replaceState, replaceAction, replacePending] = useActionState(replaceGalleryPhotoAction, {});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);
  const replaceFormRef = useRef<HTMLFormElement>(null);

  async function move(id: string, direction: -1 | 1) {
    const index = photos.findIndex((p) => p.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    setBusyId(id);
    setError(null);
    const result = await reorderGalleryPhotosAction(next.map((p) => p.id));
    if (result.error) setError(result.error);
    setBusyId(null);
  }

  async function makeCover(id: string) {
    if (photos[0]?.id === id) return;
    const next = [photos.find((p) => p.id === id)!, ...photos.filter((p) => p.id !== id)];
    setBusyId(id);
    setError(null);
    const result = await reorderGalleryPhotosAction(next.map((p) => p.id));
    if (result.error) setError(result.error);
    setBusyId(null);
  }

  async function remove(id: string) {
    if (!window.confirm('Excluir esta foto?')) return;
    setBusyId(id);
    setError(null);
    const result = await deleteGalleryPhotoAction(id);
    if (result.error) setError(result.error);
    setBusyId(null);
  }

  function triggerReplace(id: string) {
    setReplaceTargetId(id);
    replaceInputRef.current?.click();
  }

  function onReplaceFileChosen() {
    if (!replaceTargetId) return;
    replaceFormRef.current?.requestSubmit();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <div key={photo.id} className="relative overflow-hidden rounded-[14px] border border-[var(--pro-line)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt="" className="h-28 w-full object-cover" />
            {i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-[var(--pro-red)] px-2 py-0.5 font-doopla-mono text-[9px] uppercase tracking-[.06em] text-white">
                Capa
              </span>
            )}
            <div className="flex flex-wrap gap-1 bg-black/40 p-1.5">
              <button type="button" disabled={busyId === photo.id || i === 0} onClick={() => move(photo.id, -1)} className="rounded bg-white/10 px-1.5 py-1 text-[10px] text-white disabled:opacity-30">
                ↑
              </button>
              <button type="button" disabled={busyId === photo.id || i === photos.length - 1} onClick={() => move(photo.id, 1)} className="rounded bg-white/10 px-1.5 py-1 text-[10px] text-white disabled:opacity-30">
                ↓
              </button>
              {i !== 0 && (
                <button type="button" disabled={busyId === photo.id} onClick={() => makeCover(photo.id)} className="rounded bg-white/10 px-1.5 py-1 text-[10px] text-white">
                  Tornar capa
                </button>
              )}
              <button type="button" disabled={busyId === photo.id || replacePending} onClick={() => triggerReplace(photo.id)} className="rounded bg-white/10 px-1.5 py-1 text-[10px] text-white">
                Substituir
              </button>
              <button type="button" disabled={busyId === photo.id} onClick={() => remove(photo.id)} className="rounded bg-white/10 px-1.5 py-1 text-[10px] text-[var(--pro-red)]">
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {photos.length < MAX_PHOTOS ? (
        <form action={uploadAction}>
          <input
            ref={addInputRef}
            type="file"
            name="photo"
            accept="image/*"
            className="hidden"
            onChange={() => addInputRef.current?.form?.requestSubmit()}
          />
          <button
            type="button"
            disabled={uploadPending}
            onClick={() => addInputRef.current?.click()}
            className={proGhostButtonClass}
          >
            {uploadPending ? 'Enviando…' : `Adicionar foto (${photos.length}/${MAX_PHOTOS})`}
          </button>
        </form>
      ) : (
        <p className="text-[12.5px] text-[var(--pro-tx-50)]">Limite de {MAX_PHOTOS} fotos atingido.</p>
      )}

      <form ref={replaceFormRef} action={replaceAction}>
        <input type="hidden" name="photoId" value={replaceTargetId ?? ''} />
        <input ref={replaceInputRef} type="file" name="photo" accept="image/*" className="hidden" onChange={onReplaceFileChosen} />
      </form>

      {(uploadState.error || replaceState.error || error) && (
        <p className="text-[12.5px] text-[var(--pro-red)]">{uploadState.error || replaceState.error || error}</p>
      )}
    </div>
  );
}
