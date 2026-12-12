import { createFileRoute } from "@tanstack/react-router";
import { DEVOTIONALS } from "@/lib/devotionalData";

// Devocional do dia: marca a leitura, confere cada resposta do quiz e soma os pontos de Sabedoria.
// As respostas certas ficam só aqui no servidor.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const READ_POINTS = 10;
const RIGHT_POINTS = 10;
const BONUS_POINTS = 10;

/** Data de hoje em Brasília (AAAA-MM-DD). */
function todayKey(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
/** Mesma conta de dayIndex() do site: um versículo por dia, em ciclo. */
function dayIdx(key: string): number {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const n = DEVOTIONALS.length;
  return ((days % n) + n) % n;
}

type Row = { q: number; choice: number | null; correct: boolean | null; points: number };

async function context(request: Request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return { error: json({ error: "Entre na sua conta para participar." }, 401) };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return { error: json({ error: "Sessão inválida. Entre de novo." }, 401) };
  const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  return { userId: data.user.id, db };
}

async function state(db: { from: (t: string) => any }, userId: string, day: string, idx: number) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { QUIZ_KEY } = await import("@/lib/devotionalKey.server");
  const { data, error } = await db.from("wisdom_log").select("q,choice,correct,points").eq("user_id", userId).eq("day", day);
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Row[];
  const key = QUIZ_KEY[idx]!;
  const answers = rows
    .filter((r) => r.q >= 0)
    .sort((a, b) => a.q - b.q)
    .map((r) => ({ q: r.q, choice: r.choice, correct: !!r.correct, answer: key[r.q]!.a, explain: key[r.q]!.e, points: r.points }));
  return {
    day,
    read: rows.some((r) => r.q === -1),
    answers,
    bonus: rows.some((r) => r.q === -2),
    points: rows.reduce((s, r) => s + r.points, 0),
    done: answers.length >= key.length,
  };
}

/** Se um devocional do painel substitui o versículo de hoje, o quiz do dia não vale. */
async function overridden(db: { from: (t: string) => any }, day: string): Promise<boolean> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data } = await db.from("devotionals").select("id").eq("publish_date", day).eq("is_published", true).limit(1).maybeSingle();
  return !!data;
}

export const Route = createFileRoute("/api/devocional-quiz")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const c = await context(request);
          if ("error" in c) return c.error;
          const day = todayKey();
          if (await overridden(c.db, day)) return json({ available: false });
          return json({ available: true, ...(await state(c.db, c.userId, day, dayIdx(day))) });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
      POST: async ({ request }) => {
        try {
          const c = await context(request);
          if ("error" in c) return c.error;
          const body = (await request.json().catch(() => ({}))) as { action?: string; q?: number; choice?: number };
          const day = todayKey();
          if (await overridden(c.db, day)) return json({ error: "Hoje o devocional é especial e não tem quiz." }, 400);
          const idx = dayIdx(day);
          const { QUIZ_KEY } = await import("@/lib/devotionalKey.server");
          const key = QUIZ_KEY[idx]!;
          const put = async (r: { q: number; choice?: number | null; correct?: boolean | null; points: number }) => {
            const { error } = await c.db
              .from("wisdom_log")
              .upsert({ user_id: c.userId, day, ...r }, { onConflict: "user_id,day,q", ignoreDuplicates: true });
            if (error) throw new Error(error.message);
          };

          if (body.action === "read") {
            await put({ q: -1, points: READ_POINTS });
            return json({ available: true, ...(await state(c.db, c.userId, day, idx)) });
          }

          if (body.action === "answer") {
            const q = Number(body.q);
            const choice = Number(body.choice);
            if (!Number.isInteger(q) || q < 0 || q >= key.length || !Number.isInteger(choice) || choice < 0 || choice > 3) {
              return json({ error: "Resposta inválida." }, 400);
            }
            const before = await state(c.db, c.userId, day, idx);
            if (!before.read) return json({ error: "Faça o devocional antes do quiz." }, 400);
            if (q > before.answers.length) return json({ error: "Responda as perguntas na ordem." }, 400);
            const right = key[q]!.a === choice;
            await put({ q, choice, correct: right, points: right ? RIGHT_POINTS : 0 });
            let after = await state(c.db, c.userId, day, idx);
            if (after.done && !after.bonus && after.answers.every((a) => a.correct)) {
              await put({ q: -2, points: BONUS_POINTS });
              after = await state(c.db, c.userId, day, idx);
            }
            return json({ available: true, ...after });
          }
          return json({ error: "Pedido inválido." }, 400);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
    },
  },
});
