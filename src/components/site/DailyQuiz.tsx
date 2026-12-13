import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Crown, Loader2, Trophy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { OuvirButton } from "@/components/site/OuvirButton";
import { finalMsg, quizCheck, quizPost, quizState, rightMsg, wrongMsg, type CheckResult, type QuizState } from "@/lib/wisdom";
import { useAuth } from "@/lib/authContext";
import { ShareButton, type SharePayload } from "./ShareSheet";
import { ChallengeButton } from "./ChallengeButton";
import { makeQuizCard } from "@/lib/quizCard";
import { BrandMark } from "./Decor";
import { GameMenu } from "@/components/site/GameMenu";
import { setSfxMuted, sfx, sfxMuted } from "@/lib/sfx";

const TOTAL = 10;

/** Cartão e texto para compartilhar a nota. */
export function useQuizShare(points: number, correct: number, total: number = TOTAL, label = "Quiz do Devocional", path = "/devocional-do-dia"): SharePayload {
  const { profile } = useAuth();
  const name = profile?.name?.trim() || "Participante";
  const url = typeof window !== "undefined" ? `${window.location.origin}${path}` : `https://cafemusicaecristo.com.br${path}`;
  return {
    title: `${label} — Café, Música e Cristo`,
    text: `${points > 0 ? `Fiz ${points} pontos` : `Acertei ${correct} de ${total}`} no ${label} hoje (${correct} de ${total} acertos). 🙌\n\nVem fazer comigo o teste! Será que você acerta mais que eu? Que o seu dia seja abençoado por Jesus! 🙏\n\nResponda o quiz:`,
    url,
    getImage: () => makeQuizCard({ name, points, correct, total, label }),
    imageName: "quiz-sabedoria.png",
  };
}

const READ_SECONDS = 20;

/** Quiz do devocional do dia: ler, responder, ganhar pontos de Sabedoria. */
export function DailyQuiz({ index }: { index: number }) {
  const { ready, session, openAuth } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [wait, setWait] = useState(READ_SECONDS);

  useEffect(() => {
    const t = setInterval(() => setWait((w) => (w > 0 ? w - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const st = useQuery({
    queryKey: ["quiz-state", session?.user.id],
    queryFn: quizState,
    enabled: ready && !!session,
    staleTime: 0,
  });
  const setState = (s: QuizState) => qc.setQueryData(["quiz-state", session?.user.id], s);
  const read = useMutation({ mutationFn: () => quizPost({ action: "read" }), onSuccess: (s) => { setState(s); setOpen(true); } });

  if (st.data && !st.data.available) return null;
  const s = st.data;
  const total = TOTAL;
  const doneCorrect = (s?.answers ?? []).filter((a) => a.correct).length;
  const sharePayload = useQuizShare(s?.points ?? 0, doneCorrect);

  return (
    <section className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--brand)]/25 via-[var(--surface-2)] to-[var(--surface-2)] p-5 ring-1 ring-[var(--brand)]/30">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand)]">
        <Crown size={15} /> Quiz do dia
      </p>
      <h2 className="mt-1 text-2xl font-extrabold leading-tight">Ganhe pontos de Sabedoria</h2>
      <p className="mt-1 text-[15px] leading-relaxed text-[var(--text-muted)]">
        Leia o devocional com calma e responda {total} perguntas, mais desafiadoras que os quizzes rápidos. Cada acerto vale 10 pontos, então a nota vai de 0 a 100. Cada pergunta tem 10 segundos. Se sair no meio, o quiz recomeça do zero, sem pontuar.
      </p>

      <div className="mt-4">
        {!ready || (session && st.isLoading) ? (
          <p className="text-sm text-[var(--text-muted)]">Carregando…</p>
        ) : !session ? (
          <>
            <button type="button" onClick={() => openAuth("generic", "signup")} className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)] sm:w-auto">
              Criar conta grátis e participar
            </button>
            <p className="mt-2 text-xs text-[var(--text-muted)]">Seu nome, foto e cidade aparecem no ranking. É grátis!</p>
          </>
        ) : st.error ? (
          <p className="text-sm text-[var(--text-muted)]">{(st.error as Error).message}</p>
        ) : s?.done ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[var(--brand)]/20 px-4 py-2 text-sm font-extrabold text-[var(--brand)]">Hoje você fez {s.points} pontos 🎉</span>
            <ShareButton payload={sharePayload} label=" Compartilhar minha nota" className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-strong)]" size={16} />
            <ChallengeButton kind="devocional" score={`${s.points} pontos`} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-strong)]" label=" 🎯 Desafiar um amigo" />
            <Link to="/sabedoria" className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-ink)]">
              <Trophy size={16} /> Ver ranking
            </Link>
          </div>
        ) : s?.read ? (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)] sm:w-auto">
            Começar o quiz
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={wait > 0 || read.isPending}
              onClick={() => read.mutate()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)] disabled:opacity-60 sm:w-auto"
            >
              {read.isPending ? <Loader2 size={17} className="animate-spin" /> : <Check size={17} />}
              {wait > 0 ? `Leia com calma… ${wait}s` : "Li o devocional, quero o quiz"}
            </button>
            {read.error && <p className="mt-2 text-sm text-red-300">{(read.error as Error).message}</p>}
          </>
        )}
      </div>

      {open && s && <QuizModal index={index} onState={setState} onClose={() => setOpen(false)} />}
    </section>
  );
}

