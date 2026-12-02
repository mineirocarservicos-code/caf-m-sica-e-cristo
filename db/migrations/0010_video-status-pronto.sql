-- Vídeo do Status já pronto (feito automaticamente pelo GitHub).
-- Formato: {"key": "...", "bin": "status/<id>/<key>.bin", "idx": "status/<id>/<key>.json"}
alter table public.songs add column if not exists story_video jsonb;
