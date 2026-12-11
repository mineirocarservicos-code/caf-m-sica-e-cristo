-- Estado e cidade aproximados de cada aparelho (pelo IP, no momento do acesso). O IP em si NÃO é guardado.
alter table public.visitors add column if not exists region text;
alter table public.visitors add column if not exists city text;
create index if not exists visitors_region_idx on public.visitors (region);
