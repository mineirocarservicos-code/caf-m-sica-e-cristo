import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { usePendingMigrations } from "@/lib/dbUpdates";
import {
  BookOpen,
  Database,
  Image,
  ListMusic,
  Mic,
  Music2,
  Newspaper,
  Settings,
  ShoppingBag,
  Tags,
} from "lucide-react";

const tile =
  "flex flex-col items-start gap-2 rounded-xl bg-white/70 p-4 font-semibold text-[var(--coffee)] shadow-sm transition hover:bg-white hover:shadow-md";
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
      <PendingDbBanner />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Músicas" value={songs.data?.length} />
        <Stat label="Publicadas" value={songs.data?.filter((s) => s.is_published).length} />
        <Stat label="Playlists" value={playlists.data?.length} />
        <Stat label="Reproduções" value={plays.data ? totalPlays : undefined} />
      </div>

      <h2 className="mt-8 text-lg font-bold">Atalhos</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Link to="/admin/musicas/$id" params={{ id: "nova" }} className={tile}>
          <Music2 size={22} /> Nova música
        </Link>
        <Link to="/admin/playlists/$id" params={{ id: "nova" }} className={tile}>
          <ListMusic size={22} /> Nova playlist
        </Link>
        <Link to="/admin/banners" className={tile}>
          <Image size={22} /> Banners
        </Link>
        <Link to="/admin/r/$resource/$id" params={{ resource: "produtos", id: "novo" }} className={tile}>
          <ShoppingBag size={22} /> Novo produto
        </Link>
        <Link to="/admin/r/$resource/$id" params={{ resource: "devocional", id: "novo" }} className={tile}>
          <BookOpen size={22} /> Novo devocional
        </Link>
        <Link to="/admin/r/$resource/$id" params={{ resource: "blog", id: "novo" }} className={tile}>
          <Newspaper size={22} /> Novo artigo
        </Link>
        <Link to="/admin/r/$resource/$id" params={{ resource: "podcast", id: "novo" }} className={tile}>
          <Mic size={22} /> Novo episódio
        </Link>
        <Link to="/admin/r/$resource" params={{ resource: "categorias-musica" }} className={tile}>
          <Tags size={22} /> Categorias
        </Link>
        <Link to="/admin/configuracoes" className={tile}>
          <Settings size={22} /> Configurações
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

function PendingDbBanner() {
  const { data } = usePendingMigrations();
  const pending = (data?.migrations ?? []).filter((m) => !m.applied).length;
  if (!data) return null;
  if (data.error) {
    return (
      <Link to="/admin/banco" className="mt-4 block rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        <b>Banco de dados:</b> {data.error}
      </Link>
    );
  }
  if (pending === 0) return null;
  return (
    <Link
      to="/admin/banco"
      className="mt-4 flex items-center gap-3 rounded-xl bg-amber-100 p-4 font-semibold text-amber-900"
    >
      <Database size={20} /> Há {pending} {pending === 1 ? "atualização" : "atualizações"} de banco
      pendente{pending === 1 ? "" : "s"}. Toque para atualizar.
    </Link>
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
