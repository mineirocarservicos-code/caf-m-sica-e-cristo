-- Café, Música e Cristo — estrutura inicial do banco
-- Adaptado apenas para execução no Lovable Cloud: permissões explícitas;
-- buckets criados pela API de armazenamento; categorias inseridas separadamente.
create type public.app_role as enum ('admin');
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;
create or replace function public.has_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where role = 'admin');
$$;
grant execute on function public.has_admin() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
create or replace function public.handle_first_admin()
returns trigger language plpgsql security definer set search_path = public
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
create or replace function public.set_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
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
grant select, insert, update, delete on public.songs to authenticated;
grant select on public.songs to anon;
grant all on public.songs to service_role;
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
create table public.slug_redirects (
  old_slug text primary key,
  song_id uuid not null references public.songs (id) on delete cascade,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.slug_redirects to authenticated;
grant select on public.slug_redirects to anon;
grant all on public.slug_redirects to service_role;
alter table public.slug_redirects enable row level security;
create policy "publico le redirecionamentos" on public.slug_redirects
  for select using (true);
create policy "admin gerencia redirecionamentos" on public.slug_redirects
  for all using (public.is_admin()) with check (public.is_admin());
create or replace function public.keep_old_slug()
returns trigger language plpgsql security definer set search_path = public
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
grant select, insert, update, delete on public.playlists to authenticated;
grant select on public.playlists to anon;
grant all on public.playlists to service_role;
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
grant select, insert, update, delete on public.playlist_songs to authenticated;
grant select on public.playlist_songs to anon;
grant all on public.playlist_songs to service_role;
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
create table public.plays (
  id bigint generated always as identity primary key,
  song_id uuid not null references public.songs (id) on delete cascade,
  played_at timestamptz not null default now()
);
grant select, insert on public.plays to authenticated;
grant insert on public.plays to anon;
grant all on public.plays to service_role;
grant usage, select on sequence public.plays_id_seq to anon, authenticated;
grant all on sequence public.plays_id_seq to service_role;
alter table public.plays enable row level security;
create policy "qualquer um registra reproducao" on public.plays
  for insert with check (true);
create policy "admin le reproducoes" on public.plays
  for select using (public.is_admin());
create index plays_song_id_idx on public.plays (song_id);
create index playlist_songs_position_idx on public.playlist_songs (playlist_id, position);
create policy "publico le audio e capas" on storage.objects
  for select using (bucket_id in ('audio', 'covers'));
create policy "admin envia arquivos" on storage.objects
  for insert with check (bucket_id in ('audio', 'covers') and public.is_admin());
create policy "admin troca arquivos" on storage.objects
  for update using (bucket_id in ('audio', 'covers') and public.is_admin());
create policy "admin exclui arquivos" on storage.objects
  for delete using (bucket_id in ('audio', 'covers') and public.is_admin());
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
grant select, insert, update, delete on public.banners to authenticated;
grant select on public.banners to anon;
grant all on public.banners to service_role;
create trigger banners_updated_at before update on public.banners
  for each row execute function public.set_updated_at();
alter table public.banners enable row level security;
create policy "publico le banners ativos" on public.banners
  for select using (is_active or public.is_admin());
create policy "admin gerencia banners" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());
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
grant select, insert, update, delete on public.devotionals to authenticated;
grant select on public.devotionals to anon;
grant all on public.devotionals to service_role;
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
grant select, insert, update, delete on public.posts to authenticated;
grant select on public.posts to anon;
grant all on public.posts to service_role;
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
grant select, insert, update, delete on public.podcast_episodes to authenticated;
grant select on public.podcast_episodes to anon;
grant all on public.podcast_episodes to service_role;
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
grant select, insert, update, delete on public.products to authenticated;
grant select on public.products to anon;
grant all on public.products to service_role;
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
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('music', 'product', 'post')),
  slug text not null,
  name text not null,
  description text,
  color text,
  cover_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);
grant select, insert, update, delete on public.categories to authenticated;
grant select on public.categories to anon;
grant all on public.categories to service_role;
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
alter table public.categories enable row level security;
create policy "publico le categorias" on public.categories for select using (true);
create policy "admin gerencia categorias" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());
create table public.song_categories (
  song_id uuid not null references public.songs (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (song_id, category_id)
);
grant select, insert, update, delete on public.song_categories to authenticated;
grant select on public.song_categories to anon;
grant all on public.song_categories to service_role;
alter table public.song_categories enable row level security;
create policy "publico le categorias das musicas" on public.song_categories for select using (true);
create policy "admin gerencia categorias das musicas" on public.song_categories
  for all using (public.is_admin()) with check (public.is_admin());
alter table public.products add column category_id uuid references public.categories (id) on delete set null;
alter table public.posts add column category_id uuid references public.categories (id) on delete set null;
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.site_settings to authenticated;
grant select on public.site_settings to anon;
grant all on public.site_settings to service_role;
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();
alter table public.site_settings enable row level security;
create policy "publico le configuracoes" on public.site_settings for select using (true);
create policy "admin gerencia configuracoes" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());