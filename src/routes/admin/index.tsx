import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ListMusic, Music2, Plus } from "lucide-react";
import { adminListPlaylists, adminListSongs, playCounts } from "@/lib/api";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const songs = useQuery({ queryKey: ["admin-songs"], queryFn: adminListSongs });
  const playlists = useQuery({ queryKey: ["admin-playlists"], queryFn: adminListPlaylists });
  const plays = useQuery({ queryKey: ["admin-plays"], queryFn: playCounts });

  const totalPlays = Object.values(plays.data ?? {}).reduce((a, b) => a + b, 0);
  const top = [...(songs.data ?? [])]
    .map((s) => ({ song: s, plays: plays.data?.[s.id] ?? 0 }))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 10);

  return (
    <div>
      <h1 className="font-hand text-4xl text-[var(--coffee)]">Resumo</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Músicas" value={songs.data?.length} />
        <Stat label="Publicadas" value={songs.data?.filter((s) => s.is_published).length} />
        <Stat label="Playlists" value={playlists.data?.length} />
        <Stat label="Reproduções" value={plays.data ? totalPlays : undefined} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/admin/musicas/$id"
          params={{ id: "nova" }}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)]"
        >
          <Plus size={16} /> Nova música
        </Link>
        <Link
          to="/admin/playlists/$id"
          params={{ id: "nova" }}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--coffee)]"
        >
          <ListMusic size={16} /> Nova playlist
        </Link>
      </div>

      <h2 className="mt-10 font-hand text-2xl text-[var(--coffee)]">Mais ouvidas</h2>
      <p className="text-sm text-[var(--muted-ink)]">
        Conta uma reprodução quando a música toca por pelo menos 30 segundos.
      </p>
      <ul className="mt-4 divide-y divide-[var(--line)] rounded-xl bg-white/60">
        {top.length === 0 && <li className="p-4 text-[var(--muted-ink)]">Nada ainda.</li>}
        {top.map(({ song, plays: n }) => (
          <li key={song.id} className="flex items-center gap-3 p-3">
            <Music2 size={16} className="text-[var(--muted-ink)]" />
            <Link
              to="/admin/musicas/$id"
              params={{ id: song.id }}
              className="min-w-0 flex-1 truncate font-medium hover:underline"
            >
              {song.title}
            </Link>
            <span className="tabular-nums text-[var(--muted-ink)]">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | undefined }) {
  return (
    <div className="rounded-xl bg-white/70 p-4 shadow-sm">
      <p className="text-sm text-[var(--muted-ink)]">{label}</p>
      <p className="mt-1 text-3xl font-bold text-[var(--coffee)]">{value ?? "–"}</p>
    </div>
  );
}
