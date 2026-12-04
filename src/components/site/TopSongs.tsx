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
