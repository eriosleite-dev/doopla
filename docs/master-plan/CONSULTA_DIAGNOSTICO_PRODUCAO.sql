-- ============================================================================
-- Diagnóstico read-only do Supabase de produção — Doopla
-- Pedido explícito da fundadora (02/12/2026, revisão com ChatGPT, item 6):
-- "não quero depender da minha memória sobre quais arquivos SQL executei
-- anteriormente".
--
-- SÓ SELECT. Nenhuma linha deste arquivo cria, altera ou apaga nada —
-- nenhuma migration, nenhuma mudança de dado, nenhuma ativação de flag.
-- Seguro rodar em produção a qualquer momento, quantas vezes quiser.
--
-- ACHADO IMPORTANTE descoberto ao escrever esta consulta: este projeto
-- NUNCA usou rastreamento formal de migrations (confirmado pelo próprio
-- comentário de supabase/migrations/0103_catchup_missing_production_objects.sql
-- — "supabase_migrations.schema_migrations não existe em produção"; toda
-- aplicação sempre foi manual, uma de cada vez, via SQL Editor). Isso já
-- causou pelo menos um bug real em produção antes (migration 0080 nunca
-- tinha rodado, embora o código já dependesse dela há semanas). Por isso,
-- esta consulta não pergunta "quais migrations rodaram" (não há onde
-- perguntar isso) — ela verifica diretamente se as TABELAS/COLUNAS/FUNÇÕES/
-- FLAGS que as migrations mais recentes e mais relevantes deveriam ter
-- criado realmente existem, o que é uma resposta mais confiável.
--
-- Como usar: copie o arquivo inteiro, cole no SQL Editor do Supabase
-- (projeto de produção) e rode. Cada bloco é independente — se preferir,
-- rode um de cada vez. Me mande o resultado (print ou copiar/colar) e eu
-- interpreto.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Tabelas específicas citadas no Checkpoint 0 — existem em produção?
-- ----------------------------------------------------------------------------
select
  t.table_name,
  case when t.table_name is not null then 'existe' else 'NÃO EXISTE' end as status
from (values
  ('professional_contact_memories'),   -- ADR 0004 Rodada 3 (migration 0115)
  ('whatsapp_outreach_authorization'),  -- ADR 0004 Rodada 5 (migration 0116)
  ('whatsapp_outreach_blocklist'),      -- ADR 0004 Rodada 5 (migration 0116)
  ('professional_memories'),            -- ADR 0012 (migration 0119)
  ('app_settings'),                     -- flags gerais (migration 0099)
  ('booking_preview_profiles'),         -- catálogo demo de /encontrar (migration 0133)
  ('clients')                           -- CRM da seção 11 do Master Plan — não deveria existir ainda
) as expected(name)
left join information_schema.tables t
  on t.table_schema = 'public' and t.table_name = expected.name;


-- ----------------------------------------------------------------------------
-- 2) Colunas específicas — existem nas tabelas certas?
-- ----------------------------------------------------------------------------
select
  expected.table_name,
  expected.column_name,
  case when c.column_name is not null then 'existe' else 'NÃO EXISTE' end as status
from (values
  ('professional_memories', 'subject_key'),   -- ADR 0012, task #76 (migrations 0126/0127)
  ('artist_profiles', 'what_you_do'),         -- migration 0080/0103
  ('artist_profiles', 'where_you_serve'),     -- migration 0080/0103
  ('bookings', 'contract_url'),               -- migration 0013/0103
  ('artist_profiles', 'discovery_enabled')    -- migration 0133, opt-in de descoberta pública
) as expected(table_name, column_name)
left join information_schema.columns c
  on c.table_schema = 'public'
 and c.table_name = expected.table_name
 and c.column_name = expected.column_name;


-- ----------------------------------------------------------------------------
-- 3) Funções (RPCs) específicas — existem?
-- ----------------------------------------------------------------------------
select
  expected.routine_name,
  case when r.routine_name is not null then 'existe' else 'NÃO EXISTE' end as status
from (values
  ('get_most_recent_proposed_memory'),             -- ADR 0012, task #72 (migration 0125)
  ('create_or_update_professional_contact_memory'),-- ADR 0004 Rodada 3 (migration 0115)
  ('find_professional_contact_memories_by_name'),  -- ADR 0004 Rodada 3 (migration 0115)
  ('delete_professional_contact_memory'),          -- ADR 0004 Rodada 3 (migration 0115)
  ('search_booking_preview'),                      -- /encontrar demo (migration 0133)
  ('enforce_artist_booking_monthly_limit')          -- limite do plano Básico (migration 0073/0074/0103)
) as expected(name)
left join information_schema.routines r
  on r.routine_schema = 'public' and r.routine_name = expected.name;


-- ----------------------------------------------------------------------------
-- 4) Valor REAL, agora, de cada flag conhecida em app_settings
--    (todas nasceram com um valor padrão numa migration — isto mostra se
--    alguém já mudou manualmente desde então)
-- ----------------------------------------------------------------------------
select
  expected.key as flag,
  s.value as valor_atual,
  expected.valor_padrao_na_migration,
  case
    when s.key is null then 'LINHA NÃO EXISTE — app_settings pode não ter sido populada, ou a tabela em si não existe'
    when s.value = expected.valor_padrao_na_migration then 'ainda no padrão'
    else 'JÁ FOI ALTERADA MANUALMENTE'
  end as observacao
from (values
  ('billing_enabled', 'false'),
  ('delegated_contact_enabled', 'false'),
  ('professional_memory_confirmation_enabled', 'false'),
  ('professional_self_auto_reply_enabled', 'true')
) as expected(key, valor_padrao_na_migration)
left join public.app_settings s on s.key = expected.key;


-- ----------------------------------------------------------------------------
-- 5) Contagem de linhas nas tabelas novas — existe só o schema, ou já tem
--    uso real? (0 linhas = nunca foi usada em produção, mesmo que exista)
-- ----------------------------------------------------------------------------
select 'professional_contact_memories' as tabela, count(*) as linhas from public.professional_contact_memories
union all
select 'professional_memories', count(*) from public.professional_memories
union all
select 'whatsapp_outreach_authorization', count(*) from public.whatsapp_outreach_authorization
union all
select 'whatsapp_outreach_blocklist', count(*) from public.whatsapp_outreach_blocklist
union all
select 'booking_preview_profiles', count(*) from public.booking_preview_profiles;
-- Se uma tabela da lista acima não existir, remova a linha dela deste
-- bloco (senão a consulta inteira falha) — use o resultado do bloco 1
-- pra saber quais remover.


-- ----------------------------------------------------------------------------
-- 6) Maior número de migration "reconhecível" pelo schema real — checagem
--    aproximada de até onde a produção avançou, olhando os objetos mais
--    recentes do Checkpoint 0 (0133-0138, o catálogo demo de /encontrar
--    desta sessão). NÃO é uma lista de migrations aplicadas (não existe
--    tal lista, ver nota no topo) — é só "esses objetos específicos têm
--    a forma mais recente, ou ainda a mais antiga?"
-- ----------------------------------------------------------------------------
select
  column_name,
  case when column_name is not null then 'existe (consistente com migration 0135+)' else 'NÃO EXISTE (produção pode estar antes da 0135)' end as status
from information_schema.columns
where table_schema = 'public'
  and table_name = 'booking_preview_profiles'
  and column_name in ('city', 'style_tags', 'review_count');
