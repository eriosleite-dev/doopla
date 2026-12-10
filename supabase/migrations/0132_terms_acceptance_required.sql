-- Doopla — Aceite obrigatório dos Termos de Uso e Política de
-- Privacidade no cadastro (pedido da fundadora, depois da atualização
-- dos Termos com texto do advogado). Até aqui NENHUM fluxo de cadastro
-- (createAccountAction nem signupAction, ver handle_new_user) exigia
-- esse aceite — os links só existiam passivamente no rodapé/menu do
-- site. Agora o aceite é obrigatório e registrado com timestamp,
-- mesmo padrão já usado em submit_agency_application (consent_required,
-- migration 0129): valida no client (checkbox required) E na trigger
-- (cinturão e suspensório — nunca confia só na UI).
--
-- Um único checkbox/timestamp cobre os dois documentos juntos (Termos +
-- Privacidade), pois é isso que a UI oferece como uma só declaração —
-- não há necessidade de rastrear aceite de cada documento em separado.

alter table public.profiles add column terms_accepted_at timestamptz;

comment on column public.profiles.terms_accepted_at is 'Timestamp do aceite obrigatório dos Termos de Uso + Política de Privacidade no cadastro (handle_new_user exige meta->>''termsAccepted''=''true'', senão aborta a conta). Nulo só é esperado em contas criadas antes desta migration.';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_role public.user_role;
  meta jsonb;
  invite jsonb;
  matched_profile_id uuid;
  referrer_id uuid;
  booker_invite jsonb;
  voucher_code text;
  matched_voucher record;
  chosen_plan text;
  invite_token text;
  claimed_invite_id uuid;
  terms_accepted boolean;
