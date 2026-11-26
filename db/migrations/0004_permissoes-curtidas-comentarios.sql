-- Permissões explícitas das tabelas de curtidas e comentários
-- (o Lovable Cloud não dá acesso automático a tabelas novas; a segurança
-- continua sendo feita pelas regras RLS da migração 0002).
grant select, insert on public.song_comments to anon, authenticated;
grant update, delete on public.song_comments to authenticated;
grant select on public.song_likes to authenticated;
grant all on public.song_comments to service_role;
grant all on public.song_likes to service_role;
