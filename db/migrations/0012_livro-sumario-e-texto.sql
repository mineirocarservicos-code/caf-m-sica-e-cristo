-- E-book: sumário (capítulos → página) e o texto de cada página (para a narração).
-- toc: [{"page": 12, "label": "Capítulo 1", "title": "Lavo a minha rede"}, ...]
-- text_path: arquivo JSON no armazenamento "covers" com o texto de cada página.
alter table public.books add column if not exists toc jsonb;
alter table public.books add column if not exists text_path text;
