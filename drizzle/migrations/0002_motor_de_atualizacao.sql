create table if not exists public.schema_migrations (
  name text primary key,
  applied_at timestamptz not null default now()
);
grant all on public.schema_migrations to service_role;
alter table public.schema_migrations enable row level security;

insert into public.schema_migrations (name) values ('0001_estrutura-inicial')
on conflict (name) do nothing;

create or replace function public.exec_migration_sql(p_sql text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  execute p_sql;
  perform pg_notify('pgrst', 'reload schema');
end;
$$;

revoke all on function public.exec_migration_sql(text) from public;
revoke all on function public.exec_migration_sql(text) from anon;
revoke all on function public.exec_migration_sql(text) from authenticated;
grant execute on function public.exec_migration_sql(text) to service_role;