import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, Shuffle, X } from "lucide-react";
import { useMemo, useState } from "react";
import { artistOf, listSongs, toTrack, toTracks } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { MediaCard, PlayCircle } from "@/components/site/MediaCard";
import { SongList } from "@/components/site/SongList";
import { EmptyState, ErrorState, SongListSkeleton } from "@/components/site/States";
import { pageMeta, safe } from "@/lib/ssr";
import { Chip } from "@/components/site/ContentBits";
import { MyPlaylists } from "@/components/site/MyPlaylists";
import { listCategories, songCategoryMap } from "@/lib/content";

export const Route = createFileRoute("/_site/musicas")({
  loader: async () => ({ songs: await safe(listSongs()) }),
  head: () => ({
    meta: pageMeta({
      title: "Músicas",
      description: "Ouça todas as músicas autorais do Café, Música e Cristo: adoração que fala do amor de Jesus.",
      path: "/musicas",
    }),
  }),
  component: Musicas,
});

function normalize(t: string) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Musicas() {
  const initial = Route.useLoaderData();
  const { data, isError, refetch } = useQuery({
    queryKey: ["songs"],
    queryFn: listSongs,
    initialData: initial.songs ?? undefined,
  });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const categories = useQuery({ queryKey: ["categories", "music"], queryFn: () => listCategories("music") });
  const catMap = useQuery({ queryKey: ["song-category-map"], queryFn: songCategoryMap });
  const { playQueue, shuffle, toggleShuffle, current, isPlaying } = usePlayer();

  const songs = useMemo(() => {
    const all = (data ?? []).filter((s) => !cat || (catMap.data?.[s.id] ?? []).includes(cat));
    if (!q.trim()) return all;
    const n = normalize(q);
    return all.filter(
      (s) =>
        normalize(s.title).includes(n) ||
        normalize(s.lyrics ?? "").includes(n) ||
        String(s.chapter_number ?? "") === n.replace(/\D/g, ""),
    );
  }, [data, q, cat, catMap.data]);

  const tracks = toTracks(songs);
  const top = q.trim() ? songs[0] : undefined;

  return (
    <div className="px-4 py-8 sm:px-8">
      <p className="kicker">Música</p>
      <h1 className="page-title mt-1">Buscar músicas</h1>
      <div className="mt-5">
        <label className="relative block max-w-md">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="O que você quer ouvir?"
            className="w-full rounded-full border-2 border-transparent bg-[var(--surface-2)] py-3 pl-12 pr-10 text-[var(--text)] outline-none transition placeholder:text-[var(--text-muted)] hover:bg-[var(--surface-3)] focus:border-[var(--text)]"
          />
          {q && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => setQ("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={20} />
            </button>
          )}
        </label>
      </div>

      <MyPlaylists compact />

      {(categories.data?.length ?? 0) > 0 && (
        <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <Chip active={!cat} onClick={() => setCat(null)}>
            Tudo
          </Chip>
          {categories.data!.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>
              {c.name}
            </Chip>
          ))}
        </div>
      )}

      {top && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
          <div>
            <h2 className="mb-3 text-2xl font-bold">Melhor resultado</h2>
            <div className="w-full max-w-[380px]">
              <MediaCard
                title={top.title}
                subtitle={artistOf(top)}
                cover={fileUrl("covers", top.cover_path)}
                target={{ kind: "song", slug: top.slug }}
                playing={current?.id === top.id && isPlaying}
                {...(
                  toTrack(top)
                    ? { onPlay: () => playQueue(tracks, Math.max(0, tracks.findIndex((t) => t.id === top.id))) }
                    : {}
                )}
              />
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="mb-3 text-2xl font-bold">Músicas</h2>
            <SongList songs={songs.slice(0, 6)} showHeader={false} />
          </div>
        </div>
      )}

      {!q.trim() && (
        <>
          <div className="mt-8 flex items-center gap-4">
            <PlayCircle
              size="lg"
              onClick={() => playQueue(tracks, 0)}
              className={tracks.length ? "" : "pointer-events-none opacity-40"}
              label="Tocar tudo"
            />
            <button
              type="button"
              onClick={() => {
                if (!shuffle) toggleShuffle();
                if (tracks.length) playQueue(tracks, Math.floor(Math.random() * tracks.length));
              }}
              aria-label="Aleatório"
              className={`rounded-full p-2 transition hover:scale-105 ${shuffle ? "text-[var(--brand)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"}`}
            >
              <Shuffle size={28} />
            </button>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">Todas as músicas</h2>
              <p className="text-sm text-[var(--text-muted)]">
                {data ? `${data.length} ${data.length === 1 ? "música" : "músicas"}` : ""}
              </p>
            </div>
          </div>
          <div className="mt-6">
            {isError && !data ? (
              <ErrorState title="Não foi possível carregar as músicas" onRetry={() => void refetch()} />
            ) : !data ? (
              <SongListSkeleton rows={8} />
            ) : songs.length === 0 ? (
              <EmptyState title="Nenhuma música nesta categoria" text="Escolha outra categoria ou toque em Tudo." />
            ) : (
              <div className="-mx-2">
                <SongList songs={songs} />
              </div>
            )}
          </div>
        </>
      )}

      {q.trim() && songs.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-xl font-bold">Nada encontrado para "{q}"</p>
          <p className="mt-2 text-[var(--text-muted)]">
            Tente outro nome, um trecho da letra ou o número do capítulo.
          </p>
        </div>
      )}
    </div>
  );
}
