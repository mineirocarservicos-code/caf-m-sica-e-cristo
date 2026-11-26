import { Link } from "@tanstack/react-router";
import { Clock3, Pause, Play } from "lucide-react";
import { artistOf, formatTime, toTracks, type Song } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "./Cover";

function Equalizer({ paused }: { paused: boolean }) {
  return (
    <span className={`eq ${paused ? "paused" : ""}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

/** Lista de faixas no estilo Spotify. Tocar uma música coloca a lista inteira na fila. */
export function SongList({ songs, showHeader = true }: { songs: Song[]; showHeader?: boolean }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  const tracks = toTracks(songs);

  if (songs.length === 0) {
    return (
      <p className="py-10 text-center text-[var(--text-muted)]">Nenhuma música por aqui ainda.</p>
    );
  }

  return (
    <div>
      {showHeader && (
        <div className="mb-2 hidden grid-cols-[2rem_1fr_8rem_4rem] items-center gap-4 border-b border-[var(--stroke)] px-4 pb-2 text-sm text-[var(--text-muted)] sm:grid">
          <span className="text-right">#</span>
          <span>Título</span>
          <span>Capítulo</span>
          <span className="flex justify-end">
            <Clock3 size={16} />
          </span>
        </div>
      )}
      <ul>
        {songs.map((song, i) => {
          const trackIndex = tracks.findIndex((t) => t.id === song.id);
          const isCurrent = current?.id === song.id;
          const playable = trackIndex >= 0;
          const play = () => {
            if (isCurrent) toggle();
            else if (playable) playQueue(tracks, trackIndex);
          };
          return (
            <li
              key={song.id}
              onDoubleClick={play}
              className={`group grid grid-cols-[1fr_auto] items-center gap-4 rounded-md px-2 py-2 transition hover:bg-[var(--surface-2)] sm:grid-cols-[2rem_1fr_8rem_4rem] sm:px-4 ${isCurrent ? "bg-[var(--surface-2)]/60" : ""}`}
            >
              <span className="hidden justify-end text-[var(--text-muted)] sm:flex">
                <span className="group-hover:hidden">
                  {isCurrent && isPlaying ? (
                    <Equalizer paused={false} />
                  ) : (
                    <span className={`tabular-nums ${isCurrent ? "text-[var(--brand)]" : ""}`}>
                      {i + 1}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  disabled={!playable}
                  onClick={play}
                  aria-label={isCurrent && isPlaying ? "Pausar" : "Tocar"}
                  className="hidden text-[var(--text)] group-hover:block disabled:opacity-30"
                >
                  {isCurrent && isPlaying ? (
                    <Pause size={16} fill="currentColor" />
                  ) : (
                    <Play size={16} fill="currentColor" />
                  )}
                </button>
              </span>

              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  disabled={!playable}
                  onClick={play}
                  className="relative shrink-0"
                  aria-label={`Tocar ${song.title}`}
                >
                  <Cover
                    src={fileUrl("covers", song.cover_path)}
                    alt=""
                    className="h-11 w-11 rounded"
                  />
                </button>
                <div className="min-w-0">
                  <Link
                    to="/m/$slug"
                    params={{ slug: song.slug }}
                    className={`block font-medium leading-snug hover:underline break-words [overflow-wrap:anywhere] ${isCurrent ? "text-[var(--brand)]" : "text-[var(--text)]"}`}
                  >
                    {song.title}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                    {isCurrent && isPlaying && (
                      <span className="sm:hidden">
                        <Equalizer paused={false} />
                      </span>
                    )}
                    {artistOf(song)}
                  </p>
                </div>
              </div>

              <span className="hidden truncate text-sm text-[var(--text-muted)] sm:block">
                {song.chapter_number != null ? `Capítulo ${song.chapter_number}` : "—"}
              </span>
              <span className="text-right text-sm tabular-nums text-[var(--text-muted)]">
                {formatTime(song.duration_seconds)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