const CONFETTI = ["#e0a94a", "#9ab944", "#f2ebdd", "#e8806a", "#7fb7e6", "#d9bd83"];

/** Confete e emojis animados para comemorar. */
function Celebration({ count = 26, emojis = ["🙌", "💛", "🙏", "✨", "🎉"] }: { count?: number; emojis?: string[] }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="confetti-bit"
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI[i % CONFETTI.length],
            ["--delay" as string]: `${(i % 9) * 0.22}s`,
            ["--dur" as string]: `${2.1 + (i % 5) * 0.35}s`,
            ["--rot" as string]: `${360 + (i % 4) * 180}deg`,
            ["--fall" as string]: "520px",
          }}
        />
      ))}
      {emojis.map((e, i) => (
        <span key={e} className="float-up absolute bottom-10 text-2xl" style={{ left: `${12 + i * 19}%`, ["--delay" as string]: `${i * 0.45}s` }}>
          {e}
        </span>
      ))}
    </div>
  );
}

export type RunnerApi = {
  start: () => Promise<{ questions: { q: string; o: string[] }[]; done?: boolean }>;
  check: (index: number, choice: number) => Promise<CheckResult>;
  finish: (choices: number[]) => Promise<{ points: number; correct: number; total: number; note?: string }>;
  /** Texto do cartão final. */
  scoreLabel: string;
  shareLabel: string;
  /** Quantas perguntas (para a legenda). */
  total: number;
  /** Tema mostrado junto da pergunta. */
  title?: string;
  /** Link que vai junto ao compartilhar. */
  sharePath?: string;
  /** Ranking mostrado no fim (sem isso, não mostra o botão). */
  rankingTo?: "/sabedoria" | "/ranking-jogo";
};

