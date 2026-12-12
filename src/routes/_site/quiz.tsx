import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Trophy } from "lucide-react";
import { useRef, useState } from "react";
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

      <div className="mt-6 flex items-center justify-between gap-3">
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
