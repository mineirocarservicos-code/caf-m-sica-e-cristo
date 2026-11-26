-- Testes de configuração, somente leitura. Cada resultado deve ser true.
select '14 tabelas com RLS' as test,
  count(*) = 14 and bool_and(c.relrowsecurity) as passed
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
  and c.relname in ('songs', 'playlists', 'playlist_songs', 'plays',
    'banners', 'categories', 'products', 'devotionals', 'posts',
    'podcast_episodes', 'site_settings', 'song_categories',
    'slug_redirects', 'user_roles');

select 'visitante não gerencia papéis' as test,
  not has_table_privilege('anon', 'public.user_roles', 'SELECT')
  and not has_table_privilege('authenticated', 'public.user_roles', 'INSERT')
  and has_table_privilege('authenticated', 'public.user_roles', 'SELECT') as passed;

select 'visitante registra reproduções sem ler histórico' as test,
  has_table_privilege('anon', 'public.plays', 'INSERT')
  and has_sequence_privilege('anon', 'public.plays_id_seq', 'USAGE')
  and not has_table_privilege('anon', 'public.plays', 'SELECT') as passed;

select 'primeiro cadastro aciona atribuição de administrador' as test,
  count(*) = 1 as passed
from pg_trigger
where tgrelid = 'auth.users'::regclass
  and tgname = 'on_auth_user_created_first_admin'
  and tgfoid = 'public.handle_first_admin()'::regprocedure
  and tgenabled = 'O' and tgtype = 5;

select 'sete categorias iniciais' as test, count(*) = 7 as passed
from public.categories
where (kind, slug) in (
  ('music', 'adoracao'), ('music', 'louvor'),
  ('music', 'cura-e-restauracao'), ('music', 'testemunho'),
  ('product', 'livros'), ('product', 'canecas'), ('post', 'fe-e-vida'));

select 'audio e covers privados' as test,
  count(*) = 2 and coalesce(bool_and(not public), false) as passed
from storage.buckets where id in ('audio', 'covers');

select 'leitura de audio e covers para todos' as test,
  count(*) = 1 as passed
from pg_policies
where schemaname = 'storage' and tablename = 'objects' and cmd = 'SELECT'
  and roles = array['public']::name[]
  and qual = '(bucket_id = ANY (ARRAY[''audio''::text, ''covers''::text]))';

select 'envio de audio e covers somente para admin' as test,
  count(*) = 1 as passed
from pg_policies
where schemaname = 'storage' and tablename = 'objects' and cmd = 'INSERT'
  and with_check = '((bucket_id = ANY (ARRAY[''audio''::text, ''covers''::text])) AND is_admin())';

select 'troca de audio e covers somente para admin' as test,
  count(*) = 1 as passed
from pg_policies
where schemaname = 'storage' and tablename = 'objects' and cmd = 'UPDATE'
  and qual = '((bucket_id = ANY (ARRAY[''audio''::text, ''covers''::text])) AND is_admin())'
  and (with_check is null or with_check = qual);

select 'exclusão de audio e covers somente para admin' as test,
  count(*) = 1 as passed
from pg_policies
where schemaname = 'storage' and tablename = 'objects' and cmd = 'DELETE'
  and qual = '((bucket_id = ANY (ARRAY[''audio''::text, ''covers''::text])) AND is_admin())';