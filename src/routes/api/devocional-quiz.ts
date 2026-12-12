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
const BONUS_POINTS = 20;
const QUESTIONS_PER_QUIZ = 10;
/** Respostas conferidas durante um quiz ficam guardadas (sem pontos) com q = STAGE + número da pergunta. */
const STAGE = 100;
const qid = (di: number, qi: number) => STAGE + di * 10 + qi;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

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

/** Respostas já conferidas hoje (sem pontos), por número de pergunta. */
async function stagedRows(db: { from: (t: string) => any }, userId: string, day: string): Promise<Map<number, { choice: number }>> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, error } = await db.from("wisdom_log").select("q,choice").eq("user_id", userId).eq("day", day).gte("q", STAGE);
  if (error) throw new Error(error.message);
  return new Map(((data ?? []) as { q: number; choice: number }[]).map((r) => [r.q, { choice: r.choice }]));
}

async function state(db: { from: (t: string) => any }, userId: string, day: string, idx: number) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, error } = await db.from("wisdom_log").select("q,choice,correct,points").eq("user_id", userId).eq("day", day);
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Row[];
  const answers = rows
    .filter((r) => r.q >= 0 && r.q < STAGE)
    .sort((a, b) => a.q - b.q)
    .map((r) => ({ q: r.q, choice: r.choice, correct: !!r.correct, answer: -1, explain: "", points: r.points }));
  return {
    day,
    read: rows.some((r) => r.q === -1),
    answers,
    bonus: rows.some((r) => r.q === -2),
    points: rows.reduce((s, r) => s + r.points, 0),
    done: answers.length >= QUESTIONS_PER_QUIZ,
  };
}

export const Route = createFileRoute("/api/devocional-quiz")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const c = await context(request);
          if ("error" in c) return c.error;
          const day = todayKey();
          return json({ available: true, ...(await state(c.db, c.userId, day, dayIdx(day))) });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
      POST: async ({ request }) => {
        try {
          const c = await context(request);
          if ("error" in c) return c.error;
          const body = (await request.json().catch(() => ({}))) as { action?: string; picks?: unknown; pick?: unknown; choice?: unknown };
          const day = todayKey();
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
            await put({ q: -1, points: 0 }); // só pontua quando terminar o quiz
            return json({ available: true, ...(await state(c.db, c.userId, day, idx)) });
          }

          // Começar: sorteia 3 perguntas ainda não vistas hoje. Nada pontua até terminar.
          if (body.action === "start") {
            const before = await state(c.db, c.userId, day, idx);
            if (!before.read) return json({ error: "Faça o devocional antes do quiz." }, 400);
            if (before.done) return json({ available: true, ...before });
            const seen = await stagedRows(c.db, c.userId, day);
            const today: [number, number][] = key.map((_, qi) => [idx, qi]);
            const others: [number, number][] = [];
            DEVOTIONALS.forEach((d, di) => {
              if (di !== idx) d.qs.forEach((_, qi) => others.push([di, qi]));
            });
            // as perguntas do estudo de hoje entram sempre; o resto vem de outros estudos
            const todayLeft = today.filter(([di, qi]) => !seen.has(qid(di, qi)));
            const othersLeft = shuffle(others).filter(([di, qi]) => !seen.has(qid(di, qi)));
            const pool = [...todayLeft, ...othersLeft.slice(0, Math.max(0, QUESTIONS_PER_QUIZ - todayLeft.length))];
            if (pool.length < QUESTIONS_PER_QUIZ) return json({ error: "Você já viu as perguntas de hoje. Volte amanhã para um novo quiz! 🙏" }, 400);
            const picks = shuffle(pool.slice(0, QUESTIONS_PER_QUIZ));
            const questions = picks.map(([di, qi]) => ({ q: DEVOTIONALS[di]!.qs[qi]!.q, o: DEVOTIONALS[di]!.qs[qi]!.o }));
            return json({ available: true, ...before, picks, questions });
          }

          // Conferir uma resposta (a primeira vale: a pergunta não pode ser respondida de novo hoje).
          if (body.action === "check") {
            const pick = body.pick as [number, number] | undefined;
            const choice = Number(body.choice);
            if (!Array.isArray(pick) || !QUIZ_KEY[pick[0]!]?.[pick[1]!] || !Number.isInteger(choice) || choice < 0 || choice > 3) {
              return json({ error: "Resposta inválida." }, 400);
            }
            const before = await state(c.db, c.userId, day, idx);
            if (!before.read) return json({ error: "Faça o devocional antes do quiz." }, 400);
            const id = qid(pick[0]!, pick[1]!);
            const k = QUIZ_KEY[pick[0]!]![pick[1]!]!;
            const seen = await stagedRows(c.db, c.userId, day);
            const old = seen.get(id);
            const useChoice = old ? (old.choice as number) : choice;
            if (!old) {
              const { error } = await c.db
                .from("wisdom_log")
                .upsert({ user_id: c.userId, day, q: id, choice, correct: k.a === choice, points: 0 }, { onConflict: "user_id,day,q", ignoreDuplicates: true });
              if (error) throw new Error(error.message);
            }
            return json({ ok: true, choice: useChoice, correct: k.a === useChoice, answer: k.a, explain: k.e });
          }

          // Terminar: usa as respostas já conferidas e só então registra os pontos (uma vez por dia).
          if (body.action === "submit") {
            const picks = body.picks as [number, number][] | undefined;
            const valid =
              Array.isArray(picks) && picks.length === QUESTIONS_PER_QUIZ &&
              picks.every((p) => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && !!QUIZ_KEY[p[0]!]?.[p[1]!]) &&
              new Set(picks.map((p) => `${p[0]}-${p[1]}`)).size === QUESTIONS_PER_QUIZ;
            if (!valid) return json({ error: "Resposta inválida." }, 400);
            const before = await state(c.db, c.userId, day, idx);
            if (!before.read) return json({ error: "Faça o devocional antes do quiz." }, 400);
            if (before.done) return json({ available: true, ...before });
            const seen = await stagedRows(c.db, c.userId, day);
            const staged = picks!.map(([di, qi]) => seen.get(qid(di!, qi!)));
            if (staged.some((x) => !x)) return json({ error: "Responda todas as perguntas antes de finalizar." }, 400);
            const review = picks!.map(([di, qi], pos) => {
              const k = QUIZ_KEY[di!]![qi!]!;
              const ch = staged[pos]!.choice as number;
              return { q: pos, choice: ch, correct: k.a === ch, answer: k.a, explain: k.e, points: k.a === ch ? RIGHT_POINTS : 0 };
            });
            for (const r of review) await put({ q: r.q, choice: r.choice, correct: r.correct, points: r.points });
            if (review.every((r) => r.correct)) await put({ q: -2, points: BONUS_POINTS });
            // a leitura só vale pontos depois que o quiz é finalizado
            const up = await c.db.from("wisdom_log").update({ points: READ_POINTS }).eq("user_id", c.userId).eq("day", day).eq("q", -1);
            if (up.error) throw new Error(up.error.message);
            const after = await state(c.db, c.userId, day, idx);
            return json({ available: true, ...after, review });
          }
          return json({ error: "Pedido inválido." }, 400);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
    },
  },
});
