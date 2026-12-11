-- Contagem de acessos únicos: um registro por aparelho (código anônimo guardado no próprio aparelho).
-- Não guarda IP nem dados pessoais. Pode rodar mais de uma vez.
create table if not exists public.visitors (
  id uuid primary key,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  visits integer not null default 1,
  device text not null default 'mobile',
  country text,
  is_admin boolean not null default false
);
create index if not exists visitors_last_seen_idx on public.visitors (last_seen);
create index if not exists visitors_first_seen_idx on public.visitors (first_seen);
alter table public.visitors enable row level security;
revoke all on public.visitors from anon, authenticated;
grant all on public.visitors to service_role;
