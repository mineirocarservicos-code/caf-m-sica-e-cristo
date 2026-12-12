import { useQuery } from "@tanstack/react-query";
import { Crown, MapPin } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/lib/authContext";
import { loadRanking, type RankRow, type Ranking } from "@/lib/wisdom";

const MEDAL = ["🥇", "🥈", "🥉"];

function Avatar({ row, size = 36 }: { row: RankRow; size?: number }) {
  return row.photo ? (
    <img src={row.photo} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover ring-2 ring-[var(--brand)]/40" style={{ width: size, height: size }} />
  ) : (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/20 font-extrabold text-[var(--brand)]" style={{ width: size, height: size }}>
      {row.name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

function Row({ r }: { r: RankRow }) {
  return (
    <li className={`flex items-center gap-2.5 rounded-xl p-2 ${r.me ? "bg-[var(--brand)]/15 ring-1 ring-[var(--brand)]/50" : "bg-[var(--surface-2)]"}`}>
      <span className="w-7 shrink-0 text-center text-base font-bold">{r.pos <= 3 ? MEDAL[r.pos - 1] : r.pos}</span>
      <Avatar row={r} size={r.pos <= 3 ? 40 : 36} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-[var(--text)]">{r.name}{r.me ? " (você)" : ""}</p>
        {r.city && (
          <p className="flex items-center gap-1 truncate text-xs text-[var(--text-muted)]">
            <MapPin size={12} /> {r.city}
          </p>
        )}
      </div>
      <div className="text-right">
        <p className="text-base font-bold text-[var(--brand-strong)]">{r.points}</p>
        <p className="text-[10px] uppercase tracking-wide text-[var(--text-muted)]">pontos</p>
      </div>
    </li>
  );
}

export function RankingBoard({ board, kicker, title, intro, cta, empty, loader }: { board: string; kicker: string; title: string; intro: string; cta: ReactNode; empty: string; loader?: (period: "week" | "all") => Promise<Ranking> }) {
  const { session } = useAuth();
  const [period, setPeriod] = useState<"week" | "all">("week");
  const q = useQuery({
    queryKey: ["ranking", board, period, session?.user.id ?? null],
    queryFn: () => (loader ? loader(period) : loadRanking(period, board as "devocional" | "jogo")),
    refetchInterval: 60000,
  });
  const d = q.data;
  const tab = (p: "week" | "all", label: string) => (
    <button type="button" onClick={() => setPeriod(p)} className={`min-h-[32px] rounded-full px-4 text-xs font-bold ${period === p ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "text-[var(--text-muted)]"}`}>
      {label}
    </button>
  );
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 md:px-8">
      <p className="kicker">{kicker}</p>
      <h1 className="page-title flex items-center gap-2 !text-2xl">
        <Crown size={22} className="text-[var(--brand)]" /> {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{intro}</p>
      <div className="mt-3">{cta}</div>

      <div className="mt-5 flex w-fit gap-0.5 rounded-full bg-[var(--surface-2)] p-0.5">
        {tab("week", "Esta semana")}
        {tab("all", "Geral")}
      </div>

      {d?.me && d.me.pos > 50 && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-bold text-[var(--text-muted)]">Sua posição</p>
          <ul><Row r={d.me} /></ul>
        </div>
      )}

      <div className="mt-4">
        {q.isLoading ? (
          <p className="py-10 text-center text-[var(--text-muted)]">Carregando…</p>
        ) : q.error ? (
          <p className="py-10 text-center text-[var(--text-muted)]">{(q.error as Error).message}</p>
        ) : !d?.list.length ? (
          <p className="rounded-2xl bg-[var(--surface-2)] p-6 text-center text-[var(--text-muted)]">
            {empty}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {d.list.map((r) => (
              <Row key={r.pos} r={r} />
            ))}
          </ul>
        )}
      </div>
      <p className="mt-5 text-center text-xs text-[var(--text-muted)]">O ranking mostra foto, nome e cidade de quem participa. Atualiza sozinho.</p>
    </div>
  );
}
