-- Cantor (intérprete) e compositor de cada música
alter table public.songs add column if not exists artist text;
alter table public.songs add column if not exists composer text;