/** Daily: o quiz do devocional (10 perguntas, vale no ranking). */
function QuizModal({ index, onState, onClose }: { index: number; onState: (s: QuizState) => void; onClose: () => void }) {
  const roundRef = useRef<QuizState | null>(null);
  const api: RunnerApi = {
    scoreLabel: "Sua nota no Quiz do Devocional",
    shareLabel: "Quiz do Devocional",
    sharePath: "/devocional-do-dia",
    rankingTo: "/sabedoria",
    total: TOTAL,
    start: async () => {
      const s = await quizPost({ action: "start" });
      if (s.done) onState(s);
      roundRef.current = s;
      return { questions: s.questions ?? [], done: !!s.done };
    },
    check: (i, choice) => quizCheck(roundRef.current!.picks![i]!, choice),
    finish: async () => {
      if (roundRef.current?.done) {
        const d = roundRef.current;
        return { points: d.points ?? 0, correct: (d.answers ?? []).filter((a) => a.correct).length, total: TOTAL };
      }
      const s = await quizPost({ action: "submit", picks: roundRef.current!.picks! });
      const { review: _r, ...rest } = s; void _r;
      onState(rest);
      return { points: s.points ?? 0, correct: (s.answers ?? []).filter((a) => a.correct).length, total: TOTAL };
    },
  };
  return <QuizRunner api={api} index={index} onClose={onClose} />;
}

