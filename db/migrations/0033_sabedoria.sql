-- Devocional do dia + quiz + ranking "Sabedoria".
-- Uma linha por pergunta respondida (q = 0..2), por leitura do devocional (q = -1) e por bônus de acertar tudo (q = -2).
-- Só o servidor escreve; a primeira resposta de cada dia vale (não dá para refazer).
create table if not exists public.wisdom_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  q smallint not null,
  choice smallint,
  correct boolean,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, day, q)
);
create index if not exists wisdom_log_day_idx on public.wisdom_log (day);
alter table public.wisdom_log enable row level security;
revoke all on public.wisdom_log from anon, authenticated;
grant all on public.wisdom_log to service_role;
