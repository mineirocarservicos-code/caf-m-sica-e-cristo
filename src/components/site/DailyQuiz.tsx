import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Crown, Loader2, Trophy, X } from "lucide-react";
import { useEffect, useState } from "react";
import { finalMsg, quizPost, quizState, rightMsg, wrongMsg, type QuizState } from "@/lib/wisdom";
import { useAuth } from "@/lib/authContext";
import { ShareButton, type SharePayload } from "./ShareSheet";
import { makeQuizCard } from "@/lib/quizCard";

const TOTAL = 3;

/** Cartão e texto para compartilhar a nota. */
export function useQuizShare(points: number, correct: number): SharePayload {
  const { profile } = useAuth();
  const name = profile?.name?.trim() || "Participante";
  const url = typeof window !== "undefined" ? `${window.location.origin}/devocional-do-dia` : "https://cafemusicaecristo.com.br/devocional-do-dia";
  return {
    title: "Quiz da Sabedoria — Café, Música e Cristo",
    text: `Parabéns! Que o seu dia seja abençoado. Que a sua vida seja abençoada por Jesus! 🙏\n\nMinha nota no Quiz da Sabedoria hoje: ${points} pontos (${correct} de ${TOTAL} acertos).\n\nFaça você também o quiz:`,
    url,
    getImage: () => makeQuizCard({ name, points, correct, total: TOTAL }),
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
        Leia o devocional com calma e responda {total} perguntinhas. Ler vale 10 pontos, cada acerto vale 10, e quem acerta tudo leva mais 10. Se sair no meio, o quiz recomeça com outras perguntas.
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

function QuizModal({ index, onState, onClose }: { index: number; onState: (s: QuizState) => void; onClose: () => void }) {
  // Nada é salvo até o fim: se fechar ou voltar, o quiz recomeça com outras perguntas.
  const [round, setRound] = useState<QuizState | null>(null);
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<QuizState | null>(null);
  const start = useMutation({ mutationFn: () => quizPost({ action: "start" }), onSuccess: (s) => { if (s.done) { onState(s); setResult(s); } else setRound(s); } });
  const submit = useMutation({
    mutationFn: (ch: number[]) => quizPost({ action: "submit", picks: round!.picks!, choices: ch }),
    onSuccess: (s) => { const { review: _r, ...rest } = s; void _r; onState(rest); setResult(s); },
  });
  useEffect(() => { start.mutate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const questions = round?.questions ?? [];
  const q = questions[step];
  const review = result?.review ?? [];
  const correctCount = (result?.answers ?? []).filter((a) => a.correct).length;
  const share = useQuizShare(result?.points ?? 0, correctCount);

  const advance = () => {
    if (picked == null) return;
    const ch = [...choices, picked];
    setPicked(null);
    if (step + 1 >= TOTAL) submit.mutate(ch);
    else {
      setChoices(ch);
      setStep(step + 1);
    }
  };

  return (
    <div className="theme-dark fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div role="dialog" aria-label="Quiz do dia" className="dark-scroll relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in slide-in-from-bottom duration-300 sm:rounded-[2rem]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full bg-black/20 p-2 hover:bg-[var(--on)]/10">
          <X size={18} />
        </button>

        {result ? (
          <div className="pt-6 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--brand)]/20 text-4xl">{correctCount === TOTAL ? "🏆" : "🙌"}</span>
            <p className="mt-4 text-2xl font-extrabold">{finalMsg(correctCount, TOTAL).title}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">{finalMsg(correctCount, TOTAL).text}</p>
            <p className="mt-4 rounded-2xl bg-[var(--surface-2)] py-3 text-lg font-extrabold text-[var(--brand-strong)]">
              Você fez {result.points ?? 0} pontos hoje · {correctCount}/{TOTAL} acertos
            </p>
            {review.length > 0 && (
              <ul className="mt-4 space-y-2 text-left">
                {review.map((r, i) => (
                  <li key={i} className={`rounded-2xl p-3 text-sm ${r.correct ? "bg-green-500/15 ring-1 ring-green-400/40" : "bg-amber-500/10 ring-1 ring-amber-400/30"}`}>
                    <p className="font-extrabold">{r.correct ? rightMsg(i + index) : wrongMsg(i + index)}</p>
                    <p className="mt-1 text-[var(--text)]/85">{questions[i]?.q}</p>
                    {!r.correct && questions[i] && <p className="mt-1 font-bold text-[var(--brand-strong)]">Resposta certa: {questions[i]!.o[r.answer]}</p>}
                    <p className="mt-1 text-[var(--text)]/80">{r.explain}</p>
                  </li>
                ))}
              </ul>
            )}
            <ShareButton payload={share} label=" Compartilhar minha nota" size={17} className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]" />
            <Link to="/sabedoria" onClick={onClose} className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[var(--on)]/20 px-6 text-[15px] font-extrabold">
              <Trophy size={17} /> Ver o ranking Sabedoria
            </Link>
            <button type="button" onClick={onClose} className="mt-1 min-h-[44px] w-full text-sm font-bold text-[var(--text-muted)]">Fechar</button>
          </div>
        ) : start.error || submit.error ? (
          <div className="pt-8 text-center">
            <p className="text-sm text-red-300">{((start.error ?? submit.error) as Error).message}</p>
            <button type="button" onClick={onClose} className="mt-4 min-h-[44px] w-full text-sm font-bold">Fechar</button>
          </div>
        ) : !q || submit.isPending ? (
          <p className="py-14 text-center text-[var(--text-muted)]"><Loader2 className="mx-auto mb-2 animate-spin" />{submit.isPending ? "Conferindo suas respostas…" : "Preparando suas perguntas…"}</p>
        ) : (
          <div className="pt-2">
            <div className="flex items-center gap-2 pr-10">
              {questions.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-[var(--brand)]" : i === step ? "bg-[var(--brand)]/60" : "bg-[var(--on)]/10"}`} />
              ))}
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--brand-strong)]">Pergunta {step + 1} de {TOTAL}</p>
            <p className="mt-1 text-xl font-extrabold leading-snug">{q.q}</p>
            <div className="mt-4 space-y-2">
              {q.o.map((o, i) => (
                <button key={i} type="button" onClick={() => setPicked(i)} className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold transition ${picked === i ? "border-[var(--brand)] bg-[var(--brand)]/15" : "border-[var(--on)]/10 hover:border-[var(--brand)]/60"}`}>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--on)]/10 text-xs font-extrabold">{"ABCD"[i]}</span>
                  <span className="flex-1">{o}</span>
                </button>
              ))}
            </div>
            <button type="button" disabled={picked == null} onClick={advance} className="mt-4 inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)] disabled:opacity-40">
              {step + 1 >= TOTAL ? "Finalizar e ver minha nota" : "Próxima pergunta"}
            </button>
            <p className="mt-3 text-center text-xs text-[var(--text-muted)]">Se sair agora, o quiz recomeça com outras perguntas.</p>
          </div>
        )}
      </div>
    </div>
  );
}
