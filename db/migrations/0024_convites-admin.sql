-- Painel: quem convidou quem (convites Pro). Só administrador.
create or replace function public.admin_invites()
returns table (code text, inviter_name text, inviter_email text, invitee_name text, invitee_email text, used_at timestamptz, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'sem permissão';
  end if;
  return query
    select i.code, a.name, a.email, b.name, b.email, i.used_at, i.created_at
    from public.pro_invites i
    left join public.profiles a on a.user_id = i.inviter
    left join public.profiles b on b.user_id = i.used_by
    order by i.created_at desc;
end;
$$;
grant execute on function public.admin_invites() to authenticated;
