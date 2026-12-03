-- Seções dos livros (Biblioteca, Kids, Atividades para imprimir…) e
-- playlists criadas pelos leitores (plano Pro). Pode rodar mais de uma vez.

-- Administrador também conta como Pro (para testar tudo)
create or replace function public.is_pro()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.my_plan() = 'pro' or public.is_admin();
$$;
grant execute on function public.is_pro() to authenticated;

-- ============ Seções dos livros ============
create table if not exists public.book_sections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.book_sections enable row level security;

drop policy if exists "publico le secoes" on public.book_sections;
create policy "publico le secoes" on public.book_sections for select using (true);
drop policy if exists "admin gerencia secoes" on public.book_sections;
create policy "admin gerencia secoes" on public.book_sections
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.book_sections to anon, authenticated;
grant insert, update, delete on public.book_sections to authenticated;
grant all on public.book_sections to service_role;

insert into public.book_sections (slug, title, sort_order) values
  ('biblioteca', 'Biblioteca', 1),
  ('kids', 'Kids', 2),
  ('atividades-para-imprimir', 'Atividades para imprimir', 3)
on conflict (slug) do nothing;

alter table public.books add column if not exists section_id uuid
  references public.book_sections (id) on delete set null;

-- os livros que já existem ficam na Biblioteca
update public.books
set section_id = (select id from public.book_sections where slug = 'biblioteca')
where section_id is null;

-- ============ Playlists dos leitores ============
create table if not exists public.user_playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now()
);
create index if not exists user_playlists_user_idx on public.user_playlists (user_id, created_at);
alter table public.user_playlists enable row level security;

drop policy if exists "playlist le a propria" on public.user_playlists;
create policy "playlist le a propria" on public.user_playlists
  for select using (user_id = auth.uid());
-- só o plano Pro cria playlists
drop policy if exists "playlist cria a propria" on public.user_playlists;
create policy "playlist cria a propria" on public.user_playlists
  for insert with check (user_id = auth.uid() and public.is_pro());
drop policy if exists "playlist edita a propria" on public.user_playlists;
create policy "playlist edita a propria" on public.user_playlists
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "playlist exclui a propria" on public.user_playlists;
create policy "playlist exclui a propria" on public.user_playlists
  for delete using (user_id = auth.uid());

create table if not exists public.user_playlist_songs (
  playlist_id uuid not null references public.user_playlists (id) on delete cascade,
  song_id uuid not null references public.songs (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (playlist_id, song_id)
);
alter table public.user_playlist_songs enable row level security;

drop policy if exists "itens leem a propria" on public.user_playlist_songs;
create policy "itens leem a propria" on public.user_playlist_songs
  for select using (
    exists (select 1 from public.user_playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );
drop policy if exists "itens criam na propria" on public.user_playlist_songs;
create policy "itens criam na propria" on public.user_playlist_songs
  for insert with check (
    public.is_pro()
    and exists (select 1 from public.user_playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );
drop policy if exists "itens excluem da propria" on public.user_playlist_songs;
create policy "itens excluem da propria" on public.user_playlist_songs
  for delete using (
    exists (select 1 from public.user_playlists p where p.id = playlist_id and p.user_id = auth.uid())
  );

grant select, insert, update, delete on public.user_playlists to authenticated;
grant select, insert, delete on public.user_playlist_songs to authenticated;
grant all on public.user_playlists to service_role;
grant all on public.user_playlist_songs to service_role;
