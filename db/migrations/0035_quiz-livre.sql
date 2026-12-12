-- Quizzes rápidos (5 perguntas): quantos a pessoa quiser, valem pontos no ranking Sabedoria.
create table if not exists public.wisdom_free (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  day date not null,
  theme text not null,
  correct smallint not null,
  total smallint not null,
  points integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists wisdom_free_user_day on public.wisdom_free (user_id, day);
alter table public.wisdom_free enable row level security;
-- sem políticas: só o servidor (service_role) lê e grava
