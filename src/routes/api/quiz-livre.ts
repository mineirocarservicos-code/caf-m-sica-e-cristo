import { createFileRoute } from "@tanstack/react-router";
import { QUIZ_THEMES } from "@/lib/quizThemes";

// Quizzes rápidos por tema: 5 perguntas, quantos a pessoa quiser. Os pontos só entram ao finalizar
// e alimentam o mesmo ranking Sabedoria. O gabarito fica só aqui no servidor.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const PER_QUIZ = 5;
const POINTS_PER_RIGHT = 2;
const DAILY_CAP = 50; // pontos por dia nos quizzes rápidos

function todayKey(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

async function context(request: Request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return { error: json({ error: "Entre na sua conta para pontuar." }, 401) };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return { error: json({ error: "Sessão inválida. Entre de novo." }, 401) };
  const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  return { userId: data.user.id, db };
}

async function usedToday(db: { from: (t: string) => any }, userId: string, day: string): Promise<number> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, error } = await db.from("wisdom_free").select("points").eq("user_id", userId).eq("day", day);
  if (error) throw new Error(error.message);
  return ((data ?? []) as { points: number }[]).reduce((s, r) => s + r.points, 0);
}

export const Route = createFileRoute("/api/quiz-livre")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const c = await context(request);
          if ("error" in c) return c.error;
          const used = await usedToday(c.db, c.userId, todayKey());
          return json({ used, cap: DAILY_CAP, perQuiz: PER_QUIZ });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
      POST: async ({ request }) => {
        try {
          const c = await context(request);
          if ("error" in c) return c.error;
          const body = (await request.json().catch(() => ({}))) as { action?: string; theme?: string; pick?: unknown; picks?: unknown; choices?: unknown; choice?: unknown };
          const { BANK } = await import("@/lib/quizBank.server");
          const theme = String(body.theme ?? "");
          const bank = BANK[theme];
          if (!bank || !QUIZ_THEMES.some((t) => t.id === theme)) return json({ error: "Quiz não encontrado." }, 400);
          const day = todayKey();

          if (body.action === "start") {
            // Não repete: primeiro as perguntas que a pessoa ainda não viu; se acabarem, as vistas há mais tempo.
            const seenRes = await c.db.from("wisdom_free_seen").select("q,seen_at").eq("user_id", c.userId).eq("theme", theme);
            const seenAt = new Map<number, number>();
            if (!seenRes.error) for (const r of (seenRes.data ?? []) as { q: number; seen_at: string }[]) seenAt.set(r.q, Date.parse(r.seen_at));
            const fresh = shuffle(bank.map((_, i) => i).filter((i) => !seenAt.has(i)));
            const older = bank.map((_, i) => i).filter((i) => seenAt.has(i)).sort((a, b) => seenAt.get(a)! - seenAt.get(b)! || Math.random() - 0.5);
            const picks = shuffle([...fresh, ...older].slice(0, PER_QUIZ));
            if (!seenRes.error) {
              const now = new Date().toISOString();
              await c.db.from("wisdom_free_seen").upsert(picks.map((q) => ({ user_id: c.userId, theme, q, seen_at: now })), { onConflict: "user_id,theme,q" });
            }
            const questions = picks.map((i) => ({ q: bank[i]!.q, o: bank[i]!.o }));
            const used = await usedToday(c.db, c.userId, day);
            return json({ picks, questions, used, cap: DAILY_CAP });
          }

          if (body.action === "check") {
            const i = Number(body.pick);
            const choice = Number(body.choice);
            const k = bank[i];
            if (!k || !Number.isInteger(choice) || choice < 0 || choice > 4) return json({ error: "Resposta inválida." }, 400);
            return json({ ok: true, choice, correct: k.a === choice, answer: k.a, explain: k.e });
          }

          if (body.action === "submit") {
            const picks = body.picks as number[] | undefined;
            const choices = body.choices as number[] | undefined;
            const ok =
              Array.isArray(picks) && Array.isArray(choices) && picks.length === PER_QUIZ && choices.length === PER_QUIZ &&
              new Set(picks).size === PER_QUIZ && picks.every((p) => Number.isInteger(p) && !!bank[p]) &&
              choices.every((x) => Number.isInteger(x) && x >= 0 && x <= 4);
            if (!ok) return json({ error: "Resposta inválida." }, 400);
            const correct = picks!.filter((p, n) => bank[p]!.a === choices![n]).length;
            const used = await usedToday(c.db, c.userId, day);
            const points = Math.max(0, Math.min(correct * POINTS_PER_RIGHT, DAILY_CAP - used));
            const { error } = await c.db.from("wisdom_free").insert({ user_id: c.userId, day, theme, correct, total: PER_QUIZ, points });
            if (error) throw new Error(error.message);
            return json({ correct, total: PER_QUIZ, points, used: used + points, cap: DAILY_CAP, capped: correct * POINTS_PER_RIGHT > points });
          }
          return json({ error: "Pedido inválido." }, 400);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
    },
  },
});
