-- Doopla — Beta "Busca, perfis e booking" (PR #14 ampliado).
--
-- Duas partes independentes nesta migration:
--
-- 1) Catálogo FICTÍCIO/demonstrativo da busca pública (web /encontrar e
--    app visitante) + função de busca. A busca deste beta é
--    demonstrativa por decisão explícita da fundadora — nunca lista
--    artistas reais, nunca gera mensagem/reserva. Fonte de dados ÚNICA
--    pra Web e Mobile (os dois usam o mesmo Supabase): nenhum pacote
--    compartilhado entre `src/` e `mobile/` foi criado pra isso —
--    instrução direta já registrada em PROGRESS.md (#118, duplicação de
--    SUPPORT_EMAIL): "nunca criar um pacote compartilhado só por causa
--    disso". A lógica de match (profissão/estilo) mora só aqui, uma
--    function só, chamada pelos dois lados via supabase-js.
--
-- 2) Galeria real de fotos do artista (até 5, com ordem/capa) +
--    "Aparecer na busca da Doopla" — preferência NOVA e INDEPENDENTE de
--    `artist_profiles.public_enabled` (link público /[slug], migration
--    0015) e das preferências de privacidade da Comunidade. Importante:
--    o Mobile removeu deliberadamente a UI do "perfil público" legado
--    de `configuracoes.tsx` em 15/09/2026 ("vitrine pública é legado do
--    modelo antigo de marketplace, não produto atual") — esta coluna
--    NOVA não reativa aquilo; é uma seção própria, a UI do app nunca
--    reocupa o sheet removido.

-- ============================================================
-- Parte 1 — Catálogo demonstrativo + busca
-- ============================================================

create table public.booking_preview_profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  profession_key text not null,
  match_terms text[] not null,
  genre_label text not null,
  bio text not null,
  photo_kind text not null default 'placeholder' check (photo_kind in ('club', 'live', 'placeholder')),
  display_order smallint not null,
  created_at timestamptz not null default now()
);

comment on table public.booking_preview_profiles is 'Catálogo FICTÍCIO/demonstrativo do beta de busca pública (/encontrar web, app visitante) — nunca artistas reais, nunca gera mensagem/reserva real (ver search_booking_preview). Sem UI de admin nesta fase — editado só por SQL direto, fora do escopo deste beta. match_terms junta profissão + sinônimos + estilos, tudo minúsculo e sem acento, pra casar com o pedido em linguagem livre.';

alter table public.booking_preview_profiles enable row level security;
-- Sem nenhuma policy de propósito — RLS sem policy nega tudo pro
-- client, mesmo padrão de app_settings/beta_invite_codes. Zero grant a
-- anon/authenticated: a ÚNICA leitura pública passa por
-- search_booking_preview (SECURITY DEFINER), nunca um SELECT direto na
-- tabela — mesma arquitetura já usada em todo o resto do repo (nenhuma
-- tabela aqui tem `grant select ... to anon`).

insert into public.booking_preview_profiles (name, profession_key, match_terms, genre_label, bio, photo_kind, display_order) values
  ('Sala 04', 'dj',
   array['dj','djs','eletronica','eletronico','house','disco','groove'],
   'House · Disco',
   'Um duo de DJs que mistura disco brasileiro e house em sets cheios de groove.',
   'club', 1),
  ('Pulso Baixo', 'dj',
   array['dj','djs','eletronica','eletronico','techno','electro'],
   'Techno · Electro',
   'Sets de madrugada com baixos marcados, baterias de máquina e uma seleção de electro.',
   'placeholder', 2),
  ('Luz Aberta', 'fotografo',
   array['fotografo','fotografa','fotografia','foto','fotos','casamento','casamentos','ensaio','evento','eventos'],
   'Fotografia de casamentos e eventos',
   'Registra casamentos e eventos com luz natural e um olhar documental, sem poses forçadas.',
   'placeholder', 3),
  ('Traço Fino', 'maquiador',
   array['maquiador','maquiadora','maquiagem','make','noiva','noivas','editorial'],
   'Maquiagem para eventos e noivas',
   'Maquiagem para noivas e eventos, com produtos que aguentam o dia inteiro de festa.',
   'placeholder', 4),
  ('Canto Leste', 'musico',
   array['banda','bandas','musico','musica','cantora','cantor','voz','show','mpb','soul'],
   'MPB · Soul',
   'Voz, guitarra e percussão em um show intimista que aproxima MPB e soul.',
   'live', 5);

create or replace function public.search_booking_preview(p_query text)
returns setof public.booking_preview_profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_normalized text;
  v_words text[];
