-- Módulo Jejum (livro "Café, Jejum e Oração" em versão digital para preencher).

-- Cada jejum da pessoa (pode começar quantos quiser).
create table if not exists public.jejum_jornadas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  proposito text not null default '',
  status text not null default 'andamento' check (status in ('andamento', 'finalizado')),
  iniciado_em timestamptz not null default now(),
  finalizado_em timestamptz,
  pagina_atual integer not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists jejum_jornadas_user_idx on public.jejum_jornadas (user_id, iniciado_em desc);
alter table public.jejum_jornadas enable row level security;
drop policy if exists "jejum jornadas do proprio" on public.jejum_jornadas;
create policy "jejum jornadas do proprio" on public.jejum_jornadas
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "jejum jornadas admin conta" on public.jejum_jornadas;
create policy "jejum jornadas admin conta" on public.jejum_jornadas
  for select using (public.is_admin());
grant select, insert, update, delete on public.jejum_jornadas to authenticated;
grant all on public.jejum_jornadas to service_role;

-- O que a pessoa preencheu: uma linha por campo (salvamento automático).
create table if not exists public.jejum_respostas (
  jornada_id uuid not null references public.jejum_jornadas (id) on delete cascade,
  campo text not null,
  valor jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (jornada_id, campo)
);
alter table public.jejum_respostas enable row level security;
drop policy if exists "jejum respostas do proprio" on public.jejum_respostas;
create policy "jejum respostas do proprio" on public.jejum_respostas
  for all
  using (exists (select 1 from public.jejum_jornadas j where j.id = jornada_id and j.user_id = auth.uid()))
  with check (exists (select 1 from public.jejum_jornadas j where j.id = jornada_id and j.user_id = auth.uid()));
grant select, insert, update, delete on public.jejum_respostas to authenticated;
grant all on public.jejum_respostas to service_role;

-- Textos das páginas editados no painel (se não houver linha, vale o texto do livro).
create table if not exists public.jejum_textos (
  pagina integer primary key,
  linhas jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.jejum_textos enable row level security;
drop policy if exists "jejum textos leitura" on public.jejum_textos;
create policy "jejum textos leitura" on public.jejum_textos for select using (true);
drop policy if exists "jejum textos admin" on public.jejum_textos;
create policy "jejum textos admin" on public.jejum_textos
  for all using (public.is_admin()) with check (public.is_admin());
grant select on public.jejum_textos to anon, authenticated;
grant insert, update, delete on public.jejum_textos to authenticated;
grant all on public.jejum_textos to service_role;
