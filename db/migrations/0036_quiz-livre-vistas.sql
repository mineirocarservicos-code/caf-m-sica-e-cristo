-- Perguntas do Jogo da Sabedoria que cada pessoa já viu (para não repetir tão cedo).
create table if not exists public.wisdom_free_seen (
  user_id uuid not null,
  theme text not null,
  q int not null,
  seen_at timestamptz not null default now(),
  primary key (user_id, theme, q)
);
alter table public.wisdom_free_seen enable row level security;
