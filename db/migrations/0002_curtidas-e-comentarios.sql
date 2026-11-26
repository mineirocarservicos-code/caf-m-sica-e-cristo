-- Curtidas ("cafés") e comentários nas músicas.
-- Aplicado pelo botão "Atualizar banco" do painel. Pode rodar mais de uma vez.
--
-- Os visitantes não precisam de conta: cada navegador recebe um código aleatório
-- (visitor_id) guardado no próprio aparelho, usado para lembrar quem já curtiu.

-- ============ Curtidas ============
create table if not exists public.song_likes (
  song_id uuid not null references public.songs (id) on delete cascade,
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  created_at timestamptz not null default now(),
  primary key (song_id, visitor_id)
);
alter table public.song_likes enable row level security;
-- Ninguém lê nem grava direto na tabela; tudo passa pelas funções abaixo.
drop policy if exists "admin le curtidas" on public.song_likes;
create policy "admin le curtidas" on public.song_likes for select using (public.is_admin());

-- Total de curtidas e se este visitante já curtiu
create or replace function public.song_like_info(p_song_id uuid, p_visitor_id text)
returns table (likes bigint, liked boolean)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*) from public.song_likes where song_id = p_song_id),
    exists (
      select 1 from public.song_likes
      where song_id = p_song_id and visitor_id = p_visitor_id
    );
$$;

-- Curtir / descurtir (alterna) e devolve a situação nova
create or replace function public.toggle_song_like(p_song_id uuid, p_visitor_id text)
returns table (likes bigint, liked boolean)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_visitor_id is null or char_length(p_visitor_id) not between 8 and 64 then
    raise exception 'visitante inválido';
  end if;
  if not exists (select 1 from public.songs where id = p_song_id and is_published) then
    raise exception 'música não encontrada';
  end if;
  if exists (
    select 1 from public.song_likes where song_id = p_song_id and visitor_id = p_visitor_id
  ) then
    delete from public.song_likes where song_id = p_song_id and visitor_id = p_visitor_id;
  else
    insert into public.song_likes (song_id, visitor_id) values (p_song_id, p_visitor_id);
  end if;
  return query select * from public.song_like_info(p_song_id, p_visitor_id);
end;
$$;

grant execute on function public.song_like_info(uuid, text) to anon, authenticated;
grant execute on function public.toggle_song_like(uuid, text) to anon, authenticated;

-- ============ Comentários ============
create table if not exists public.song_comments (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  author_name text not null check (char_length(btrim(author_name)) between 1 and 60),
  message text not null check (char_length(btrim(message)) between 1 and 600),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists song_comments_song_idx on public.song_comments (song_id, created_at desc);
alter table public.song_comments enable row level security;

drop policy if exists "publico le comentarios visiveis" on public.song_comments;
create policy "publico le comentarios visiveis" on public.song_comments
  for select using (is_visible or public.is_admin());

-- Qualquer visitante comenta em música publicada (o comentário já nasce visível)
drop policy if exists "publico comenta" on public.song_comments;
create policy "publico comenta" on public.song_comments
  for insert with check (
    is_visible
    and exists (select 1 from public.songs s where s.id = song_id and s.is_published)
  );

drop policy if exists "admin edita comentarios" on public.song_comments;
create policy "admin edita comentarios" on public.song_comments
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin exclui comentarios" on public.song_comments;
create policy "admin exclui comentarios" on public.song_comments
  for delete using (public.is_admin());

-- Contagem de comentários visíveis por música
create or replace function public.song_comment_count(p_song_id uuid)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select count(*) from public.song_comments where song_id = p_song_id and is_visible;
$$;
grant execute on function public.song_comment_count(uuid) to anon, authenticated;
