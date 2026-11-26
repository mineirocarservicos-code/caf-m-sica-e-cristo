import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Play, Shuffle } from "lucide-react";
import { useEffect } from "react";
import { formatTime, getPlaylistBySlug, toTracks } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "@/components/site/Cover";
import { SongList } from "@/components/site/SongList";

export const Route = createFileRoute("/_site/p/$slug")({
  head: () => ({ meta: [{ title: "Playlist — Café, Música e Cristo" }] }),
  component: PlaylistPage,
});

function PlaylistPage() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["playlist", slug],
    queryFn: () => getPlaylistBySlug(slug),
  });
  const { playQueue, shuffle, toggleShuffle } = usePlayer();

  useEffect(() => {
    if (data) document.title = `${data.title} — Café, Música e Cristo`;
  }, [data]);

  if (isLoading) return <p className="py-16 text-center text-[var(--muted-ink)]">Carregando…</p>;
  if (!data) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">Playlist não encontrada</h1>
        <Link to="/playlists" className="mt-4 inline-block font-semibold text-[var(--accent-brown)]">
          Ver playlists
        </Link>
      </div>
    );
  }

  const tracks = toTracks(data.songs);
  const total = data.songs.reduce((sum, s) => sum + (s.duration_seconds ?? 0), 0);

  return (
    <div className="py-8">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
        <Cover
          src={fileUrl("covers", data.cover_path)}
          alt={data.title}
          className="aspect-square w-60 rounded-2xl shadow-xl"
        />
        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent-brown)]">
            Playlist
          </p>
          <h1 className="mt-1 font-hand text-5xl leading-tight text-[var(--coffee)]">{data.title}</h1>
          {data.description && <p className="mt-2 text-[var(--ink)]">{data.description}</p>}
          <p className="mt-1 text-sm text-[var(--muted-ink)]">
            {data.songs.length} {data.songs.length === 1 ? "música" : "músicas"} · {formatTime(total)}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3 sm:justify-start">
            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => playQueue(tracks, 0)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-3 font-semibold text-[var(--cream)] shadow-lg disabled:opacity-50"
            >
              <Play size={18} fill="currentColor" /> Tocar tudo
            </button>
            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => {
                if (!shuffle) toggleShuffle();
                playQueue(tracks, Math.floor(Math.random() * tracks.length));
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-5 py-3 font-semibold text-[var(--coffee)] disabled:opacity-50"
            >
              <Shuffle size={18} /> Aleatório
            </button>
          </div>
        </div>
      </div>
      <div className="mt-8">
        <SongList songs={data.songs} numbered={false} />
      </div>
    </div>
  );
}
