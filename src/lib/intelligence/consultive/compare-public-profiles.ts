import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { getReviewSummary } from '@/app/dashboard/data';
import type { ArtistProfile, Database, Profile } from '@/lib/supabase/types';

// Capacidade CONSULTIVA — nunca registrada em src/lib/intelligence/
// tools/ (aquele registry é modelado em torno de uma conversa com um
// profissional representado: ToolContext exige representedProfessionalId
// + MinimalConversation, nenhum dos dois existe aqui — isto lê perfil
// PÚBLICO, de qualquer contratante, sem conversa nenhuma por trás).
// Mesma disciplina do padrão existente (Zod em/saída, risco explícito,
// idempotente, timeout, erro sanitizado, auditField) — só não forço
// a mesma forma de contexto, porque seria inventar uma conversa falsa
// pra satisfazer um tipo. Ver ADR 0014 §6 / ADR 0015 §4 antes de
// mudar isto — é a distinção "inteligência consultiva" formalizada lá.
//
// Nunca inclui instagram_url/portfolio_url/telefone/e-mail/whatsapp
// na saída — achado da ADR 0014 §/[slug] expõe esses campos pra
// visitante anônimo hoje; esta ferramenta não amplifica isso,
// independente do que a página pública mostra.
//
// Só lê o que já está gated por artist_profiles.public_enabled = true
// — mesmo filtro de src/app/[slug]/page.tsx. Sem este gate (perfil
// desativado ou inexistente), o slug entra em notFoundSlugs, nunca
// revela que existe.

const inputSchema = z
  .object({
    slugs: z.array(z.string().min(1)).min(2).max(3),
  })
  .strict();
export type ComparePublicProfilesInput = z.infer<typeof inputSchema>;

const comparedProfileSchema = z.object({
  slug: z.string(),
  name: z.string(),
  category: z.string().nullable(),
  specialties: z.array(z.string()),
  city: z.string().nullable(),
  state: z.string().nullable(),
  bio: z.string().nullable(),
  ratingAverage: z.number().nullable(),
  ratingCount: z.number(),
});
export type ComparedPublicProfile = z.infer<typeof comparedProfileSchema>;

const outputSchema = z.object({
  found: z.array(comparedProfileSchema),
  notFoundSlugs: z.array(z.string()),
});
export type ComparePublicProfilesOutput = z.infer<typeof outputSchema>;

export type ComparePublicProfilesOutcome =
  | { ok: true; output: ComparePublicProfilesOutput }
  | { ok: false; error: 'invalid_input'; detail: string }
  | { ok: false; error: 'execution_failed'; detail: string };

// Mesma forma descritiva que as tools existentes carregam (nome,
// description, classes de risco, idempotência, timeout, retry,
// auditFields) — pra uso de quem for ligar isto num invocador futuro,
// sem precisar inventar de novo o que já está decidido aqui.
export const comparePublicProfilesCapability = {
  name: 'compare_public_profiles',
  description:
    'Lê, para 2–3 perfis públicos de artista (por slug), apenas os campos já autorizados por public_enabled — nunca canais de contato.',
  inputSchema,
  outputSchema,
  sideEffects: false as const,
  idempotent: true as const,
  baseRiskLevel: 'low' as const,
  retryPolicy: { maxAttempts: 2 },
  timeoutMs: 8000,
  auditFields: ['slugs'] as const,
};

export async function comparePublicProfiles(
  rawInput: unknown,
  supabase: SupabaseClient<Database>
): Promise<ComparePublicProfilesOutcome> {
  const parsedInput = inputSchema.safeParse(rawInput);
  if (!parsedInput.success) {
    return { ok: false, error: 'invalid_input', detail: parsedInput.error.message };
  }
  const { slugs } = parsedInput.data;

  const found: ComparedPublicProfile[] = [];
  const notFoundSlugs: string[] = [];

  for (const slug of slugs) {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, city, state')
      .eq('slug', slug)
      .maybeSingle<Pick<Profile, 'id' | 'full_name' | 'city' | 'state'>>();

    if (profileError) {
      return { ok: false, error: 'execution_failed', detail: 'profiles_query_error' };
    }
    if (!profile) {
      notFoundSlugs.push(slug);
      continue;
    }

    const { data: artist, error: artistError } = await supabase
      .from('artist_profiles')
      .select('stage_name, bio, category, mercados')
      .eq('profile_id', profile.id)
      .eq('public_enabled', true)
      .maybeSingle<Pick<ArtistProfile, 'stage_name' | 'bio' | 'category' | 'mercados'>>();

    if (artistError) {
      return { ok: false, error: 'execution_failed', detail: 'artist_profiles_query_error' };
    }
    if (!artist) {
      // public_enabled=false ou sem artist_profiles — tratado como não
      // encontrado, igual à página pública: nunca revela que existe.
      notFoundSlugs.push(slug);
      continue;
    }

    const rating = await getReviewSummary(profile.id, supabase);

    found.push({
      slug,
      name: artist.stage_name || profile.full_name,
      category: artist.category,
      specialties: (artist.mercados ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      city: profile.city,
      state: profile.state,
      bio: artist.bio,
      ratingAverage: rating.average,
      ratingCount: rating.count,
    });
  }

  return { ok: true, output: { found, notFoundSlugs } };
}
