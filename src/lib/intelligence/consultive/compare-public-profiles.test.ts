import { describe, expect, it } from 'vitest';

import { comparePublicProfiles } from './compare-public-profiles';

// Mesmo padrão de mock mínimo usado em professional-message.test.ts —
// só os métodos que o código real chama (select/eq encadeados,
// terminando em maybeSingle() pra profiles/artist_profiles, ou bare
// await via .then() pra reviews, igual getReviewSummary faz).
function fakeSupabase(tables: Record<string, Record<string, unknown>[]>) {
  return {
    from(table: string) {
      let rows = [...(tables[table] ?? [])];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const builder: any = {
        select() {
          return builder;
        },
        eq(col: string, val: unknown) {
          rows = rows.filter((r) => r[col] === val);
          return builder;
        },
        returns() {
          return builder;
        },
        async maybeSingle() {
          return { data: rows[0] ?? null, error: null };
        },
        then(resolve: (v: { data: unknown; error: null }) => void) {
          resolve({ data: rows, error: null });
        },
      };
      return builder;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
}

const BASE_TABLES = {
  profiles: [
    { id: 'p1', slug: 'dj-luna', full_name: 'Luna Reis', city: 'São Paulo', state: 'SP' },
    { id: 'p2', slug: 'foto-theo', full_name: 'Theo Martins', city: 'Rio de Janeiro', state: 'RJ' },
    { id: 'p3', slug: 'sem-review', full_name: 'Caio Duarte', city: 'Belo Horizonte', state: 'MG' },
    { id: 'p4', slug: 'perfil-desativado', full_name: 'Bia Lemos', city: 'São Paulo', state: 'SP' },
  ],
  artist_profiles: [
    { profile_id: 'p1', stage_name: 'DJ Luna', bio: 'DJ de house.', category: 'dj', mercados: 'House, Disco', public_enabled: true },
    { profile_id: 'p2', stage_name: null, bio: 'Fotógrafo editorial.', category: 'fotografo', mercados: 'Casamento', public_enabled: true },
    { profile_id: 'p3', stage_name: 'Caio', bio: 'Músico.', category: 'musico', mercados: '', public_enabled: true },
    { profile_id: 'p4', stage_name: 'Bia', bio: 'Maquiadora.', category: 'maquiador', mercados: 'Noivas', public_enabled: false },
  ],
  reviews: [
    { reviewee_profile_id: 'p1', status: 'ativa', rating: 5, attributes: [] },
    { reviewee_profile_id: 'p1', status: 'ativa', rating: 4, attributes: [] },
    { reviewee_profile_id: 'p2', status: 'ativa', rating: 5, attributes: [] },
  ],
};

describe('comparePublicProfiles', () => {
  it('rejeita menos de 2 slugs', async () => {
    const outcome = await comparePublicProfiles({ slugs: ['dj-luna'] }, fakeSupabase(BASE_TABLES));
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.error).toBe('invalid_input');
  });

  it('rejeita mais de 3 slugs', async () => {
    const outcome = await comparePublicProfiles({ slugs: ['a', 'b', 'c', 'd'] }, fakeSupabase(BASE_TABLES));
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.error).toBe('invalid_input');
  });

  it('compara 2 perfis reais, com nota média e sem nenhum campo de contato', async () => {
    const outcome = await comparePublicProfiles({ slugs: ['dj-luna', 'foto-theo'] }, fakeSupabase(BASE_TABLES));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    expect(outcome.output.notFoundSlugs).toEqual([]);
    expect(outcome.output.found).toHaveLength(2);

    const luna = outcome.output.found.find((p) => p.slug === 'dj-luna');
    expect(luna?.name).toBe('DJ Luna');
    expect(luna?.ratingAverage).toBe(4.5);
    expect(luna?.ratingCount).toBe(2);
    expect(luna?.specialties).toEqual(['House', 'Disco']);

    for (const profile of outcome.output.found) {
      expect(profile).not.toHaveProperty('instagram_url');
      expect(profile).not.toHaveProperty('instagramUrl');
      expect(profile).not.toHaveProperty('portfolio_url');
      expect(profile).not.toHaveProperty('portfolioUrl');
      expect(profile).not.toHaveProperty('phone');
      expect(profile).not.toHaveProperty('whatsapp');
    }
  });

  it('perfil sem avaliação nenhuma vem com ratingCount 0 e ratingAverage null, nunca inventado', async () => {
    const outcome = await comparePublicProfiles({ slugs: ['dj-luna', 'sem-review'] }, fakeSupabase(BASE_TABLES));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    const semReview = outcome.output.found.find((p) => p.slug === 'sem-review');
    expect(semReview?.ratingCount).toBe(0);
    expect(semReview?.ratingAverage).toBeNull();
    expect(semReview?.specialties).toEqual([]);
  });

  it('perfil com public_enabled=false entra em notFoundSlugs, nunca é revelado', async () => {
    const outcome = await comparePublicProfiles({ slugs: ['dj-luna', 'perfil-desativado'] }, fakeSupabase(BASE_TABLES));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    expect(outcome.output.notFoundSlugs).toEqual(['perfil-desativado']);
    expect(outcome.output.found.map((p) => p.slug)).toEqual(['dj-luna']);
  });

  it('slug inexistente entra em notFoundSlugs', async () => {
    const outcome = await comparePublicProfiles({ slugs: ['dj-luna', 'nao-existe'] }, fakeSupabase(BASE_TABLES));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;

    expect(outcome.output.notFoundSlugs).toEqual(['nao-existe']);
  });
});
