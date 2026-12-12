import { Pause, Play } from "lucide-react";
import { artistOf, toTracks, type Song } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "./Cover";

/** Top 10: a mais ouvida em cima, as outras logo abaixo. */
export function TopSongs({ songs }: { songs: Song[] }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const tracks = toTracks(songs);
  return (
    <ol className="space-y-1">
      {songs.map((song, i) => {
        const idx = tracks.findIndex((t) => t.id === song.id);
        const isCurrent = current?.id === song.id;
        const play = () => {
          if (isCurrent) toggle();
          else if (idx >= 0) playQueue(tracks, idx);
        };
        return (
          <li key={song.id}>
            <button
              type="button"
              onClick={play}
              disabled={idx < 0}
              className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-[var(--surface-2)] disabled:opacity-60 ${isCurrent ? "bg-[var(--surface-2)]" : ""}`}
            >
              <span
                className={`w-7 shrink-0 text-center text-xl font-extrabold tabular-nums ${i === 0 ? "text-[var(--brand)]" : "text-[var(--text-muted)]"}`}
              >
                {i + 1}
              </span>
              <Cover src={fileUrl("covers", song.cover_path)} alt={song.title} className="h-12 w-12 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-bold ${isCurrent ? "text-[var(--brand)]" : ""}`}>{song.title}</span>
                <span className="block truncate text-sm text-[var(--text-muted)]">{artistOf(song)}</span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
                {isCurrent && isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Top 10 em vitrine: destaque para a número 1 e carrossel de capas grandes. */
export function TopShowcase({ songs }: { songs: Song[] }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const tracks = toTracks(songs);
  const playSong = (song: Song) => {
    const idx = tracks.findIndex((t) => t.id === song.id);
    if (current?.id === song.id) toggle();
    else if (idx >= 0) playQueue(tracks, idx);
  };
  const first = songs[0];
  if (!first) return null;
  const rest = songs.slice(1);
  const playing = (s: Song) => current?.id === s.id && isPlaying;
  return (
    <div>
      <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,340px)_1fr] sm:gap-12">
        <button type="button" onClick={() => playSong(first)} aria-label={`Tocar ${first.title}`} className="lift group relative mx-auto block w-full max-w-[340px] overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]">
          <Cover src={fileUrl("covers", first.cover_path)} alt={first.title} className="aspect-square w-full" />
          <span className="absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] shadow-lg transition group-hover:scale-105">
            {playing(first) ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
          </span>
        </button>
        <div>
          <p className="kicker">Nº 1 · a mais ouvida</p>
          <h3 className="display mt-2 text-3xl font-semibold leading-tight sm:text-5xl">{first.title}</h3>
          <p className="mt-2 text-[var(--text-muted)]">{artistOf(first)}</p>
          <button type="button" onClick={() => playSong(first)} className="btn btn-primary mt-6">
            {playing(first) ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            {playing(first) ? "Pausar" : "Ouvir agora"}
          </button>
        </div>
      </div>
      {!!rest.length && (
        <div className="snap-row -mx-5 mt-10 flex gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8">
          {rest.map((song, i) => (
            <button key={song.id} type="button" onClick={() => playSong(song)} className="lift group w-[150px] shrink-0 text-left sm:w-[190px]">
              <span className="relative block overflow-hidden rounded-xl">
                <Cover src={fileUrl("covers", song.cover_path)} alt={song.title} className="aspect-square w-full" />
                <span className="absolute left-2 top-1 text-3xl font-extrabold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,.8)]">{i + 2}</span>
                <span className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] opacity-95 shadow-md sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                  {playing(song) ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                </span>
              </span>
              <span className={`mt-2 block truncate text-[15px] font-bold ${current?.id === song.id ? "text-[var(--brand)]" : ""}`}>{song.title}</span>
              <span className="block truncate text-sm text-[var(--text-muted)]">{artistOf(song)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
