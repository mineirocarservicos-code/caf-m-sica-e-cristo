import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Play, Search, Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { listSongs, toTracks } from "@/lib/api";
import { usePlayer } from "@/components/player/PlayerProvider";
import { SongList } from "@/components/site/SongList";

export const Route = createFileRoute("/_site/musicas")({
  head: () => ({
    meta: [
      { title: "Músicas — Café, Música e Cristo" },
      { name: "description", content: "Todas as músicas autorais do Café, Música e Cristo." },
    ],
  }),
  component: Musicas,
});

function normalize(t: string) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Musicas() {
  const { data, isLoading, error } = useQuery({ queryKey: ["songs"], queryFn: listSongs });
  const [q, setQ] = useState("");
  const { playQueue, shuffle, toggleShuffle } = usePlayer();

  const songs = useMemo(() => {
    const all = data ?? [];
    if (!q.trim()) return all;
    const n = normalize(q);
    return all.filter(
      (s) => normalize(s.title).includes(n) || String(s.chapter_number ?? "").includes(n),
    );
  }, [data, q]);

  return (
    <div className="py-8">
      <h1 className="font-hand text-4xl text-[var(--coffee)]">Músicas</h1>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => playQueue(toTracks(songs), 0)}
          disabled={songs.length === 0}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)] disabled:opacity-50"
        >
          <Play size={16} fill="currentColor" /> Tocar tudo
        </button>
        <button
          type="button"
          onClick={() => {
            if (!shuffle) toggleShuffle();
            const tracks = toTracks(songs);
            playQueue(tracks, Math.floor(Math.random() * tracks.length));
          }}
          disabled={songs.length === 0}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--coffee)] disabled:opacity-50"
        >
          <Shuffle size={16} /> Aleatório
        </button>
        <label className="relative ml-auto w-full sm:w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-ink)]"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar música ou capítulo"
            className="w-full rounded-full border border-[var(--line)] bg-white/70 py-2.5 pl-9 pr-4 outline-none focus:border-[var(--coffee)]"
          />
        </label>
      </div>
      <div className="mt-6">
        {isLoading ? (
          <p className="py-6 text-[var(--muted-ink)]">Carregando…</p>
        ) : error ? (
          <p className="py-6 text-red-700">Não foi possível carregar as músicas.</p>
        ) : (
          <SongList songs={songs} />
        )}
      </div>
    </div>
  );
}