begin
  meta := new.raw_user_meta_data;
  new_role := coalesce(meta ->> 'role', 'artista')::public.user_role;

  terms_accepted := coalesce(meta ->> 'termsAccepted', '') = 'true';
  if not terms_accepted then
    raise exception 'terms_acceptance_required' using errcode = 'P0001';
  end if;

  insert into public.profiles (id, role, full_name, phone, city, state, terms_accepted_at)
  values (
    new.id,
    new_role,
    coalesce(meta ->> 'full_name', ''),
    nullif(trim(meta ->> 'whatsapp'), ''),
    nullif(trim(split_part(coalesce(meta ->> 'local', meta ->> 'cidades', ''), ',', 1)), ''),
    nullif(trim(split_part(coalesce(meta ->> 'local', meta ->> 'cidades', ''), ',', 2)), ''),
    now()
  );

  insert into public.profile_roles (profile_id, role) values (new.id, new_role);

  if coalesce(meta ->> 'referralCode', '') <> '' then
    select id into referrer_id
    from public.profiles
    where referral_code = meta ->> 'referralCode';

    if referrer_id is not null and referrer_id <> new.id then
      insert into public.referrals (referrer_profile_id, referred_profile_id, code)
      values (referrer_id, new.id, meta ->> 'referralCode');
    end if;
  end if;

  -- Vínculo por link de convite. Booker (06/10/2026): reclama o
  -- convite com UPDATE ... RETURNING atômico — token inválido/vencido/
  -- já reclamado/papel errado ou ausente aborta a conta inteira.
  -- Artista: inalterado, vínculo best-effort, nunca bloqueia.
  invite_token := nullif(trim(meta ->> 'pendingInviteToken'), '');

  if new_role = 'booker' then
    if invite_token is null then
      raise exception 'booker_signup_requires_invite' using errcode = 'P0001';
    end if;

    update public.invites
    set invitee_profile_id = new.id
    where token = invite_token::uuid
      and status = 'pendente'
      and expires_at > now()
      and invitee_profile_id is null
      and invitee_role = 'booker'
    returning id into claimed_invite_id;

    if claimed_invite_id is null then
      raise exception 'booker_signup_requires_invite' using errcode = 'P0001';
    end if;
  elsif invite_token is not null then
    update public.invites
    set invitee_profile_id = new.id
    where token = invite_token::uuid
      and status = 'pendente'
      and expires_at > now()
      and invitee_profile_id is null
      and invitee_role = new_role;
  end if;

  if new_role = 'artista' then
    insert into public.artist_profiles (
      profile_id, stage_name, category, bio,
      intencao, pontual_detalhe, funcao, local, mercados, tem_booker,
      work_types, client_types, regions, languages, career_stage,
      help_areas, fee_range
    ) values (
      new.id,
      coalesce(meta ->> 'stageName', meta ->> 'full_name'),
      meta ->> 'categoria',
      meta ->> 'bio',
      meta ->> 'intencao',
      meta ->> 'pontualDetalhe',
      meta ->> 'categoria',
      meta ->> 'local',
      meta ->> 'mercados',
      meta ->> 'temBooker',
      public.jsonb_text_array(meta ->> 'workTypes'),
      '{}'::text[],
      public.jsonb_text_array(meta ->> 'regions'),
      '{}'::text[],
      meta ->> 'careerStage',
      public.jsonb_text_array(meta ->> 'helpAreas'),
      meta ->> 'feeRange'
    );

    if coalesce(meta ->> 'pendingBookerInvite', '') <> '' then
      booker_invite := (meta ->> 'pendingBookerInvite')::jsonb;
      if coalesce(booker_invite ->> 'name', '') <> '' then
        matched_profile_id := null;
        if (booker_invite ->> 'contact') ilike '%@%' then
          select p.id into matched_profile_id
          from auth.users u
          join public.profiles p on p.id = u.id
          where lower(u.email) = lower(booker_invite ->> 'contact')
            and p.role = 'booker'
          limit 1;
        end if;

        insert into public.invites (
          inviter_profile_id, invitee_name, invitee_contact, invitee_profile_id, invitee_role
        ) values (
          new.id,
          booker_invite ->> 'name',
          nullif(booker_invite ->> 'contact', ''),
          matched_profile_id,
          'booker'
        );
      end if;
    end if;

    chosen_plan := meta ->> 'artistPlan';
    if chosen_plan not in ('doopla', 'pro') then
      chosen_plan := 'doopla';
    end if;

    voucher_code := nullif(trim(meta ->> 'founderVoucherCode'), '');
    matched_voucher := null;
    if voucher_code is not null then
      select * into matched_voucher from public.founder_vouchers
        where code = voucher_code and redeemed_by_profile_id is null
        for update;
    end if;

    if matched_voucher is not null then
      update public.founder_vouchers
        set redeemed_by_profile_id = new.id, redeemed_at = now()
        where id = matched_voucher.id;

      insert into public.subscriptions (
        profile_id, role, status, price_rule, locked_price_cents, founder_voucher_id, trial_ends_at, artist_plan
      ) values (
        new.id, 'artista', 'trialing', 'founder_locked', matched_voucher.locked_price_cents,
        matched_voucher.id, (now() + interval '7 days')::date, chosen_plan
      );
    else
      insert into public.subscriptions (profile_id, role, status, price_rule, trial_ends_at, artist_plan)
      values (new.id, 'artista', 'trialing', 'standard_launch', (now() + interval '7 days')::date, chosen_plan);
    end if;
  elsif new_role = 'booker' then
    insert into public.booker_profiles (
      profile_id, modo_trabalho, perfil, foco, mercados, quem, cidades, ja_representa, roster,
      artist_categories, client_types, regions, languages, specialty_areas, capacity, fee_range,
      commission_range
    ) values (
      new.id,
      meta ->> 'modoTrabalho',
      meta ->> 'perfil',
      meta ->> 'foco',
      meta ->> 'mercados',
      meta ->> 'quem',
      meta ->> 'cidades',
      meta ->> 'jaRepresenta',
      meta ->> 'roster',
      public.jsonb_text_array(meta ->> 'artistCategories'),
      public.jsonb_text_array(meta ->> 'clientTypes'),
      public.jsonb_text_array(meta ->> 'regions'),
      public.jsonb_text_array(meta ->> 'languages'),
      public.jsonb_text_array(meta ->> 'specialtyAreas'),
      meta ->> 'capacity',
      public.jsonb_text_array(meta ->> 'feeRange'),
      meta ->> 'commissionRange'
    );

    if coalesce(meta ->> 'pendingInvites', '') <> '' then
      for invite in select * from jsonb_array_elements((meta ->> 'pendingInvites')::jsonb)
      loop
        matched_profile_id := null;

        if (invite ->> 'contact') ilike '%@%' then
          select p.id into matched_profile_id
          from auth.users u
          join public.profiles p on p.id = u.id
          where lower(u.email) = lower(invite ->> 'contact')
            and p.role = 'artista'
          limit 1;
        end if;

        insert into public.invites (
          inviter_profile_id, invitee_name, invitee_contact, invitee_profile_id, invitee_role
        ) values (
          new.id,
          invite ->> 'name',
          nullif(invite ->> 'contact', ''),
          matched_profile_id,
          'artista'
        );
      end loop;
    end if;

    insert into public.subscriptions (profile_id, role, status)
    values (new.id, 'booker', 'active');
  else
    insert into public.agency_profiles (profile_id, agency_name, roster, agentes, mercado)
    values (
      new.id,
      coalesce(meta ->> 'full_name', ''),
      meta ->> 'roster',
      meta ->> 'agentes',
      meta ->> 'mercado'
    );
  end if;

  return new;
end;
$$;

comment on function public.handle_new_user() is 'Cria profile + profile_roles + extensão de papel + subscription no signUp. Exige meta->>''termsAccepted''=''true'' (aceite dos Termos de Uso + Política de Privacidade) desde 0132 — ausente ou diferente de ''true'' aborta a conta inteira. A partir de 06/10/2026: cadastro role=booker exige invites pendente/válido/não reclamado com invitee_role=booker — reclamado via UPDATE...RETURNING atômico (concorrência de 2 tentativas pro mesmo token resolvida pela trava de linha do UPDATE), qualquer falha aborta a transação inteira (nenhuma linha gravada). Artista mantém o vínculo best-effort original, nunca bloqueia.';
