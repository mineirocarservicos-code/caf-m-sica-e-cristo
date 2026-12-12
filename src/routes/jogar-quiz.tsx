import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { QUIZ_THEMES, type QuizTheme } from "@/lib/quizThemes";
import { ThemeQuiz } from "@/components/site/QuizChooser";
import { BrandMark } from "@/components/site/Decor";

// Tela só do quiz (separada da tela inicial): abre depois de escolher no pop-up.
export const Route = createFileRoute("/jogar-quiz")({
  head: () => ({ meta: [{ title: "Quiz — Café, Música e Cristo" }, { name: "robots", content: "noindex" }] }),
  validateSearch: (s: Record<string, unknown>): { tema?: string } => (typeof s["tema"] === "string" ? { tema: s["tema"] } : {}),
  component: JogarQuiz,
});

function pick(tema: string | undefined, not?: string): QuizTheme {
  const exact = QUIZ_THEMES.find((t) => t.id === tema);
  if (exact) return exact;
  const list = QUIZ_THEMES.filter((t) => t.id !== not);
  return list[Math.floor(Math.random() * list.length)]!;
}

function JogarQuiz() {
  const router = useRouter();
  const { tema } = Route.useSearch();
  const { ready, session, openAuth } = useAuth();
  const [cur, setCur] = useState<{ theme: QuizTheme; seed: number }>(() => ({ theme: pick(tema), seed: 1 }));
  const leave = () => void router.navigate({ to: "/" });

  return (
    <div className="theme-dark min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]">
      {ready && !session ? (
        <div className="mx-auto flex min-h-[100dvh] max-w-sm flex-col items-center justify-center gap-4 px-6 text-center">
          <BrandMark className="h-16 w-16" />
          <p className="text-lg font-bold">Entre na sua conta para jogar e pontuar.</p>
          <button type="button" onClick={() => openAuth("generic", "signup")} className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 font-extrabold text-[var(--brand-ink)]">Entrar ou criar conta</button>
          <button type="button" onClick={leave} className="text-sm font-bold text-[var(--text-muted)]">Voltar ao início</button>
        </div>
      ) : (
        ready && (
          <ThemeQuiz
            key={cur.seed}
            theme={cur.theme}
            onClose={leave}
            onAgain={() => setCur((c) => ({ theme: pick(undefined, c.theme.id), seed: c.seed + 1 }))}
          />
        )
      )}
    </div>
  );
}
