-- E-book: livros que o leitor folheia no site. O PDF é transformado em imagens
-- (uma por página) no painel; aqui fica só o cadastro e onde estão as páginas.
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  description text,
  page_count integer not null default 0,
  page_width integer,
  page_height integer,
  -- pasta das páginas no armazenamento "covers" (ex.: livros/<id>/<carimbo>), arquivos 001.jpg, 002.jpg…
  pages_dir text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.books enable row level security;

drop trigger if exists books_updated_at on public.books;
create trigger books_updated_at before update on public.books
  for each row execute function public.set_updated_at();

drop policy if exists "publico le books" on public.books;
create policy "publico le books" on public.books
  for select using (is_published or public.is_admin());

drop policy if exists "admin gerencia books" on public.books;
create policy "admin gerencia books" on public.books
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;
grant all on public.books to service_role;
