import { createFileRoute } from "@tanstack/react-router";

// Ranking dos jogos (carrinho, aventura, memória, mímica). Só quem tem cadastro pontua.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const GAMES: Record<string, { max: number; daily: number }> = {
  carrinho: { max: 3000, daily: 8000 },
  aventura: { max: 3000, daily: 8000 },
  memoria: { max: 420, daily: 900 },
  mimica: { max: 300, daily: 600 },
};
const MAX_RUNS_PER_DAY = 40;

function todayKey(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function weekStart(): string {
  const brt = new Date(Date.now() - 3 * 3600000);
  const dow = (brt.getUTCDay() + 6) % 7;
  const d = new Date(Date.UTC(brt.getUTCFullYear(), brt.getUTCMonth(), brt.getUTCDate() - dow));
  return d.toISOString().slice(0, 10);
}

type Prof = { user_id: string; name: string | null; photo: string | null; city: string | null; state: string | null };
type Score = { user_id: string; day: string; points: number };

export const Route = createFileRoute("/api/jogos-rank")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const game = url.searchParams.get("game") ?? "";
          if (!GAMES[game]) return json({ error: "Jogo não encontrado." }, 400);
          const period = url.searchParams.get("period") === "all" ? "all" : "week";
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
          let q = db.from("game_scores").select("user_id,day,points").eq("game", game).limit(100000);
          if (period === "week") q = q.gte("day", weekStart());
          const { data, error } = await q;
          if (error) throw new Error(error.message);
          const sums = new Map<string, { points: number; days: Set<string> }>();
          for (const r of (data ?? []) as Score[]) {
            const cur = sums.get(r.user_id) ?? { points: 0, days: new Set<string>() };
            cur.points += r.points;
            cur.days.add(r.day);
            sums.set(r.user_id, cur);
          }
          const ordered = [...sums.entries()].filter(([, v]) => v.points > 0).sort((a, b) => b[1].points - a[1].points || b[1].days.size - a[1].days.size);
          let meId: string | null = null;
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (token) meId = (await supabaseAdmin.auth.getUser(token)).data.user?.id ?? null;
          const mePos = meId ? ordered.findIndex(([id]) => id === meId) : -1;
          const top = ordered.slice(0, 50);
          const ids = [...new Set([...top.map(([id]) => id), ...(mePos >= 50 && meId ? [meId] : [])])];
          const { data: profs } = ids.length ? await db.from("profiles").select("user_id,name,photo,city,state").in("user_id", ids) : { data: [] };
          const byId = new Map(((profs ?? []) as Prof[]).map((p) => [p.user_id, p]));
          const row = (id: string, v: { points: number; days: Set<string> }, pos: number) => {
            const p = byId.get(id);
            return {
              pos,
              name: (p?.name ?? "").trim() || "Irmão(ã) em Cristo",
              photo: pos <= 30 || id === meId ? (p?.photo ?? null) : null,
              city: [p?.city, p?.state].filter(Boolean).join(" - ") || null,
              points: v.points,
              days: v.days.size,
              me: id === meId,
            };
          };
          const list = top.map(([id, v], i) => row(id, v, i + 1));
          const me = mePos >= 0 ? row(ordered[mePos]![0], ordered[mePos]![1], mePos + 1) : null;
          return json({ period, game, total: ordered.length, list, me });
        } catch (e) {
          const msg = e instanceof Error ? e.message : "erro";
          return json({ error: /relation|does not exist|schema cache/i.test(msg) ? "O ranking começa depois da próxima atualização do banco (automática). Tente de novo em alguns minutos." : msg }, 500);
        }
      },
      POST: async ({ request }) => {
        try {
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (!token) return json({ error: "Entre na sua conta para pontuar." }, 401);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const u = await supabaseAdmin.auth.getUser(token);
          if (u.error || !u.data.user) return json({ error: "Sessão inválida. Entre de novo." }, 401);
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
          const body = (await request.json().catch(() => ({}))) as { game?: string; points?: unknown };
          const g = GAMES[String(body.game ?? "")];
          if (!g) return json({ error: "Jogo não encontrado." }, 400);
          const raw = Math.floor(Number(body.points));
          if (!Number.isFinite(raw) || raw <= 0) return json({ saved: 0, today: 0 });
          const day = todayKey();
          const { data, error } = await db.from("game_scores").select("points").eq("user_id", u.data.user.id).eq("game", body.game).eq("day", day);
          if (error) throw new Error(error.message);
          const rows = (data ?? []) as { points: number }[];
          if (rows.length >= MAX_RUNS_PER_DAY) return json({ saved: 0, today: rows.reduce((s, r) => s + r.points, 0), capped: true });
          const used = rows.reduce((s, r) => s + r.points, 0);
          const pts = Math.max(0, Math.min(raw, g.max, g.daily - used));
          if (pts > 0) {
            const ins = await db.from("game_scores").insert({ user_id: u.data.user.id, game: body.game, day, points: pts });
            if (ins.error) throw new Error(ins.error.message);
          }
          return json({ saved: pts, today: used + pts, capped: pts < raw });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
    },
  },
});
