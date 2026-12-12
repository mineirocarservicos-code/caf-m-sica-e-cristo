import { createFileRoute } from "@tanstack/react-router";

// Ranking de Sabedoria: quem mais fez o devocional e os quizzes. Mostra foto, nome, cidade e pontos.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

/** Segunda-feira desta semana em Brasília (AAAA-MM-DD). */
function weekStart(): string {
  const brt = new Date(Date.now() - 3 * 3600000);
  const dow = (brt.getUTCDay() + 6) % 7; // segunda = 0
  const d = new Date(Date.UTC(brt.getUTCFullYear(), brt.getUTCMonth(), brt.getUTCDate() - dow));
  return d.toISOString().slice(0, 10);
}

type Log = { user_id: string; day: string; q: number; points: number };
type Prof = { user_id: string; name: string | null; photo: string | null; city: string | null; state: string | null };

export const Route = createFileRoute("/api/sabedoria")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const period = new URL(request.url).searchParams.get("period") === "all" ? "all" : "week";
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

          let q = db.from("wisdom_log").select("user_id,day,q,points").limit(100000);
          if (period === "week") q = q.gte("day", weekStart());
          const { data, error } = await q;
          if (error) throw new Error(error.message);

          const sums = new Map<string, { points: number; days: Set<string> }>();
          // só entram no ranking os dias em que o quiz foi finalizado (3 perguntas respondidas)
          const answered = new Map<string, number>();
          for (const r of (data ?? []) as Log[]) {
            if (r.q >= 0 && r.q < 100) answered.set(`${r.user_id}|${r.day}`, (answered.get(`${r.user_id}|${r.day}`) ?? 0) + 1);
          }
          for (const r of (data ?? []) as Log[]) {
            if ((answered.get(`${r.user_id}|${r.day}`) ?? 0) < 3) continue;
            const cur = sums.get(r.user_id) ?? { points: 0, days: new Set<string>() };
            cur.points += r.points;
            cur.days.add(r.day);
            sums.set(r.user_id, cur);
          }
          // quizzes rápidos: somam no mesmo ranking
          let fq = db.from("wisdom_free").select("user_id,day,points").limit(100000);
          if (period === "week") fq = fq.gte("day", weekStart());
          const free = await fq;
          if (!free.error) {
            for (const r of (free.data ?? []) as { user_id: string; day: string; points: number }[]) {
              const cur = sums.get(r.user_id) ?? { points: 0, days: new Set<string>() };
              cur.points += r.points;
              cur.days.add(r.day);
              sums.set(r.user_id, cur);
            }
          }
          const ordered = [...sums.entries()]
            .filter(([, v]) => v.points > 0)
            .sort((a, b) => b[1].points - a[1].points || b[1].days.size - a[1].days.size);

          // quem está olhando
          let meId: string | null = null;
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (token) {
            const u = await supabaseAdmin.auth.getUser(token);
            meId = u.data.user?.id ?? null;
          }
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
          return json({ period, total: ordered.length, list, me });
        } catch (e) {
          const msg = e instanceof Error ? e.message : "erro";
          return json({ error: /relation|does not exist|schema cache/i.test(msg) ? "O ranking começa depois da próxima atualização do banco (automática). Tente de novo em alguns minutos." : msg }, 500);
        }
      },
    },
  },
});
