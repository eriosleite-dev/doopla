-- Doopla — Beta "Busca, perfis e booking": cidade + estilos/
-- especialidades no catálogo demonstrativo (/encontrar). Achado da
-- fundadora revisando a referência de Bumble/Raya/Pinterest
-- (01/12/2026): o card e o filtro avançado precisam de "categoria ·
-- estilo · cidade" — ilustrativo, parte do mesmo catálogo fictício
-- (migrations 0133/0134), nunca dado real de artista.

alter table public.booking_preview_profiles
  add column city text,
  add column style_tags text[] not null default '{}';

comment on column public.booking_preview_profiles.city is 'Cidade ilustrativa exibida no card/filtro do beta de busca (/encontrar) — parte do catálogo fictício, nunca a cidade real de um artista.';
comment on column public.booking_preview_profiles.style_tags is 'Estilos/especialidades ilustrativos (ex.: House, Disco) usados no filtro "Estilos e especialidades" do beta — nunca uma taxonomia real de especialidades (essa ainda não existe na plataforma).';

-- search_booking_preview (`returns setof public.booking_preview_profiles`,
-- `select bp.*`) já devolve as colunas novas sem precisar recriar a
-- function.

update public.booking_preview_profiles set city = 'São Paulo, SP', style_tags = array['House','Disco']           where name = 'Sala 04';
update public.booking_preview_profiles set city = 'Rio de Janeiro, RJ', style_tags = array['Techno','Electro']   where name = 'Pulso Baixo';
update public.booking_preview_profiles set city = 'São Paulo, SP', style_tags = array['Casamento','Editorial']   where name = 'Luz Aberta';
update public.booking_preview_profiles set city = 'Belo Horizonte, MG', style_tags = array['Noivas','Beleza']    where name = 'Traço Fino';
update public.booking_preview_profiles set city = 'São Paulo, SP', style_tags = array['MPB','Soul']              where name = 'Canto Leste';
