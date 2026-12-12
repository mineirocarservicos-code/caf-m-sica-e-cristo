import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { usePendingMigrations } from "@/lib/dbUpdates";
import { db } from "@/lib/db";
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
  RefreshCw,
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
      <Visits />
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

type VisitStats = {
  total: number;
  newToday: number;
  activeToday: number;
  active7: number;
  active30: number;
  mobile: number;
  desktop: number;
  returning: number;
  since: string | null;
  byState?: { name: string; count: number }[];
  byCity?: { name: string; count: number }[];
  unknownPlace?: number;
};

/** Acessos únicos: cada aparelho conta uma vez, não importa quantas vezes voltou. */
function Visits() {
  const q = useQuery({
    queryKey: ["admin-visits"],
    refetchInterval: 60000,
    queryFn: async (): Promise<VisitStats> => {
      const { data } = await db().auth.getSession();
      const res = await fetch("/api/acesso", { headers: { authorization: `Bearer ${data.session?.access_token ?? ""}` } });
      const json = (await res.json().catch(() => ({}))) as VisitStats & { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Não foi possível carregar os acessos.");
      return json;
    },
  });
  const s = q.data;
  return (
    <section className="mt-6 rounded-2xl bg-white/70 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[var(--coffee)]">Acessos únicos</h2>
        <button
          type="button"
          onClick={() => void q.refetch()}
          disabled={q.isFetching}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--coffee)] px-4 text-sm font-bold text-white disabled:opacity-60"
        >
          <RefreshCw size={15} className={q.isFetching ? "animate-spin" : ""} /> {q.isFetching ? "Atualizando…" : "Atualizar agora"}
        </button>
      </div>
      <p className="text-xs text-[var(--muted-ink)]">
        Atualiza sozinho a cada minuto com o painel aberto{q.dataUpdatedAt ? `. Última vez: ${new Date(q.dataUpdatedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : ""}.
      </p>
      <p className="text-sm text-[var(--muted-ink)]">
        Cada aparelho conta uma vez só, mesmo que volte várias vezes. Não conta o seu acesso de administrador.
        {s?.since ? ` Contando desde ${new Date(s.since).toLocaleDateString("pt-BR")}.` : ""}
      </p>
      {q.error ? (
        <p className="mt-3 text-sm text-[var(--muted-ink)]">{(q.error as Error).message}</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Total de pessoas" value={s?.total} />
            <Stat label="Novos hoje" value={s?.newToday} />
            <Stat label="Acessaram hoje" value={s?.activeToday} />
            <Stat label="Últimos 7 dias" value={s?.active7} />
            <Stat label="Últimos 30 dias" value={s?.active30} />
            <Stat label="Voltaram mais de uma vez" value={s?.returning} />
            <Stat label="No celular" value={s?.mobile} />
            <Stat label="No computador" value={s?.desktop} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <PlaceList title="Por estado" rows={s?.byState} />
            <PlaceList title="Por cidade" rows={s?.byCity} />
          </div>
          <p className="mt-3 text-xs text-[var(--muted-ink)]">
            Local aproximado pelo IP, só dos acessos novos a partir de agora{s?.unknownPlace ? ` (${s.unknownPlace} aparelhos sem local)` : ""}. O IP não é guardado e não dá para saber o nome de quem não criou conta.
          </p>
        </>
      )}
    </section>
  );
}

function PlaceList({ title, rows }: { title: string; rows: { name: string; count: number }[] | undefined }) {
  return (
    <div className="rounded-xl bg-white/70 p-4 shadow-sm">
      <p className="text-sm font-bold text-[var(--coffee)]">{title}</p>
      {!rows?.length ? (
        <p className="mt-2 text-sm text-[var(--muted-ink)]">Ainda sem dados.</p>
      ) : (
        <ul className="mt-2 space-y-1 text-sm">
          {rows.map((r) => (
            <li key={r.name} className="flex justify-between gap-3">
              <span className="truncate">{r.name}</span>
              <b>{r.count}</b>
            </li>
          ))}
        </ul>
      )}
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
