import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { siteOrigin } from '@/lib/site-url';

import { getSessionProfile } from '../../session';
import { DiscoveryCard } from '../discovery-card';
import type { GalleryPhotoItem } from '../gallery-manager';
import { PublicProfileCard } from '../public-profile-card';
import { ProSettingsDetailHeader } from '../settings-ui';

export const metadata: Metadata = {
  title: 'Perfil público | Doopla',
};

type PublicArtistFields = {
  public_enabled: boolean;
  instagram_url: string | null;
  portfolio_url: string | null;
  stage_name: string | null;
  category: string | null;
  bio: string | null;
  discovery_enabled: boolean;
};

// Settings V2 consolidado (09/09/2026) — "Perfil público", uma das 3
// rotas que substituem o antigo /dashboard/perfil/editar. Conceito
// distinto de "Dados profissionais"/"Como você trabalha": aqui é
// especificamente o que o CLIENTE vê (confirmado em
// src/app/[slug]/page.tsx — nome, categoria, bio, mercados, instagram,
// portfólio; nunca website_url/other_links, que ficam em "Dados
// profissionais"). Mesmo componente/actions de sempre, só rota própria.
export default async function PerfilPublicoPage() {
  const { supabase, user, profile } = await getSessionProfile();
  if (profile.role !== 'artista') redirect('/dashboard/perfil');

  const [{ data: artist }, { data: photoRows }, origin] = await Promise.all([
    supabase
      .from('artist_profiles')
      .select('public_enabled, instagram_url, portfolio_url, stage_name, category, bio, discovery_enabled')
      .eq('profile_id', user.id)
      .single<PublicArtistFields>(),
    supabase
      .from('artist_profile_photos')
      .select('id, storage_path')
      .eq('profile_id', user.id)
      .order('position', { ascending: true })
      .returns<{ id: string; storage_path: string }[]>(),
    siteOrigin(),
  ]);

  const photos: GalleryPhotoItem[] = (photoRows ?? []).map((row) => ({
    id: row.id,
    url: supabase.storage.from('artist-gallery').getPublicUrl(row.storage_path).data.publicUrl,
  }));

  return (
    <main>
      <ProSettingsDetailHeader
        title="Perfil público"
        subtitle="O que aparece pra clientes quando alguém vê seu link."
      />
      <PublicProfileCard
        slug={profile.slug}
        publicEnabled={artist?.public_enabled ?? false}
        instagramUrl={artist?.instagram_url ?? null}
        portfolioUrl={artist?.portfolio_url ?? null}
        siteUrl={origin}
      />
      <div className="mt-6">
        <DiscoveryCard
          discoveryEnabled={artist?.discovery_enabled ?? false}
          stageName={artist?.stage_name ?? profile.full_name}
          category={artist?.category ?? null}
          bio={artist?.bio ?? null}
          instagramUrl={artist?.instagram_url ?? null}
          portfolioUrl={artist?.portfolio_url ?? null}
          photos={photos}
        />
      </div>
    </main>
  );
}
