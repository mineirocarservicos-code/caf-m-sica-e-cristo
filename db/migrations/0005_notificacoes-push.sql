-- Notificações push (aparelhos inscritos, mensagens enviadas/agendadas e chaves)

-- Aparelhos que aceitaram receber notificações
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_success_at timestamptz
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "admin le inscricoes" on public.push_subscriptions;
create policy "admin le inscricoes" on public.push_subscriptions for select using (public.is_admin());
grant select on public.push_subscriptions to authenticated;
grant all on public.push_subscriptions to service_role;

-- Mensagens: enviadas na hora, agendadas ou automáticas (versículo do dia)
create table if not exists public.push_messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'manual' check (kind in ('manual', 'daily')),
  title text not null,
  body text not null default '',
  url text not null default '/',
  send_at timestamptz not null default now(),
  status text not null default 'scheduled' check (status in ('scheduled', 'sending', 'sent', 'failed', 'canceled')),
  sent_at timestamptz,
  sent_count integer not null default 0,
  failed_count integer not null default 0,
  daily_key text unique,
  created_at timestamptz not null default now()
);
create index if not exists push_messages_due_idx on public.push_messages (status, send_at);
alter table public.push_messages enable row level security;
drop policy if exists "admin gerencia mensagens push" on public.push_messages;
create policy "admin gerencia mensagens push" on public.push_messages
  for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.push_messages to authenticated;
grant all on public.push_messages to service_role;

-- Chaves internas do site (só o servidor acessa)
create table if not exists public.app_secrets (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now()
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
grant all on public.app_secrets to service_role;
