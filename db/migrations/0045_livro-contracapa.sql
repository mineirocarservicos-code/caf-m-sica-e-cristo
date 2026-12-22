-- Contracapa do livro (usada na leitura como e-book).
alter table public.books add column if not exists back_cover_path text;
