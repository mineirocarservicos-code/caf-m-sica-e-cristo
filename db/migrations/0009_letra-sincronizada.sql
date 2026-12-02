-- Letra sincronizada (karaokê): lista de frases com o segundo em que cada uma é cantada.
-- Formato: [{"t": 12.4, "text": "Escuta só, me chamou"}, ...] em ordem de tempo.
alter table public.songs add column if not exists lyrics_sync jsonb;
