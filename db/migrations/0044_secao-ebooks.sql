-- Seção "E-books": livros lidos só online, em tela cheia (sem a opção de folhear).
insert into public.book_sections (slug, title, sort_order)
values ('ebooks', 'E-books', 2)
on conflict (slug) do nothing;

update public.book_sections set sort_order = 3 where slug = 'kids';
update public.book_sections set sort_order = 4 where slug = 'atividades-para-imprimir';
