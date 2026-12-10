'use client';

import { useState, useTransition } from 'react';

import { setDiscoveryEnabledAction } from './gallery-actions';
import { proGhostButtonClass, proLabelClass } from '../pro-format';
import { ProCard } from '../pro-ui';
import { GalleryManager, type GalleryPhotoItem } from './gallery-manager';

// Beta "Busca, perfis e booking" — seção NOVA e separada de "Meu
// perfil público" (public_enabled/slug, acima nesta mesma página).
// Nunca reaproveita aquele toggle: discovery_enabled é uma preferência
// própria (migration 0133), só com efeito real quando a rede de
// descoberta for ativada.
export function DiscoveryCard({
  discoveryEnabled,
  stageName,
  category,
  bio,
  instagramUrl,
  portfolioUrl,
  photos,
}: {
  discoveryEnabled: boolean;
  stageName: string;
  category: string | null;
  bio: string | null;
  instagramUrl: string | null;
  portfolioUrl: string | null;
  photos: GalleryPhotoItem[];
}) {
  const [enabled, setEnabled] = useState(discoveryEnabled);
  const [showCard, setShowCard] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    startTransition(() => {
      void setDiscoveryEnabledAction(next);
    });
  }

  return (
    <ProCard>
      <p className="font-pro-sub text-[13.5px] font-bold">Busca da Doopla (beta)</p>
      <p className="mt-2 text-[13px] text-[var(--pro-tx-50)]">
        Prepare o card que vai aparecer pra quem procura um profissional quando a busca da Doopla for ativada. Independente
        do seu perfil público e das preferências da Comunidade.
      </p>

      <div className="mt-4 flex items-center justify-between rounded-[14px] border border-dashed border-[var(--pro-line)] bg-white/[0.03] p-4">
        <div>
          <p className="text-[13px] font-semibold text-[var(--pro-off)]">Aparecer na busca da Doopla</p>
          <p className="text-[12px] text-[var(--pro-tx-50)]">Só passa a valer quando a busca real for ativada.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={pending}
          onClick={toggle}
          className={`relative h-7 w-12 flex-none rounded-full transition-colors ${enabled ? 'bg-[var(--pro-red)]' : 'bg-white/15'}`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
          />
        </button>
      </div>

      <div className="mt-5">
        <span className={proLabelClass}>Fotos (até 5 — a primeira é a capa)</span>
        <div className="mt-2">
          <GalleryManager photos={photos} />
        </div>
      </div>

      <button type="button" onClick={() => setShowCard((v) => !v)} className={`${proGhostButtonClass} mt-5`}>
        {showCard ? 'Ocultar meu card' : 'Ver meu card'}
      </button>

      {showCard && (
        <div className="mt-4 max-w-[320px] overflow-hidden rounded-[16px] border border-[var(--pro-line)]">
          {photos[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photos[0].url} alt="" className="h-40 w-full object-cover" />
          ) : (
            <div className="flex h-40 items-center justify-center bg-white/[0.03] text-[12px] text-[var(--pro-tx-50)]">
              Sem foto ainda
            </div>
          )}
          <div className="flex flex-col gap-2 p-4">
            <p className="font-doopla-mono text-[10px] uppercase tracking-[.06em] text-[var(--pro-tx-50)]">Perfil ilustrativo — é assim que seu card vai aparecer</p>
            <p className="font-pro-sub text-[20px] font-bold text-[var(--pro-off)]">{stageName}</p>
            {category && <p className="text-[12.5px] font-semibold text-[var(--pro-tx-70)]">{category}</p>}
            {bio && <p className="text-[12.5px] text-[var(--pro-tx-50)]">{bio}</p>}
            {(instagramUrl || portfolioUrl) && (
              <p className="text-[11.5px] text-[var(--pro-tx-50)]">
                {instagramUrl && 'Instagram'}
                {instagramUrl && portfolioUrl && ' · '}
                {portfolioUrl && 'Portfólio'}
              </p>
            )}
          </div>
        </div>
      )}
    </ProCard>
  );
}
