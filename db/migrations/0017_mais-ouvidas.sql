-- Top músicas mais ouvidas (público): devolve só o ranking, sem abrir a tabela de reproduções.
create or replace function public.top_songs(p_limit integer default 10)
returns table (song_id uuid, plays bigint)
language sql
stable
security definer
set search_path = public
as $$
  select p.song_id, count(*)::bigint as plays
  from public.plays p
  join public.songs s on s.id = p.song_id
  where s.is_published
  group by p.song_id
  order by count(*) desc, p.song_id
  limit greatest(1, least(coalesce(p_limit, 10), 50));
$$;
grant execute on function public.top_songs(integer) to anon, authenticated;
