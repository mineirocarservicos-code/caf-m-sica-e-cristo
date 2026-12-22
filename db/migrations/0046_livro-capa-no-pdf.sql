-- O PDF do livro já traz a capa? Os livros que existem hoje já trazem (a capa é a página 1).
-- Livros novos (só o miolo) abrem na capa cadastrada e terminam na contracapa.
alter table public.books add column if not exists cover_in_pdf boolean not null default false;
update public.books set cover_in_pdf = true where pages_dir is not null;
