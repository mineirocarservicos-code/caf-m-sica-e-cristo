-- Recomendo: produtos com venda direta por Pix e entrega automática do arquivo.
alter table public.products add column if not exists sell_direct boolean not null default false;
alter table public.products add column if not exists file_path text;

create table if not exists public.product_orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null,
  user_id uuid not null,
  mp_payment_id text,
  amount_cents integer not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists product_orders_user_idx on public.product_orders (user_id, product_id);
create unique index if not exists product_orders_mp_idx on public.product_orders (mp_payment_id) where mp_payment_id is not null;
alter table public.product_orders enable row level security;
drop policy if exists "product_orders_ver_proprio" on public.product_orders;
create policy "product_orders_ver_proprio" on public.product_orders for select to authenticated using (user_id = auth.uid());
grant select on public.product_orders to authenticated;
grant all on public.product_orders to service_role;
