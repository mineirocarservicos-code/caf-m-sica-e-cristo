import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { toTracks } from "@/lib/api";
import { getCategory, songsInCategory } from "@/lib/content";
import { usePlayer } from "@/components/player/PlayerProvider";
import { PlayCircle } from "@/components/site/MediaCard";
import { SongList } from "@/components/site/SongList";

export const Route = createFileRoute("/_site/c/$slug")({
  head: () => ({ meta: [{ title: "Categoria — Café, Música e Cristo" }] }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const cat = useQuery({ queryKey: ["category", "music", slug], queryFn: () => getCategory("music", slug) });
  const songs = useQuery({
    queryKey: ["category-songs", cat.data?.id],
    queryFn: () => songsInCategory(cat.data!.id),
    enabled: !!cat.data,
  });
  const { playQueue } = usePlayer();

  useEffect(() => {
    if (cat.data) document.title = `${cat.data.name} — Café, Música e Cristo`;
  }, [cat.data]);

  if (cat.isLoading) return <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>;
  if (!cat.data) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-extrabold">Categoria não encontrada</h1>
        <Link to="/musicas" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Ver músicas
        </Link>
      </div>
    );
  }
  const color = cat.data.color || "#8A5A2B";
  const tracks = toTracks(songs.data ?? []);

  return (
    <div>
      <div className="px-4 pb-6 pt-14 sm:px-8 sm:pt-20" style={{ background: `linear-gradient(180deg, ${color} 0%, transparent 100%)` }}>
        <p className="text-sm font-bold">Categoria</p>
        <h1 className="mt-1 text-5xl font-extrabold tracking-tight sm:text-7xl">{cat.data.name}</h1>
        {cat.data.description && <p className="mt-3 text-[var(--text)]/85">{cat.data.description}</p>}
        <div className="mt-6">
          <PlayCircle
            size="lg"
            onClick={() => playQueue(tracks, 0)}
            className={tracks.length ? "" : "pointer-events-none opacity-40"}
          />
        </div>
      </div>
      <div className="px-2 sm:px-6">
        {songs.isLoading ? (
          <p className="py-6 text-[var(--text-muted)]">Carregando…</p>
        ) : (
          <SongList songs={songs.data ?? []} />
        )}
      </div>
    </div>
  );
}
