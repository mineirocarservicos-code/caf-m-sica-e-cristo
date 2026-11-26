-- Café, Música e Cristo — estrutura inicial do banco
-- Para aplicar: peça ao Lovable "Execute no banco do Lovable Cloud o SQL do arquivo db/01-estrutura-inicial.sql"

-- ============ Papéis (admin) ============
create type public.app_role as enum ('admin');

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- Diz se já existe algum admin (usado na tela de login para mostrar "criar conta")
create or replace function public.has_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where role = 'admin');
$$;
grant execute on function public.has_admin() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- O primeiro usuário cadastrado vira admin automaticamente
create or replace function public.handle_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created_first_admin
  after insert on auth.users
  for each row execute function public.handle_first_admin();

create policy "admin le papeis" on public.user_roles
  for select using (public.is_admin() or user_id = auth.uid());

-- ============ Utilitário updated_at ============
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============ Músicas ============
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  audio_path text,
  cover_path text,
  lyrics text,
  chapter_number integer,
  description text,
  duration_seconds integer,
  is_featured boolean not null default false,
  featured_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger songs_updated_at before update on public.songs
  for each row execute function public.set_updated_at();
alter table public.songs enable row level security;

create policy "publico le musicas publicadas" on public.songs
  for select using (is_published or public.is_admin());
create policy "admin insere musicas" on public.songs
  for insert with check (public.is_admin());
create policy "admin edita musicas" on public.songs
  for update using (public.is_admin()) with check (public.is_admin());
create policy "admin exclui musicas" on public.songs
  for delete using (public.is_admin());

-- ============ Redirecionamento de links antigos ============
create table public.slug_redirects (
  old_slug text primary key,
  song_id uuid not null references public.songs (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.slug_redirects enable row level security;
create policy "publico le redirecionamentos" on public.slug_redirects
  for select using (true);
create policy "admin gerencia redirecionamentos" on public.slug_redirects
  for all using (public.is_admin()) with check (public.is_admin());

-- Se o slug de uma música mudar, o antigo continua funcionando
create or replace function public.keep_old_slug()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.slug is distinct from old.slug then
    insert into public.slug_redirects (old_slug, song_id)
    values (old.slug, old.id)
    on conflict (old_slug) do update set song_id = excluded.song_id;
    delete from public.slug_redirects where old_slug = new.slug;
  end if;
  return new;
end;
$$;
create trigger songs_keep_old_slug before update of slug on public.songs
  for each row execute function public.keep_old_slug();

-- ============ Playlists ============
create table public.playlists (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  cover_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger playlists_updated_at before update on public.playlists
  for each row execute function public.set_updated_at();
alter table public.playlists enable row level security;

create policy "publico le playlists publicadas" on public.playlists
  for select using (is_published or public.is_admin());
create policy "admin gerencia playlists" on public.playlists
  for all using (public.is_admin()) with check (public.is_admin());

create table public.playlist_songs (
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  song_id uuid not null references public.songs (id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, song_id)
);
alter table public.playlist_songs enable row level security;

create policy "publico le itens de playlists publicadas" on public.playlist_songs
  for select using (
    public.is_admin() or exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.is_published
    )
  );
create policy "admin gerencia itens de playlists" on public.playlist_songs
  for all using (public.is_admin()) with check (public.is_admin());

-- ============ Reproduções ============
create table public.plays (
  id bigint generated always as identity primary key,
  song_id uuid not null references public.songs (id) on delete cascade,
  played_at timestamptz not null default now()
);
alter table public.plays enable row level security;
create policy "qualquer um registra reproducao" on public.plays
  for insert with check (true);
create policy "admin le reproducoes" on public.plays
  for select using (public.is_admin());

create index plays_song_id_idx on public.plays (song_id);
create index playlist_songs_position_idx on public.playlist_songs (playlist_id, position);

-- ============ Armazenamento (MP3 e capas) ============
insert into storage.buckets (id, name, public)
values ('audio', 'audio', true), ('covers', 'covers', true)
on conflict (id) do nothing;

create policy "publico le audio e capas" on storage.objects
  for select using (bucket_id in ('audio', 'covers'));
create policy "admin envia arquivos" on storage.objects
  for insert with check (bucket_id in ('audio', 'covers') and public.is_admin());
create policy "admin troca arquivos" on storage.objects
  for update using (bucket_id in ('audio', 'covers') and public.is_admin());
create policy "admin exclui arquivos" on storage.objects
  for delete using (bucket_id in ('audio', 'covers') and public.is_admin());

-- ============ Banners da página inicial ============
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_path text,
  button_label text,
  link_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger banners_updated_at before update on public.banners
  for each row execute function public.set_updated_at();
alter table public.banners enable row level security;
create policy "publico le banners ativos" on public.banners
  for select using (is_active or public.is_admin());
create policy "admin gerencia banners" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

-- ============ Já preparado para o futuro ============
-- (Devocional, Blog, Podcast e Loja) — assim não é preciso mexer no banco depois.

create table public.devotionals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  verse_text text,
  verse_reference text,
  body text,
  song_id uuid references public.songs (id) on delete set null,
  cover_path text,
  publish_date date not null default current_date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body text,
  cover_path text,
  tags text[] not null default '{}',
  published_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.podcast_episodes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  audio_path text,
  cover_path text,
  duration_seconds integer,
  episode_number integer,
  song_id uuid references public.songs (id) on delete set null,
  published_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  price_cents integer,
  image_paths text[] not null default '{}',
  buy_url text,
  stock integer,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['devotionals', 'posts', 'podcast_episodes', 'products'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_updated_at', t);
    execute format(
      'create policy %I on public.%I for select using (is_published or public.is_admin())',
      'publico le ' || t, t);
    execute format(
      'create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())',
      'admin gerencia ' || t, t);
  end loop;
end $$;

-- Arquivos de mídia extra (fotos do blog, loja, banners já usam o bucket "covers")
