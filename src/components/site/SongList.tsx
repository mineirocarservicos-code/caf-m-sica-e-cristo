import { Link } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import { formatTime, toTracks, type Song } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "./Cover";

/** Lista de músicas no estilo Spotify. Tocar uma música coloca a lista inteira na fila. */
export function SongList({ songs, numbered = true }: { songs: Song[]; numbered?: boolean }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const tracks = toTracks(songs);

  if (songs.length === 0) {
    return <p className="py-8 text-center text-[var(--muted-ink)]">Nenhuma música por aqui ainda.</p>;
  }

  return (
    <ul className="divide-y divide-[var(--line)]">
      {songs.map((song, i) => {
        const trackIndex = tracks.findIndex((t) => t.id === song.id);
        const isCurrent = current?.id === song.id;
        const playable = trackIndex >= 0;
        return (
          <li key={song.id} className="group flex items-center gap-3 py-2">
            <button
              type="button"
              disabled={!playable}
              onClick={() => (isCurrent ? toggle() : playQueue(tracks, trackIndex))}
              aria-label={isCurrent && isPlaying ? `Pausar ${song.title}` : `Tocar ${song.title}`}
              className="relative flex h-12 w-12 shrink-0 items-center justify-center disabled:opacity-40"
            >
              <Cover
                src={fileUrl("covers", song.cover_path)}
                alt=""
                className="h-12 w-12 rounded-md"
              />
              <span
                className={`absolute inset-0 flex items-center justify-center rounded-md bg-black/45 text-white transition ${isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
              >
                {isCurrent && isPlaying ? (
                  <Pause size={18} fill="currentColor" />
                ) : (
                  <Play size={18} fill="currentColor" />
                )}
              </span>
            </button>
            <Link
              to="/m/$slug"
              params={{ slug: song.slug }}
              className="min-w-0 flex-1"
            >
              <p
                className={`truncate font-semibold ${isCurrent ? "text-[var(--accent-brown)]" : "text-[var(--ink)]"}`}
              >
                {numbered && song.chapter_number == null ? `${i + 1}. ` : ""}
                {song.title}
              </p>
              <p className="truncate text-sm text-[var(--muted-ink)]">
                {song.chapter_number != null ? `Capítulo ${song.chapter_number}` : "Música"}
              </p>
            </Link>
            <span className="shrink-0 text-sm tabular-nums text-[var(--muted-ink)]">
              {formatTime(song.duration_seconds)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
