import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getPlaylistSongs, listPlaylists, toTracks } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { MediaCard } from "@/components/site/MediaCard";

export const Route = createFileRoute("/_site/playlists/")({
  head: () => ({
    meta: [
      { title: "Playlists — Café, Música e Cristo" },
      { name: "description", content: "Playlists de músicas autorais do Café, Música e Cristo." },
    ],
  }),
  component: Playlists,
});

function Playlists() {
  const { data, isLoading } = useQuery({ queryKey: ["playlists"], queryFn: listPlaylists });
  const { playQueue } = usePlayer();
  return (
    <div className="px-4 py-6 sm:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Sua biblioteca</h1>
      <p className="mt-1 text-[var(--text-muted)]">Playlists para cada momento com Deus.</p>
      {isLoading ? (
        <p className="py-6 text-[var(--text-muted)]">Carregando…</p>
      ) : (data?.length ?? 0) === 0 ? (
        <p className="py-16 text-center text-[var(--text-muted)]">Nenhuma playlist ainda.</p>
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