begin
  -- translate() cobre os acentos do português sem precisar da extensão
  -- unaccent (nunca habilitada neste projeto) — mesmo alfabeto tratado
  -- no client (preview.ts do rascunho do PR #14), só que em SQL.
  v_normalized := lower(translate(coalesce(p_query, ''),
    'áàâãäéèêëíìîïóòôõöúùûüçñ',
    'aaaaaeeeeiiiiooooouuuucn'));
  v_words := regexp_split_to_array(v_normalized, '[^a-z0-9]+');

  return query
    select bp.*
    from public.booking_preview_profiles bp
    where exists (
      select 1 from unnest(bp.match_terms) term where term = any(v_words)
    )
    order by bp.display_order;
end;
$$;

comment on function public.search_booking_preview(text) is 'Única leitura pública de booking_preview_profiles (catálogo fictício do beta). Nunca lê artist_profiles — a busca deste beta é isolada dos dados reais, por decisão explícita da fundadora.';

revoke all on function public.search_booking_preview(text) from public;
grant execute on function public.search_booking_preview(text) to anon, authenticated;

-- ============================================================
-- Parte 2 — Galeria real do artista (até 5 fotos) + discovery toggle
-- ============================================================

alter table public.artist_profiles
  add column discovery_enabled boolean not null default false;

comment on column public.artist_profiles.discovery_enabled is 'Aparecer na busca da Doopla (beta) — preferência NOVA e independente de public_enabled (link público legado, migration 0015) e das preferências de privacidade da Comunidade. Só passa a ter efeito real quando a rede de descoberta for ativada (decisão da fundadora); até lá, só alimenta "Ver meu card" no painel/app.';

create table public.artist_profile_photos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.artist_profiles(profile_id) on delete cascade,
  storage_path text not null,
  position smallint not null check (position between 1 and 5),
  created_at timestamptz not null default now(),
  -- deferrable: reorder_artist_photos faz várias linhas trocarem de
  -- position dentro da MESMA instrução/transação — sem isso, o UNIQUE
  -- rejeitaria a troca no meio do caminho mesmo o resultado final sendo
  -- válido (duas linhas passando pela mesma position em momentos
  -- diferentes da mesma instrução).
  unique (profile_id, position) deferrable initially deferred
);

comment on table public.artist_profile_photos is 'Até 5 fotos por artista (profile_id), position 1..5 — position=1 é sempre a capa (nunca um ponteiro separado: "escolher capa" = reordenar trazendo a foto escolhida pra position 1, ver reorder_artist_photos). Escritas só via RPC (add/reorder/delete/replace_artist_photo, todas SECURITY DEFINER com lock por profile_id) — nunca INSERT/UPDATE/DELETE direto do client, mesmo com RLS: zero policy de escrita abaixo, só leitura do dono.';

alter table public.artist_profile_photos enable row level security;

create policy "artist_profile_photos: owner select"
  on public.artist_profile_photos for select
  using (profile_id = auth.uid());

-- Bucket Storage — mesmo padrão de "avatars" (migration 0015): leitura
-- pública (a foto vai aparecer em cards quando a rede abrir), escrita
-- só do dono do arquivo (path `{user_id}/...`).
insert into storage.buckets (id, name, public)
values ('artist-gallery', 'artist-gallery', true)
on conflict (id) do nothing;

create policy "artist-gallery: public read"
  on storage.objects for select
  using (bucket_id = 'artist-gallery');

create policy "artist-gallery: owner insert"
  on storage.objects for insert
  with check (bucket_id = 'artist-gallery' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "artist-gallery: owner update"
  on storage.objects for update
  using (bucket_id = 'artist-gallery' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "artist-gallery: owner delete"
  on storage.objects for delete
  using (bucket_id = 'artist-gallery' and auth.uid()::text = (storage.foldername(name))[1]);

-- add_artist_photo: client já fez upload pro Storage (path
-- `{user_id}/{uuid}.jpg`, RLS acima garante que só o dono escreve lá) e
-- chama isto só pra registrar a linha. Lock consultivo por profile_id
-- serializa 2 aparelhos enviando ao mesmo tempo — sem ele, os dois
-- poderiam ler count()<5 antes de qualquer INSERT e passar do limite.
create or replace function public.add_artist_photo(p_storage_path text)
returns table (id uuid, "position" smallint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid := auth.uid();
  v_count integer;
  v_position smallint;
  v_id uuid;
begin
  if v_profile_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from public.artist_profiles where profile_id = v_profile_id) then
    raise exception 'not_an_artist' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_storage_path), '') = '' then
    raise exception 'storage_path_required' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('artist_profile_photos:' || v_profile_id::text));

  select count(*) into v_count from public.artist_profile_photos where artist_profile_photos.profile_id = v_profile_id;
  if v_count >= 5 then
    raise exception 'photo_limit_reached' using errcode = 'P0001';
  end if;

  v_position := v_count + 1;

  insert into public.artist_profile_photos (profile_id, storage_path, "position")
  values (v_profile_id, p_storage_path, v_position)
  returning artist_profile_photos.id into v_id;

  return query select v_id, v_position;
end;
$$;

