-- Café, Música e Cristo — MOTOR DE ATUALIZAÇÃO DO BANCO
-- Rodar UMA ÚNICA VEZ no Lovable. Depois disso, toda mudança de banco é feita
-- só pelo GitHub: um arquivo novo em db/migrations/ e o botão
-- "Atualizar banco" no painel (Site > Banco de dados).

-- Registro das atualizações já aplicadas
create table if not exists public.schema_migrations (
  name text primary key,
  applied_at timestamptz not null default now()
);
alter table public.schema_migrations enable row level security;
-- (sem políticas: só o servidor do site, com a chave de serviço, acessa)

-- A estrutura inicial (db/01-estrutura-inicial.sql) já foi aplicada pelo Lovable
insert into public.schema_migrations (name) values ('0001_estrutura-inicial')
on conflict (name) do nothing;

-- Executa um SQL de atualização. Só o servidor do site (service_role) pode chamar.
create or replace function public.exec_migration_sql(p_sql text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  execute p_sql;
  -- avisa a API para recarregar a estrutura (novas tabelas/colunas)
  perform pg_notify('pgrst', 'reload schema');
end;
$$;

revoke all on function public.exec_migration_sql(text) from public;
revoke all on function public.exec_migration_sql(text) from anon;
revoke all on function public.exec_migration_sql(text) from authenticated;
grant execute on function public.exec_migration_sql(text) to service_role;
