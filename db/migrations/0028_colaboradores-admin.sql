-- Colaboradores: só o dono adiciona ou tira outros administradores. Pode rodar mais de uma vez.
alter table public.user_roles add column if not exists is_owner boolean not null default false;

-- quem já é admin hoje é o dono (só existe você)
do $$
begin
  if not exists (select 1 from public.user_roles where is_owner) then
    update public.user_roles set is_owner = true where role = 'admin';
  end if;
end $$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin' and is_owner);
$$;
grant execute on function public.is_owner() to authenticated;

-- lista de admins (só admins veem)
create or replace function public.admin_roles()
returns table (user_id uuid, is_owner boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'sem permissão';
  end if;
  return query select r.user_id, r.is_owner from public.user_roles r where r.role = 'admin';
end;
$$;
grant execute on function public.admin_roles() to authenticated;

-- só o dono liga ou desliga o acesso de admin de outra conta
create or replace function public.admin_set_admin(p_user uuid, p_on boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner() then
    raise exception 'só o dono pode fazer isso';
  end if;
  if p_user = auth.uid() then
    raise exception 'você é o dono';
  end if;
  if p_on then
    insert into public.user_roles (user_id, role, is_owner) values (p_user, 'admin', false)
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles where user_id = p_user and role = 'admin' and not is_owner;
  end if;
end;
$$;
grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;
