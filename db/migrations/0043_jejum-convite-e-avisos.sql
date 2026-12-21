-- Jejum em grupo (convite) e avisos das pausas.

alter table public.jejum_jornadas add column if not exists grupo_id uuid not null default gen_random_uuid();
alter table public.jejum_jornadas add column if not exists codigo text not null default substr(md5(gen_random_uuid()::text), 1, 8);
create unique index if not exists jejum_jornadas_codigo_idx on public.jejum_jornadas (codigo);
create index if not exists jejum_jornadas_grupo_idx on public.jejum_jornadas (grupo_id);

-- Quem recebeu o convite vê só o propósito e quantas pessoas já fazem junto.
create or replace function public.jejum_ver_convite(p_codigo text)
returns table (proposito text, participantes integer)
language sql
security definer
set search_path = public
stable
as $$
  select j.proposito, (select count(*)::int from public.jejum_jornadas g where g.grupo_id = j.grupo_id)
  from public.jejum_jornadas j
  where j.codigo = p_codigo
  limit 1;
$$;

-- Aceitar o convite cria o jejum da pessoa no mesmo grupo (mesmo propósito, anotações só dela).
create or replace function public.jejum_aceitar_convite(p_codigo text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  origem public.jejum_jornadas;
  existente uuid;
  novo uuid;
begin
  if auth.uid() is null then
    raise exception 'Entre na sua conta para aceitar o convite.';
  end if;
  select * into origem from public.jejum_jornadas where codigo = p_codigo limit 1;
  if not found then
    raise exception 'Convite não encontrado.';
  end if;
  select id into existente from public.jejum_jornadas where grupo_id = origem.grupo_id and user_id = auth.uid() limit 1;
  if existente is not null then
    return existente;
  end if;
  insert into public.jejum_jornadas (user_id, proposito, grupo_id)
  values (auth.uid(), origem.proposito, origem.grupo_id)
  returning id into novo;
  return novo;
end;
$$;

-- Quantas pessoas fazem o mesmo jejum (só quem faz parte vê).
create or replace function public.jejum_qtd_participantes(p_jornada uuid)
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select count(*)::int from public.jejum_jornadas g
  where g.grupo_id = (select j.grupo_id from public.jejum_jornadas j where j.id = p_jornada and j.user_id = auth.uid());
$$;

grant execute on function public.jejum_ver_convite(text) to anon, authenticated;
grant execute on function public.jejum_aceitar_convite(text) to authenticated;
grant execute on function public.jejum_qtd_participantes(uuid) to authenticated;

-- Avisos das pausas já enviados (um por jornada, dia e pausa).
create table if not exists public.jejum_avisos (
  jornada_id uuid not null references public.jejum_jornadas (id) on delete cascade,
  dia integer not null,
  pausa text not null,
  enviado_em timestamptz not null default now(),
  primary key (jornada_id, dia, pausa)
);
alter table public.jejum_avisos enable row level security;
grant all on public.jejum_avisos to service_role;
