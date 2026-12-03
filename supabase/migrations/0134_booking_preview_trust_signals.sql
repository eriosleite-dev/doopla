-- Doopla — Beta "Busca, perfis e booking": selo de verificado + nota de
-- avaliação no catálogo demonstrativo (/encontrar). Achado da
-- fundadora revisando o preview (30/11/2026): o card precisava de mais
-- sinais de confiança, "como usa nos outros sites". Decisão explícita:
-- nenhum conceito de "artista Pro"/plano pago aqui — isso é uma
-- assinatura real, fora de escopo deste beta fictício — só um selo de
-- verificado (sim/não) + nota, os dois ilustrativos como o resto do
-- catálogo (migration 0133).

alter table public.booking_preview_profiles
  add column verified boolean not null default false,
  add column rating numeric(2,1),
  add column review_count integer;

comment on column public.booking_preview_profiles.verified is 'Selo de verificado no card do beta de busca (/encontrar) — ilustrativo, parte do catálogo fictício (nunca reflete verificação real de um artista).';
comment on column public.booking_preview_profiles.rating is 'Nota ilustrativa (0.0–5.0) exibida no card do beta — nunca uma avaliação real.';
comment on column public.booking_preview_profiles.review_count is 'Contagem ilustrativa de avaliações exibida junto à nota.';

-- search_booking_preview (`returns setof public.booking_preview_profiles`,
-- `select bp.*`) já devolve as colunas novas sem precisar recriar a
-- function — o tipo de retorno segue o tipo-linha da tabela.

update public.booking_preview_profiles set verified = true,  rating = 4.8, review_count = 132 where name = 'Sala 04';
update public.booking_preview_profiles set verified = false, rating = 4.6, review_count = 58  where name = 'Pulso Baixo';
update public.booking_preview_profiles set verified = true,  rating = 4.9, review_count = 214 where name = 'Luz Aberta';
update public.booking_preview_profiles set verified = true,  rating = 4.7, review_count = 97  where name = 'Traço Fino';
update public.booking_preview_profiles set verified = false, rating = 4.5, review_count = 41  where name = 'Canto Leste';
