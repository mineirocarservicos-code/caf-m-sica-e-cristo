-- Credencial automática: gostos em múltipla escolha e histórico de leitura. Pode rodar mais de uma vez.
alter table public.profiles add column if not exists music_styles text[] not null default '{}';
alter table public.profiles add column if not exists book_styles text[] not null default '{}';
grant insert (music_styles, book_styles) on public.profiles to authenticated;
grant update (music_styles, book_styles) on public.profiles to authenticated;

-- Quais livros a pessoa abriu e quais terminou
create table if not exists public.book_reads (
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  opened_at timestamptz not null default now(),
  finished_at timestamptz,
  primary key (user_id, book_id)
);
alter table public.book_reads enable row level security;
drop policy if exists "leitura do proprio" on public.book_reads;
create policy "leitura do proprio" on public.book_reads
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.book_reads to authenticated;
grant all on public.book_reads to service_role;
