-- Lembrete de hora em hora do devocional: liga o aparelho (push) à conta e guarda o que já foi enviado.
alter table public.push_subscriptions add column if not exists user_id uuid;
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

create table if not exists public.push_reminders (
  user_id uuid not null,
  day date not null,
  hour smallint not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, day, hour)
);
alter table public.push_reminders enable row level security;
-- sem políticas: só o servidor (service_role) lê e grava

-- Relógio de verdade: chama o site de hora em hora (se o banco permitir). Se não permitir, segue sem erro:
-- o envio também é disparado a cada visita ao site.
do $$
declare u text;
begin
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  select coalesce(nullif(value->>'site_url', ''), 'https://oi-daniel-creative-welcome.lovable.app') into u
    from public.site_settings where key = 'site';
  u := rtrim(coalesce(u, 'https://oi-daniel-creative-welcome.lovable.app'), '/') || '/api/push-cron';
  perform cron.schedule(
    'push-lembrete-devocional',
    '2 * * * *',
    format('select net.http_post(url := %L, headers := %L::jsonb, body := %L::jsonb)', u, '{"content-type":"application/json"}', '{}')
  );
exception when others then
  raise notice 'Relógio automático não instalado: %', sqlerrm;
end $$;
