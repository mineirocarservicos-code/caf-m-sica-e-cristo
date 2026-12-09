-- Postagem automática: registro de cada postagem (evita postar duas vezes). Pode rodar mais de uma vez.
create table if not exists public.auto_post_log (
  slot text primary key,
  status text not null default 'rodando',
  attempts integer not null default 0,
  kind text,
  media_id text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.auto_post_log enable row level security;
revoke all on public.auto_post_log from anon, authenticated;
grant all on public.auto_post_log to service_role;
