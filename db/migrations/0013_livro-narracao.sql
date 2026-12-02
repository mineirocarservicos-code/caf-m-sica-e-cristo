-- E-book: narração com voz neural, gerada pelo GitHub (.github/workflows/narracao-livro.yml).
-- audio: {"key": "...", "dir": "livros/<id>/audio-<key>", "voice": "pt-BR-AntonioNeural", "pages": [1, 0, 1, ...]}
-- pages[i] = 1 quando a página i+1 tem áudio (páginas sem texto ficam 0).
alter table public.books add column if not exists audio jsonb;
