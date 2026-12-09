-- Postagem automática sem Instagram conectado: guarda o vídeo pronto e a legenda. Pode rodar mais de uma vez.
alter table public.auto_post_log add column if not exists caption text;
alter table public.auto_post_log add column if not exists video_path text;
