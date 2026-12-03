-- Contas de leitores, planos (grátis / Pro), favoritos, marcador de página
-- e comentários só para quem tem conta. Pode rodar mais de uma vez.

-- ============ Perfis ============
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text not null default '' check (char_length(name) <= 60),
  -- foto pequena (miniatura) guardada junto do perfil
  photo text check (photo is null or char_length(photo) <= 60000),
  interests text[] not null default '{}',
  city text check (city is null or char_length(city) <= 80),
  state text check (state is null or char_length(state) <= 40),
  birthday date,
  whatsapp text check (whatsapp is null or char_length(whatsapp) <= 30),
  plan text not null default 'free' check (plan in ('free', 'pro')),
  plan_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop policy if exists "perfil le o proprio" on public.profiles;
create policy "perfil le o proprio" on public.profiles
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "perfil cria o proprio" on public.profiles;
create policy "perfil cria o proprio" on public.profiles
  for insert with check (user_id = auth.uid());

drop policy if exists "perfil edita o proprio" on public.profiles;
create policy "perfil edita o proprio" on public.profiles
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- O plano nunca é alterado pelo próprio leitor: só estas colunas são liberadas.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (user_id, email, name, photo, interests, city, state, birthday, whatsapp)
  on public.profiles to authenticated;
grant update (email, name, photo, interests, city, state, birthday, whatsapp)
  on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- Plano de quem está logado: 'pro' (ativo) ou 'free'
create or replace function public.my_plan()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select case
       when p.plan = 'pro' and (p.plan_until is null or p.plan_until > now()) then 'pro'
       else 'free'
     end
     from public.profiles p where p.user_id = auth.uid()),
    'free'
  );
$$;
grant execute on function public.my_plan() to authenticated;

create or replace function public.is_pro()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.my_plan() = 'pro';
$$;
grant execute on function public.is_pro() to authenticated;

-- Só o administrador muda o plano de alguém (depois, o pagamento fará isso sozinho)
create or replace function public.admin_set_plan(p_user uuid, p_plan text, p_until timestamptz default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'sem permissão';
  end if;
  if p_plan not in ('free', 'pro') then
    raise exception 'plano inválido';
  end if;
  update public.profiles set plan = p_plan, plan_until = p_until where user_id = p_user;
end;
$$;
grant execute on function public.admin_set_plan(uuid, text, timestamptz) to authenticated;

-- ============ Livros: grátis ou só Pro ============
alter table public.books add column if not exists access text not null default 'free';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'books_access_check') then
    alter table public.books add constraint books_access_check check (access in ('free', 'pro'));
  end if;
end $$;

-- ============ Comentários só com conta ============
alter table public.song_comments add column if not exists user_id uuid references auth.users (id) on delete set null;
alter table public.song_comments add column if not exists author_photo text
  check (author_photo is null or char_length(author_photo) <= 60000);

drop policy if exists "publico comenta" on public.song_comments;
drop policy if exists "conta comenta" on public.song_comments;
create policy "conta comenta" on public.song_comments
  for insert with check (
    auth.uid() is not null
    and user_id = auth.uid()
    and is_visible
    and exists (select 1 from public.songs s where s.id = song_id and s.is_published)
  );
revoke insert on public.song_comments from anon;

drop policy if exists "autor exclui o proprio comentario" on public.song_comments;
create policy "autor exclui o proprio comentario" on public.song_comments
  for delete using (user_id = auth.uid());

-- ============ Favoritos ============
create table if not exists public.song_favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  song_id uuid not null references public.songs (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, song_id)
);
alter table public.song_favorites enable row level security;
drop policy if exists "favoritos do proprio" on public.song_favorites;
create policy "favoritos do proprio" on public.song_favorites
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.song_favorites to authenticated;
grant all on public.song_favorites to service_role;

-- ============ Marcador de página ============
create table if not exists public.book_bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  page integer not null check (page >= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);
alter table public.book_bookmarks enable row level security;
drop policy if exists "marcador do proprio" on public.book_bookmarks;
create policy "marcador do proprio" on public.book_bookmarks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.book_bookmarks to authenticated;
grant all on public.book_bookmarks to service_role;
