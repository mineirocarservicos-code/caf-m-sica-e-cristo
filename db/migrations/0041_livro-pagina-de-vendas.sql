-- Link de compra do livro físico e página de vendas própria de cada livro Pro.
alter table public.books add column if not exists buy_url text;
alter table public.books add column if not exists sales_page boolean not null default false;

-- Café, Música e Cristo já tem página de vendas (/livro) e vende na Uiclap.
update public.books
   set sales_page = true,
       buy_url = coalesce(buy_url, 'https://loja.uiclap.com/titulo/ua238901')
 where slug = 'cafe-musica-e-cristo';

-- Café, Jejum e Oração: página de vendas pronta; o link de compra é cadastrado no painel.
update public.books set sales_page = true where slug = 'cafe-jejum-e-oracao';
