-- Aviso de novo cadastro: aparelhos do administrador e controle para não avisar duas vezes. Pode rodar mais de uma vez.
alter table public.push_subscriptions add column if not exists admin_alert boolean not null default false;

create table if not exists public.signup_alerts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.signup_alerts enable row level security;
revoke all on public.signup_alerts from anon, authenticated;
grant all on public.signup_alerts to service_role;
