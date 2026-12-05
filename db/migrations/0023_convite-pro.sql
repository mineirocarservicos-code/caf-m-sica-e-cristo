-- Convite Pro: quem é Pro convida 1 pessoa nova, que ganha 30 dias de Pro grátis.
create table if not exists public.pro_invites (
  code text primary key,
  inviter uuid not null unique references auth.users (id) on delete cascade,
  used_by uuid unique references auth.users (id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.pro_invites enable row level security;
revoke all on public.pro_invites from anon, authenticated;
grant all on public.pro_invites to service_role;

-- Código de convite de quem está logado (só Pro). Cria se ainda não existir.
create or replace function public.my_invite()
returns table (code text, used boolean)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_pro() then
    raise exception 'convite só para quem é Pro';
  end if;
  insert into public.pro_invites (code, inviter)
  values (substr(md5(random()::text || clock_timestamp()::text), 1, 8), auth.uid())
  on conflict (inviter) do nothing;
  return query select i.code, i.used_by is not null from public.pro_invites i where i.inviter = auth.uid();
end;
$$;
grant execute on function public.my_invite() to authenticated;

-- Quem chegou por um convite ganha 30 dias de Pro (só uma vez, só conta que nunca foi Pro).
create or replace function public.redeem_invite(p_code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  inv public.pro_invites%rowtype;
  prof public.profiles%rowtype;
begin
  if auth.uid() is null then return 'login'; end if;
  select * into inv from public.pro_invites where code = lower(trim(p_code)) for update;
  if not found then return 'invalid'; end if;
  if inv.used_by is not null then return 'used'; end if;
  if inv.inviter = auth.uid() then return 'self'; end if;
  select * into prof from public.profiles where user_id = auth.uid();
  if not found then return 'login'; end if;
  if prof.plan <> 'free' or prof.plan_until is not null then return 'already_member'; end if;
  update public.profiles set plan = 'pro', plan_until = now() + interval '30 days' where user_id = auth.uid();
  update public.pro_invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  return 'ok';
end;
$$;
grant execute on function public.redeem_invite(text) to authenticated;
