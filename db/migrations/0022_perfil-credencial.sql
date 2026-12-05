-- Perfil: gostos para a credencial de membro. Pode rodar mais de uma vez.
alter table public.profiles add column if not exists music_style text check (music_style is null or char_length(music_style) <= 80);
alter table public.profiles add column if not exists book_style text check (book_style is null or char_length(book_style) <= 80);
alter table public.profiles add column if not exists reading_now text check (reading_now is null or char_length(reading_now) <= 120);
alter table public.profiles add column if not exists books_read text check (books_read is null or char_length(books_read) <= 300);
grant insert (music_style, book_style, reading_now, books_read) on public.profiles to authenticated;
grant update (music_style, book_style, reading_now, books_read) on public.profiles to authenticated;
