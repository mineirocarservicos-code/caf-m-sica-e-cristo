-- Categorias do perfil (música, livro e temas) cadastradas pelo administrador. Pode rodar mais de uma vez.
create table if not exists public.profile_options (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('music', 'book', 'theme')),
  label text not null check (char_length(label) between 1 and 40),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (kind, label)
);
alter table public.profile_options enable row level security;

drop policy if exists "publico le categorias do perfil" on public.profile_options;
create policy "publico le categorias do perfil" on public.profile_options for select using (true);
drop policy if exists "admin gerencia categorias do perfil" on public.profile_options;
create policy "admin gerencia categorias do perfil" on public.profile_options
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.profile_options to anon, authenticated;
grant insert, update, delete on public.profile_options to authenticated;
grant all on public.profile_options to service_role;

insert into public.profile_options (kind, label, sort_order) values
  ('music', 'Louvor', 1), ('music', 'Adoração', 2), ('music', 'Gospel', 3), ('music', 'Ministração', 4),
  ('music', 'Hinos', 5), ('music', 'Pop', 6), ('music', 'Rock', 7), ('music', 'MPB', 8),
  ('music', 'Sertanejo', 9), ('music', 'Samba', 10), ('music', 'Pagode', 11), ('music', 'Forró', 12),
  ('music', 'Instrumental', 13),
  ('book', 'Devocional', 1), ('book', 'Histórias', 2), ('book', 'Aventura', 3), ('book', 'Autoajuda', 4),
  ('book', 'Cura', 5), ('book', 'Poemas', 6), ('book', 'Infantil', 7), ('book', 'Estudo bíblico', 8),
  ('book', 'Testemunhos', 9),
  ('theme', 'Fé', 1), ('theme', 'Cura', 2), ('theme', 'Família', 3), ('theme', 'Esperança', 4),
  ('theme', 'Gratidão', 5), ('theme', 'Oração', 6), ('theme', 'Superação', 7), ('theme', 'Amor de Deus', 8)
on conflict (kind, label) do nothing;
