import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useRef, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { QUIZ_THEMES, type QuizTheme } from "@/lib/quizThemes";
import { freeCheck, freeStart, freeSubmit } from "@/lib/wisdom";
import { QuizRunner, type RunnerApi } from "./DailyQuiz";

/** Quiz de um tema (5 perguntas, vale pontos). Sair sem finalizar não guarda nada. */
export function ThemeQuiz({ theme, onClose, onAgain }: { theme: QuizTheme; onClose: () => void; onAgain?: () => void }) {
  const picksRef = useRef<number[]>([]);
  const api: RunnerApi = {
    scoreLabel: `Sua nota em ${theme.title}`,
    shareLabel: `Quiz ${theme.title}`,
    title: `${theme.emoji} ${theme.title}`,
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
  return onAgain ? <QuizRunner api={api} onClose={onClose} onAgain={onAgain} /> : <QuizRunner api={api} onClose={onClose} />;
}

function randomTheme(not?: string): QuizTheme {
  const list = QUIZ_THEMES.filter((t) => t.id !== not);
  return list[Math.floor(Math.random() * list.length)]!;
}

/** Pop-up da tela inicial: quiz do devocional, quiz surpresa (tema sorteado) ou escolher um tema. */
export function QuizChooser({ onClose }: { onClose: () => void }) {
  const { session, openAuth } = useAuth();
  const [play, setPlay] = useState<{ theme: QuizTheme; seed: number } | null>(null);

  const start = (t: QuizTheme) => {
    if (!session) {
      onClose();
      openAuth("generic", "signup");
      return;
    }
    setPlay({ theme: t, seed: Date.now() });
  };

  if (play) {
    return (
      <ThemeQuiz
        key={play.seed}
        theme={play.theme}
        onClose={onClose}
        onAgain={() => setPlay({ theme: randomTheme(play.theme.id), seed: Date.now() })}
      />
    );
  }

  return (
    <div className="theme-dark fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div role="dialog" aria-label="Escolha seu quiz" className="dark-scroll relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 sm:rounded-[2rem]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full bg-black/20 p-2 hover:bg-[var(--on)]/10"><X size={18} /></button>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-[var(--gold)]">Quiz</p>
        <h2 className="mt-1 text-2xl font-extrabold">Qual quiz você quer fazer?</h2>

        <Link to="/devocional-do-dia" search={{ quiz: 1 }} onClick={onClose} className="lift mt-4 flex items-center gap-3 rounded-2xl bg-[linear-gradient(135deg,#3f4a1f,#2a3315)] p-4 ring-1 ring-white/10">
          <span className="text-3xl">📖</span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">Quiz do devocional</span>
            <span className="block text-xs text-white/75">Leia o estudo do dia e responda 10 perguntas. Vale ranking.</span>
          </span>
        </Link>

        <button type="button" onClick={() => start(randomTheme())} className="lift mt-3 flex w-full items-center gap-3 rounded-2xl bg-[var(--surface-2)] p-4 text-left ring-1 ring-[var(--brand)]/40">
          <span className="text-3xl">🎲</span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">Quiz surpresa</span>
            <span className="block text-xs text-[var(--text-muted)]">Sorteia um tema e 5 perguntas. Quer outro? É só gerar de novo.</span>
          </span>
        </button>

        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">Ou escolha um tema</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {QUIZ_THEMES.map((t) => (
            <button key={t.id} type="button" onClick={() => start(t)} className="flex items-center gap-2 rounded-xl border border-[var(--stroke)] bg-[var(--surface-2)] px-3 py-3 text-left text-sm font-bold leading-tight hover:bg-[var(--surface-3)]">
              <span className="text-xl">{t.emoji}</span>{t.title}
            </button>
          ))}
        </div>

        <Link to="/quiz" onClick={onClose} className="mt-4 block text-center text-sm font-bold text-[var(--brand-strong)] underline-offset-4 hover:underline">Gerar quiz de uma passagem da Bíblia</Link>
      </div>
    </div>
  );
}