comment on function public.add_artist_photo(text) is 'Registra uma foto já enviada ao Storage (bucket artist-gallery). Lock consultivo por profile_id torna o limite de 5 seguro mesmo com 2 aparelhos enviando ao mesmo tempo.';

revoke all on function public.add_artist_photo(text) from public;
grant execute on function public.add_artist_photo(text) to authenticated;

-- reorder_artist_photos: p_photo_ids é a ordem completa e final das
-- fotos do artista (todas, sem exceção) — a primeira da lista vira a
-- capa (position=1). "Escolher capa" no client é só mover a foto
-- escolhida pro início deste array antes de chamar.
create or replace function public.reorder_artist_photos(p_photo_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid := auth.uid();
  v_owned_count integer;
begin
  if v_profile_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  perform pg_advisory_xact_lock(hashtext('artist_profile_photos:' || v_profile_id::text));

  select count(*) into v_owned_count
  from public.artist_profile_photos
  where profile_id = v_profile_id and id = any(p_photo_ids);

  if v_owned_count is distinct from coalesce(array_length(p_photo_ids, 1), 0)
     or v_owned_count is distinct from (select count(*) from public.artist_profile_photos where profile_id = v_profile_id) then
    raise exception 'invalid_photo_set' using errcode = 'P0001';
  end if;

  update public.artist_profile_photos t
  set "position" = x.ord
  from unnest(p_photo_ids) with ordinality as x(id, ord)
  where t.id = x.id and t.profile_id = v_profile_id;
end;
$$;

comment on function public.reorder_artist_photos(uuid[]) is 'Reordena TODAS as fotos do artista de uma vez — p_photo_ids precisa conter exatamente o conjunto atual (nunca um subconjunto), senão aborta (invalid_photo_set). position=1 do resultado é a nova capa.';

revoke all on function public.reorder_artist_photos(uuid[]) from public;
grant execute on function public.reorder_artist_photos(uuid[]) to authenticated;

-- replace_artist_photo: client já enviou o arquivo NOVO pro Storage
-- (path novo, nunca sobrescrevendo o antigo no mesmo path) antes de
-- chamar — só depois desta function confirmar o troca no banco é que o
-- client apaga o arquivo antigo do Storage (old_storage_path
-- devolvido aqui). Se o upload do novo arquivo falhar ANTES desta
-- chamada, a foto anterior nunca é tocada — "se uma substituição
-- falhar, a foto anterior continua disponível" por construção.
create or replace function public.replace_artist_photo(p_photo_id uuid, p_new_storage_path text)
returns table (old_storage_path text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid := auth.uid();
  v_old_path text;
begin
  if v_profile_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if coalesce(trim(p_new_storage_path), '') = '' then
    raise exception 'storage_path_required' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('artist_profile_photos:' || v_profile_id::text));

  select storage_path into v_old_path
  from public.artist_profile_photos
  where id = p_photo_id and profile_id = v_profile_id;

  if v_old_path is null then
    raise exception 'photo_not_found' using errcode = 'P0001';
  end if;

  update public.artist_profile_photos
  set storage_path = p_new_storage_path
  where id = p_photo_id and profile_id = v_profile_id;

  return query select v_old_path;
end;
$$;

comment on function public.replace_artist_photo(uuid, text) is 'Troca o arquivo de uma foto existente (mesma position/id). Devolve o storage_path ANTIGO pro client apagar do Storage só depois da troca confirmada no banco.';

revoke all on function public.replace_artist_photo(uuid, text) from public;
grant execute on function public.replace_artist_photo(uuid, text) to authenticated;

-- delete_artist_photo: compacta as positions das fotos restantes
-- (tudo que vinha DEPOIS da removida cai 1 lugar) — exclusão da capa
-- (position=1) automaticamente promove a próxima a capa, sem passo
-- extra. Devolve storage_path pro client apagar do Storage.
create or replace function public.delete_artist_photo(p_photo_id uuid)
returns table (storage_path text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid := auth.uid();
  v_path text;
  v_position smallint;
begin
  if v_profile_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  perform pg_advisory_xact_lock(hashtext('artist_profile_photos:' || v_profile_id::text));

  select artist_profile_photos.storage_path, artist_profile_photos."position" into v_path, v_position
  from public.artist_profile_photos
  where id = p_photo_id and profile_id = v_profile_id;

  if v_path is null then
    raise exception 'photo_not_found' using errcode = 'P0001';
  end if;

  delete from public.artist_profile_photos where id = p_photo_id;

  update public.artist_profile_photos
  set "position" = "position" - 1
  where profile_id = v_profile_id and "position" > v_position;

  return query select v_path;
end;
$$;

comment on function public.delete_artist_photo(uuid) is 'Remove a linha e compacta positions (promove nova capa automaticamente se a removida era a capa). Devolve storage_path pro client apagar do Storage depois.';

revoke all on function public.delete_artist_photo(uuid) from public;
grant execute on function public.delete_artist_photo(uuid) to authenticated;
