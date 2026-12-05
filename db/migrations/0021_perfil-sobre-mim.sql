-- Perfil: campo "Sobre mim" (descrição curta). Pode rodar mais de uma vez.
alter table public.profiles add column if not exists bio text
  check (bio is null or char_length(bio) <= 300);
grant insert (bio) on public.profiles to authenticated;
grant update (bio) on public.profiles to authenticated;
