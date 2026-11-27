import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Share2, Shuffle } from "lucide-react";
import { useEffect, useState } from "react";
import { formatTime, getPlaylistBySlug, toTracks } from "@/lib/api";
import { fileUrl, playlistLink } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { PlayCircle } from "@/components/site/MediaCard";
import { PageHeader } from "@/components/site/PageHeader";
import { SongList } from "@/components/site/SongList";
import { ErrorState, PageSkeleton } from "@/components/site/States";
import { pageMeta, safe } from "@/lib/ssr";

export const Route = createFileRoute("/_site/p/$slug")({
  loader: async ({ params }) => ({ playlist: await safe(getPlaylistBySlug(params.slug)) }),
  head: ({ loaderData, params }) => {
    const p = loaderData?.playlist;
    return {
      meta: pageMeta({
        title: p?.title ?? "Playlist",
        description: p?.description ?? `Playlist do Café, Música e Cristo${p ? ` com ${p.songs.length} músicas` : ""}.`,
        image: p ? fileUrl("covers", p.cover_path) : null,
        path: `/p/${params.slug}`,
      }),
    };
  },
  component: PlaylistPage,
});

function PlaylistPage() {
  const { slug } = Route.useParams();
  const initial = Route.useLoaderData();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["playlist", slug],
    queryFn: () => getPlaylistBySlug(slug),
    initialData: initial.playlist ?? undefined,
  });
  const { playQueue, shuffle, toggleShuffle, current, isPlaying, toggle } = usePlayer();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (data) document.title = `${data.title} — Café, Música e Cristo`;
  }, [data]);

  if (isError && !data) {
    return (
      <div className="px-4 py-16 sm:px-8">
        <ErrorState title="Não foi possível abrir esta playlist" onRetry={() => void refetch()} />
      </div>
    );
  }
  if (isLoading) return <PageSkeleton />;
  if (!data) {
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="text-3xl font-extrabold">Playlist não encontrada</h1>
        <Link to="/playlists" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Ver playlists
        </Link>
      </div>
    );
  }

  const tracks = toTracks(data.songs);
  const total = data.songs.reduce((sum, s) => sum + (s.duration_seconds ?? 0), 0);
  const playingHere = !!current && tracks.some((t) => t.id === current.id);

  const share = async () => {
    const url = playlistLink(data.slug);
    try {
      if (navigator.share) return await navigator.share({ title: data.title, url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* cancelado */
    }
  };

  return (
    <div>
      <PageHeader
        kind="Playlist"
        title={data.title}
        cover={fileUrl("covers", data.cover_path)}
        description={data.description}
        meta={
          <>
            Café, Música e Cristo · {data.songs.length}{" "}
            {data.songs.length === 1 ? "música" : "músicas"}
            {total > 0 ? `, ${Math.round(total / 60)} min` : ""}
          </>
        }
      >
        <div className="flex items-center gap-4">
          <PlayCircle
            size="lg"
            playing={playingHere && isPlaying}
            onClick={() => (playingHere ? toggle() : playQueue(tracks, 0))}
            className={tracks.length ? "" : "pointer-events-none opacity-40"}
          />
          <button
            type="button"
            onClick={() => {
              if (!shuffle) toggleShuffle();
              if (tracks.length) playQueue(tracks, Math.floor(Math.random() * tracks.length));
            }}
            aria-label="Aleatório"
            title="Aleatório"
            className={`rounded-full p-2 transition hover:scale-105 ${shuffle ? "text-[var(--brand)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"}`}
          >
            <Shuffle size={28} />
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="Compartilhar"
            title="Compartilhar"
            className="rounded-full p-2 text-[var(--text-muted)] transition hover:text-[var(--text)]"
          >
            {copied ? <Check size={24} /> : <Share2 size={24} />}
          </button>
        </div>
      </PageHeader>
      <div className="px-2 sm:px-6">
        <SongList songs={data.songs} />
        {total > 0 && (
          <p className="mt-4 px-4 text-sm text-[var(--text-muted)]">Duração total: {formatTime(total)}</p>
        )}
      </div>
    </div>
  );
}
