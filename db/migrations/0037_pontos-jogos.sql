-- Pontos dos jogos (carrinho, memória, mímica) para o ranking de cada jogo.
create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  game text not null,
  day date not null,
  points integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists game_scores_game_day on public.game_scores (game, day);
create index if not exists game_scores_user_day on public.game_scores (user_id, day);
alter table public.game_scores enable row level security;
-- sem políticas: só o servidor (service_role) lê e grava
