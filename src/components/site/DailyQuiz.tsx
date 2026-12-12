import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Crown, Loader2, Trophy, X } from "lucide-react";
import { useEffect, useState } from "react";
import { DEVOTIONALS } from "@/lib/devotionalData";
import { finalMsg, quizPost, quizState, rightMsg, wrongMsg, type QuizState } from "@/lib/wisdom";
import { useAuth } from "@/lib/authContext";

const READ_SECONDS = 20;

/** Quiz do devocional do dia: ler, responder, ganhar pontos de Sabedoria. */
export function DailyQuiz({ index }: { index: number }) {
  const { ready, session, openAuth } = useAuth();
  const qc = useQueryClient();
  const extra = DEVOTIONALS[index];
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

  if (!extra) return null;
  if (st.data && !st.data.available) return null;
  const s = st.data;
  const answered = s?.answers?.length ?? 0;
  const total = extra.qs.length;

  return (
    <section className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--brand)]/25 via-[var(--surface-2)] to-[var(--surface-2)] p-5 ring-1 ring-[var(--brand)]/30">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand)]">
        <Crown size={15} /> Quiz do dia
      </p>
      <h2 className="mt-1 text-2xl font-extrabold leading-tight">Ganhe pontos de Sabedoria</h2>
      <p className="mt-1 text-[15px] leading-relaxed text-[var(--text-muted)]">
        Leia o devocional com calma e responda {total} perguntinhas. Ler vale 10 pontos, cada acerto vale 10, e quem acerta tudo leva mais 10.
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
            <button type="button" onClick={() => setOpen(true)} className="text-sm font-bold text-[var(--text-muted)] underline">Ver respostas</button>
            <Link to="/sabedoria" className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-ink)]">
              <Trophy size={16} /> Ver ranking
            </Link>
          </div>
        ) : s?.read ? (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)] sm:w-auto">
            {answered ? `Continuar o quiz (${answered}/${total})` : "Começar o quiz"}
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

      {open && s && <QuizModal index={index} state={s} onState={setState} onClose={() => setOpen(false)} />}
    </section>
  );
}

function QuizModal({ index, state, onState, onClose }: { index: number; state: QuizState; onState: (s: QuizState) => void; onClose: () => void }) {
  const extra = DEVOTIONALS[index]!;
  const total = extra.qs.length;
  const answers = state.answers ?? [];
  // pergunta mostrada: a próxima sem resposta (ou, no fim, o resultado)
  const [view, setView] = useState<number>(() => Math.min(answers.length, total));
  const [picked, setPicked] = useState<number | null>(null);
  const send = useMutation({
    mutationFn: (v: { q: number; choice: number }) => quizPost({ action: "answer", ...v }),
    onSuccess: (s) => onState(s),
  });

  const done = view >= total;
  const ans = answers.find((a) => a.q === view);
  const q = extra.qs[view];
  const correctCount = answers.filter((a) => a.correct).length;

  const choose = (c: number) => {
    if (ans || send.isPending) return;
    setPicked(c);
    send.mutate({ q: view, choice: c });
  };
  const next = () => {
    setPicked(null);
    setView((v) => v + 1);
  };

  return (
    <div className="theme-dark fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div role="dialog" aria-label="Quiz do dia" className="dark-scroll relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in slide-in-from-bottom duration-300 sm:rounded-[2rem]">
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full bg-black/20 p-2 hover:bg-[var(--on)]/10">
          <X size={18} />
        </button>

        {done ? (
          <div className="pt-6 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--brand)]/20 text-4xl">{correctCount === total ? "🏆" : "🙌"}</span>
            <p className="mt-4 text-2xl font-extrabold">{finalMsg(correctCount, total).title}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">{finalMsg(correctCount, total).text}</p>
            <p className="mt-4 rounded-2xl bg-[var(--surface-2)] py-3 text-lg font-extrabold text-[var(--brand)]">
              Você fez {state.points ?? 0} pontos hoje · {correctCount}/{total} acertos
            </p>
            <Link to="/sabedoria" onClick={onClose} className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]">
              <Trophy size={17} /> Ver o ranking Sabedoria
            </Link>
            <button type="button" onClick={onClose} className="mt-2 min-h-[44px] w-full text-sm font-bold text-[var(--text-muted)]">Fechar</button>
          </div>
        ) : (
          <div className="pt-2">
            <div className="flex items-center gap-2 pr-10">
              {extra.qs.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < view || (i === view && ans) ? "bg-[var(--brand)]" : i === view ? "bg-[var(--brand)]/50" : "bg-[var(--on)]/10"}`} />
              ))}
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--brand)]">Pergunta {view + 1} de {total}</p>
            <p className="mt-1 text-xl font-extrabold leading-snug">{q!.q}</p>

            <div className="mt-4 space-y-2">
              {q!.o.map((o, i) => {
                const chosen = ans ? ans.choice === i : picked === i;
                const isRight = !!ans && ans.answer === i;
                const cls = ans
                  ? isRight
                    ? "border-green-400 bg-green-500/20"
                    : chosen
                      ? "border-amber-400 bg-amber-500/15"
                      : "border-[var(--on)]/10 opacity-60"
                  : chosen
                    ? "border-[var(--brand)] bg-[var(--brand)]/15"
                    : "border-[var(--on)]/10 hover:border-[var(--brand)]/60";
                return (
                  <button key={i} type="button" disabled={!!ans || send.isPending} onClick={() => choose(i)} className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold transition ${cls}`}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--on)]/10 text-xs font-extrabold">{"ABCD"[i]}</span>
                    <span className="flex-1">{o}</span>
                    {isRight && <Check size={18} className="text-green-300" />}
                  </button>
                );
              })}
            </div>

            {send.isPending && <p className="mt-3 text-center text-sm text-[var(--text-muted)]">Conferindo…</p>}
            {send.error && <p className="mt-3 text-center text-sm text-red-300">{(send.error as Error).message}</p>}

            {ans && (
              <div className={`mt-4 rounded-2xl p-4 animate-in fade-in zoom-in-95 duration-300 ${ans.correct ? "bg-green-500/15 ring-1 ring-green-400/40" : "bg-amber-500/10 ring-1 ring-amber-400/30"}`}>
                <p className="text-lg font-extrabold">{ans.correct ? rightMsg(view + index) : wrongMsg(view + index)}</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text)]/85">{ans.explain}</p>
                <p className="mt-2 text-sm font-bold text-[var(--brand)]">{ans.correct ? "+10 pontos de Sabedoria" : "Sem pontos nesta, mas segue firme!"}</p>
                <button type="button" onClick={next} className="mt-3 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]">
                  {view + 1 >= total ? "Ver resultado" : "Próxima pergunta"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
