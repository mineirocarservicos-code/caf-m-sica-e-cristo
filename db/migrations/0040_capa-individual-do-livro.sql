-- Permite cadastrar uma imagem de capa independente da primeira página do PDF.
alter table public.books
  add column if not exists cover_path text;
