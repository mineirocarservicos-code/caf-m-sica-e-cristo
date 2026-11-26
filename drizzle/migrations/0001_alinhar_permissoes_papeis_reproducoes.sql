revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
revoke all on public.plays from anon, authenticated;
grant insert on public.plays to anon;
grant select, insert on public.plays to authenticated;
grant all on public.plays to service_role;
grant usage, select on sequence public.plays_id_seq to anon, authenticated;
grant all on sequence public.plays_id_seq to service_role;