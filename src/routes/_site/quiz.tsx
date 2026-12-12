import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Trophy } from "lucide-react";
import { useRef, useState } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { formatRef, getVerses, loadBooks, parseReference } from "@/lib/bible";
import { generatePassageQuiz, type PassageQ } from "@/lib/passageQuiz";
import { pageMeta } from "@/lib/ssr";
import { useAuth } from "@/lib/authContext";
import { QUIZ_THEMES, type QuizTheme } from "@/lib/quizThemes";
import { freeCheck, freeStart, freeSubmit, freeUsage } from "@/lib/wisdom";
import { QuizRunner, type RunnerApi } from "@/components/site/DailyQuiz";

export const Route = createFileRoute("/_site/quiz")({
  head: () => ({
    meta: pageMeta({
      title: "Quizzes",
      description: "Quizzes rápidos sobre a Bíblia: responda quantos quiser, ganhe pontos de Sabedoria e suba no ranking.",
      path: "/quiz",
    }),
  }),
  component: QuizHub,
});

function QuizHub() {
  const { ready, session, openAuth } = useAuth();
  const [theme, setTheme] = useState<QuizTheme | null>(null);
  const [tick, setTick] = useState(0);
  const usage = useQuery({ queryKey: ["quiz-free-usage", session?.user.id, tick], queryFn: freeUsage, enabled: ready && !!session, staleTime: 0 });

  const open = (t: QuizTheme) => {
    if (!session) {
      openAuth("generic", "signup");
      return;
    }
    setTheme(t);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <p className="kicker">Quiz</p>
      <h1 className="page-title !text-2xl">Quizzes da Palavra</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">
        Escolha um tema e responda 5 perguntas. Pode fazer quantos quiser: os pontos entram quando você finaliza e somam no ranking Sabedoria.
      </p>

      <Link to="/devocional-do-dia" search={{ quiz: 1 }} className="lift mt-5 flex items-center gap-3 rounded-2xl bg-[linear-gradient(135deg,#3f4a1f,#2a3315)] p-4 ring-1 ring-white/10">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl">📖</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--gold)]">Missão do dia</span>
          <span className="block text-base font-bold text-white">Quiz do devocional · 10 perguntas</span>
          <span className="block text-xs text-white/75">O mais desafiador, vale mais pontos.</span>
        </span>
        <ArrowRight size={18} className="shrink-0 text-white/80" />
      </Link>

      <PassageStudio />

      <div className="mt-8 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">Quizzes rápidos · 5 perguntas</h2>
        {usage.data && <span className="text-xs text-[var(--text-muted)]">Hoje: {usage.data.used}/{usage.data.cap} pts</span>}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {QUIZ_THEMES.map((t) => (
          <button key={t.id} type="button" onClick={() => open(t)} className="lift group flex items-center gap-3 rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] p-4 text-left hover:bg-[var(--surface-2)]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-2xl">{t.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold leading-tight">{t.title}</span>
              <span className="block text-xs text-[var(--text-muted)]">{t.desc}</span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-[var(--text-muted)] transition group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>

      <Link to="/sabedoria" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-strong)]">
        <Trophy size={16} /> Ver o ranking Sabedoria
      </Link>

      {theme && <ThemeQuiz theme={theme} onClose={() => { setTheme(null); setTick((n) => n + 1); }} />}
    </div>
  );
}

function ThemeQuiz({ theme, onClose }: { theme: QuizTheme; onClose: () => void }) {
  const picksRef = useRef<number[]>([]);
  const api: RunnerApi = {
    scoreLabel: `Sua nota em ${theme.title}`,
    shareLabel: `Quiz ${theme.title}`,
    total: 5,
    start: async () => {
      const r = await freeStart(theme.id);
      picksRef.current = r.picks;
      return { questions: r.questions };
    },
    check: (i, choice) => freeCheck(theme.id, picksRef.current[i]!, choice),
    finish: async (choices) => {
      const r = await freeSubmit(theme.id, picksRef.current, choices);
      return { points: r.points, correct: r.correct, total: r.total, ...(r.capped ? { note: "Limite de pontos de hoje nos quizzes rápidos atingido. Amanhã tem mais!" } : {}) };
    },
  };
  return <QuizRunner api={api} onClose={onClose} />;
}

const IDEAS = ["Salmos 23", "João 3", "Mateus 5", "Romanos 8", "Filipenses 4", "Lucas 15", "Isaías 40", "1 Coríntios 13"];

/** Gera um quiz de qualquer passagem. Estudo livre: confere na hora, sem pontos no ranking. */
function PassageStudio() {
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [play, setPlay] = useState<{ label: string; qs: PassageQ[]; seed: number } | null>(null);
  const last = useRef<{ label: string; verses: Awaited<ReturnType<typeof getVerses>> } | null>(null);

  const generate = async (input: string) => {
    setErr("");
    if (!input.trim()) { setErr("Escreva uma passagem, por exemplo: João 3 ou Salmos 23:1-6."); return; }
    setBusy(true);
    try {
      let src = last.current;
      const books = await loadBooks();
      const ref = parseReference(input, books);
      if (!ref) { setErr("Não encontrei essa passagem. Tente assim: João 3 ou Salmos 23:1-6."); return; }
      const label = formatRef(ref);
      if (!src || src.label !== label) src = { label, verses: await getVerses(ref) };
      last.current = src;
      const qs = generatePassageQuiz(src.verses, label, 5);
      if (qs.length < 3) { setErr("Essa passagem é curta demais para um quiz. Tente um capítulo inteiro."); return; }
      setPlay({ label, qs, seed: Date.now() });
    } catch {
      setErr("Não consegui carregar a passagem agora. Tente de novo.");
    } finally {
      setBusy(false);
    }
  };

  const qsRef = useRef<PassageQ[]>([]);
  qsRef.current = play?.qs ?? [];
  const api: RunnerApi | null = play && {
    scoreLabel: `Sua nota em ${play.label}`,
    shareLabel: `Quiz ${play.label}`,
    total: play.qs.length,
    start: async () => ({ questions: play.qs.map((q) => ({ q: q.q, o: q.o })) }),
    check: async (i, choice) => {
      const k = qsRef.current[i]!;
      return { ok: true, choice, correct: choice === k.a, answer: k.a, explain: k.e };
    },
    finish: async (choices) => ({
      points: 0,
      correct: choices.filter((c, i) => c === qsRef.current[i]?.a).length,
      total: qsRef.current.length,
      note: "Estudo livre: este quiz não vale pontos. Gere outro ou faça um quiz com pontos!",
    }),
  };

  return (
    <section className="mt-6 rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-[var(--stroke)]">
      <div className="flex items-center gap-2 text-[var(--brand-strong)]"><Sparkles size={18} /><span className="text-xs font-bold uppercase tracking-[0.16em]">Estude do seu jeito</span></div>
      <h2 className="mt-1 text-xl font-bold">Gere um quiz da passagem que você quer estudar</h2>
      <p className="mt-1 text-sm text-[var(--text-muted)]">Escolha um capítulo ou versículos. Não gostou? Gere outro e saem perguntas diferentes.</p>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); void generate(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: João 3 ou Salmos 23:1-6" className="min-h-[48px] min-w-0 flex-1 rounded-full border border-[var(--stroke)] bg-[var(--surface-2)] px-4 text-[15px] outline-none focus:border-[var(--brand)]" />
        <button type="submit" disabled={busy} className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-ink)] disabled:opacity-60"><BookOpen size={16} />{busy ? "Gerando…" : "Gerar quiz"}</button>
      </form>
      {err && <p className="mt-2 text-sm text-amber-400">{err}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {IDEAS.map((i) => (
          <button key={i} type="button" onClick={() => { setText(i); void generate(i); }} className="rounded-full border border-[var(--stroke)] px-3 py-1.5 text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--surface-2)]">{i}</button>
        ))}
      </div>
      {play && api && (
        <QuizRunner
          key={play.seed}
          api={api}
          onClose={() => setPlay(null)}
          onAgain={() => void generate(play.label)}
        />
      )}
    </section>
  );
}
