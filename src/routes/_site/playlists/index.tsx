import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getPlaylistSongs, listPlaylists, toTracks } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { MediaCard } from "@/components/site/MediaCard";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/site/States";
import { pageMeta, safe } from "@/lib/ssr";
import { MyPlaylists } from "@/components/site/MyPlaylists";

export const Route = createFileRoute("/_site/playlists/")({
  loader: async () => ({ playlists: await safe(listPlaylists()) }),
  head: () => ({
    meta: pageMeta({
      title: "Playlists",
      description: "Playlists de músicas autorais do Café, Música e Cristo para cada momento com Jesus.",
      path: "/playlists",
    }),
  }),
  component: Playlists,
});

function Playlists() {
  const initial = Route.useLoaderData();
  const { data, isError, refetch } = useQuery({
    queryKey: ["playlists"],
    queryFn: listPlaylists,
    initialData: initial.playlists ?? undefined,
  });
  const { playQueue } = usePlayer();
  return (
    <div className="px-4 py-8 sm:px-8">
      <p className="kicker">Música</p>
      <h1 className="page-title mt-1">Playlists</h1>
      <p className="mt-2 text-[var(--text-muted)]">Músicas reunidas para cada momento com Jesus.</p>
      <MyPlaylists />
      <h2 className="section-title mt-10">Playlists do Café</h2>
      {isError && !data ? (
        <div className="mt-8">
          <ErrorState onRetry={() => void refetch()} />
        </div>
      ) : !data ? (
        <div className="mt-8">
          <CardGridSkeleton />
        </div>
      ) : data.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="Nenhuma playlist ainda" text="As playlists aparecem aqui assim que forem publicadas." />
        </div>
      ) : (
        <div className="-mx-3 mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {data!.map((p) => (
            <MediaCard
              key={p.id}
              title={p.title}
              subtitle={p.description ?? "Playlist"}
              cover={fileUrl("covers", p.cover_path)}
              target={{ kind: "playlist", slug: p.slug }}
              onPlay={async () => playQueue(toTracks(await getPlaylistSongs(p.id)), 0)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