/** Roda um quiz (do devocional ou de um tema): pergunta, feedback na hora e cartão final. */
export function QuizRunner({ api, index = 0, onClose, onAgain }: { api: RunnerApi; index?: number; onClose: () => void; onAgain?: () => void }) {
  // Nada pontua até finalizar: se fechar ou voltar, o quiz recomeça com outras perguntas.
  const total = api.total;
  const [questions, setQuestions] = useState<{ q: string; o: string[] }[]>([]);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<CheckResult | null>(null);
  const [choices, setChoices] = useState<number[]>([]);
  const [result, setResult] = useState<{ points: number; correct: number; total: number; note?: string } | null>(null);
  const start = useMutation({
    mutationFn: () => api.start(),
    onSuccess: async (r) => {
      if (r.done) setResult(await api.finish([]));
      else setQuestions(r.questions);
    },
  });
  const check = useMutation({
    mutationFn: (v: { i: number; choice: number }) => api.check(v.i, v.choice),
    onSuccess: (r) => { setFeedback(r); sfx(r.choice === 4 ? "timeout" : r.correct ? "right" : "wrong"); },
  });
  const submit = useMutation({ mutationFn: (ch: number[]) => api.finish(ch), onSuccess: (r) => { setResult(r); sfx("win"); } });
  // Cronômetro: 10 segundos por pergunta. Acabou o tempo, conta como errada.
  const SECONDS = 10;
  const [left, setLeft] = useState(SECONDS);
  const [muted, setMuted] = useState(false);
  useEffect(() => { setMuted(sfxMuted()); }, []);
  const [paused, setPaused] = useState(false);
  const running = !paused && questions.length > 0 && !feedback && !check.isPending && !result && !submit.isPending;
  useEffect(() => { setLeft(SECONDS); }, [step, questions.length]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, step]);
  useEffect(() => {
    if (!running) return;
    if (left === 0) { setPicked(null); check.mutate({ i: step, choice: 4 }); }
    else if (left <= 3) sfx("tick");
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { start.mutate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const q = questions[step];
  const correctCount = result?.correct ?? 0;
  const share = useQuizShare(result?.points ?? 0, correctCount, result?.total ?? total, api.shareLabel, api.sharePath);

  const choose = (i: number) => {
    if (feedback || check.isPending || !questions.length) return;
    setPicked(i);
    check.mutate({ i: step, choice: i });
  };
  const advance = () => {
    const ch = [...choices, feedback!.choice];
    setFeedback(null);
    setPicked(null);
    if (step + 1 >= total) submit.mutate(ch);
    else {
      setChoices(ch);
      setStep(step + 1);
    }
  };

  const fim = result ? finalMsg(correctCount, result.total) : finalMsg(0, 0);
  return (
    <div className="theme-dark fixed inset-0 z-[95] flex flex-col items-center justify-end p-0 sm:flex-row sm:justify-center sm:p-4">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      {/* Marca do quiz preenchendo o espaço de cima (só no celular) */}
      <div className="pointer-events-none relative flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-1 overflow-hidden px-6 text-center sm:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(224,169,74,.18),transparent_65%)]" />
        <BrandMark className="relative h-16 w-16 max-h-[18dvh]" />
        <p className="relative mt-1 text-[11px] font-extrabold uppercase tracking-[0.4em] text-[var(--gold)]">Quiz</p>
        <p className="display relative text-3xl font-semibold leading-none text-[var(--text)]">Café, Música e <span className="text-[var(--brand-strong)]">Cristo</span></p>
        <p className="relative mt-1 text-sm italic text-[var(--text-muted)]">Crescendo e aprendendo na Palavra</p>
      </div>
      <div role="dialog" aria-label="Quiz do dia" className="dark-scroll relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in slide-in-from-bottom duration-300 sm:rounded-[2rem]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute left-3 top-3 z-10 rounded-full bg-black/20 p-2 hover:bg-[var(--on)]/10">
          <X size={18} />
        </button>
        {!result && questions.length > 0 && (
          <div className="absolute right-4 top-3 z-10 flex items-center gap-2">
            <button type="button" aria-label={muted ? "Ligar sons" : "Silenciar"} onClick={() => { const m = !muted; setMuted(m); setSfxMuted(m); }} className="rounded-full bg-black/20 px-2 py-1 text-base">{muted ? "🔇" : "🔊"}</button>
            {typeof window !== "undefined" && window.location.pathname.startsWith("/quiz") && <GameMenu title="Jogo da Sabedoria" howTo="Responda as perguntas da Bíblia antes de o tempo (10 segundos) acabar. Cada acerto vale pontos e entra no ranking." onPause={() => setPaused(true)} onResume={() => setPaused(false)} />}
            <span className={`flex h-14 min-w-[3.5rem] items-center justify-center rounded-full border-4 px-2 text-3xl font-black tabular-nums ${left <= 3 ? "animate-pulse border-red-400 text-red-300" : "border-[var(--brand)] text-[var(--text)]"}`}>{left}</span>
          </div>
        )}

        {result ? (
          <div className="relative overflow-hidden pt-4 text-center">
            {fim.festa && <Celebration count={34} emojis={correctCount === result.total ? ["🏆", "🎉", "🙌", "💛", "✨"] : ["🙏", "💛", "✨", "🙌"]} />}
            <div className="relative">
              <span className="trophy-bounce mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--brand)]/20 text-6xl">{fim.emoji}</span>
              <p className="pop-in mt-3 text-3xl font-extrabold">{fim.head}</p>
              <p className="mt-1 text-lg font-bold text-[var(--brand-strong)]">{fim.title}</p>
              <p className="mt-2 px-2 text-[15px] leading-relaxed text-[var(--text-muted)]">{fim.text}</p>
              <OuvirButton className="mt-3 !bg-[var(--brand)]/15 !text-[var(--text)]" texto={`${fim.head}. ${fim.title}. ${fim.text}`} />
              <div className="mx-auto mt-4 rounded-3xl bg-[var(--surface-2)] px-4 py-4 ring-1 ring-[var(--brand)]/30">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--gold)]">{api.scoreLabel}</p>
                <p className="pop-in mt-1 text-5xl font-extrabold text-[var(--brand-strong)]">{result.points}<span className="ml-1 text-base font-bold text-[var(--text-muted)]">pontos</span></p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{correctCount} de {result.total} acertos</p>{result.note && <p className="mt-1 text-xs text-[var(--gold)]">{result.note}</p>}
              </div>
              <ShareButton payload={share} label=" Compartilhar minha nota" size={17} className="mt-4 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]" />
              <ChallengeButton kind={api.sharePath === "/quiz" ? "quiz" : "devocional"} score={`${result.points} pontos`} className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[var(--brand)] px-6 text-sm font-extrabold text-[var(--brand-strong)]" />
              {onAgain && (
                <button type="button" onClick={onAgain} className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[var(--brand)] px-6 text-sm font-extrabold text-[var(--brand-strong)]">Gerar outro quiz</button>
              )}
              {api.rankingTo && <Link to={api.rankingTo} onClick={onClose} className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--on)]/20 px-6 text-sm font-bold">
                <Trophy size={16} /> Ver o ranking Sabedoria
              </Link>}
              <button type="button" onClick={onClose} className="mt-1 min-h-[40px] w-full text-sm font-semibold text-[var(--text-muted)]">Fechar</button>
            </div>
          </div>
        ) : start.error || submit.error ? (
          <div className="pt-8 text-center">
            <p className="text-sm text-red-300">{((start.error ?? submit.error) as Error).message}</p>
            <button type="button" onClick={onClose} className="mt-4 min-h-[44px] w-full text-sm font-bold">Fechar</button>
          </div>
        ) : !q || submit.isPending ? (
          <p className="py-14 text-center text-[var(--text-muted)]"><Loader2 className="mx-auto mb-2 animate-spin" />{submit.isPending ? "Contando seus pontos…" : "Preparando suas perguntas…"}</p>
        ) : (
          <div className="pt-2">
            <div className="flex items-center gap-2 pt-16">
              {questions.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step || (i === step && feedback) ? "bg-[var(--brand)]" : i === step ? "bg-[var(--brand)]/50" : "bg-[var(--on)]/10"}`} />
              ))}
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--brand-strong)]">{api.title ? `${api.title} · ` : ""}Pergunta {step + 1} de {total}</p>
            <p className="mt-1 text-xl font-extrabold leading-snug">{q.q}</p>
            <div className="mt-4 space-y-2">
              {q.o.map((o, i) => {
                const chosen = feedback ? feedback.choice === i : picked === i;
                const isRight = !!feedback && feedback.answer === i;
                const cls = feedback
                  ? isRight
                    ? "border-green-400 bg-green-500/20"
                    : chosen
                      ? "border-amber-400 bg-amber-500/15"
                      : "border-[var(--on)]/10 opacity-60"
                  : chosen
                    ? "border-[var(--brand)] bg-[var(--brand)]/15"
                    : "border-[var(--on)]/10 hover:border-[var(--brand)]/60";
                return (
                  <button key={i} type="button" disabled={!!feedback || check.isPending} onClick={() => choose(i)} className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold transition ${cls}`}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--on)]/10 text-xs font-extrabold">{"ABCD"[i]}</span>
                    <span className="flex-1">{o}</span>
                    {isRight && <Check size={18} className="text-green-300" />}
                  </button>
                );
              })}
            </div>
            {check.isPending && <p className="mt-3 text-center text-sm text-[var(--text-muted)]">Conferindo…</p>}
            {check.error && <p className="mt-3 text-center text-sm text-red-300">{(check.error as Error).message}</p>}
            {feedback && (
              <div className={`relative mt-4 overflow-hidden rounded-2xl p-4 pop-in ${feedback.correct ? "bg-green-500/15 ring-1 ring-green-400/40" : "bg-amber-500/10 ring-1 ring-amber-400/30"}`}>
                {feedback.correct && <Celebration count={14} emojis={["🙌", "💛"]} />}
                <div className="relative">
                  <p className="text-lg font-extrabold">{feedback.choice === 4 ? "⏰ O tempo acabou! Vamos para a próxima." : feedback.correct ? rightMsg(step + index) : wrongMsg(step + index)}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text)]/85">{feedback.explain}</p>
                  <p className="mt-2 text-sm font-bold text-[var(--brand-strong)]">{feedback.correct ? "+10 pontos de Sabedoria ao finalizar" : "Sem pontos nesta, mas segue firme!"}</p>
                  <button type="button" onClick={advance} className="mt-3 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]">
                    {step + 1 >= total ? "Finalizar e ver minha nota" : "Próxima pergunta"}
                  </button>
                </div>
              </div>
            )}
            {!feedback && <p className="mt-3 text-center text-xs text-[var(--text-muted)]">Os pontos só entram quando você finalizar. Se sair, recomeça com outras perguntas.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
