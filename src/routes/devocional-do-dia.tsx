import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Headphones, Trophy } from "lucide-react";
import { BIBLE_CREDIT, loadBooks, parseReference } from "@/lib/bible";
import { dayIndex, verseText } from "@/lib/dailyVerse";
import { DEVOTIONALS } from "@/lib/devotionalData";
import { DailyQuiz } from "@/components/site/DailyQuiz";
import { ShareButton } from "@/components/site/ShareSheet";
import { dateLabel, useDailyVerse, useDevotionalShare } from "@/components/site/DailyVerseCard";

// Devocional do dia: estudo completo + quiz. O tema é fixo e igual para todos (a missão do dia).
export const Route = createFileRoute("/devocional-do-dia")({
  head: () => ({
    meta: [
      { title: "Devocional do dia e quiz — Café, Música e Cristo" },
      { name: "description", content: "Um estudo devocional completo todo dia, com quiz, pontos e o ranking Sabedoria." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { quiz?: 1 } => (s["quiz"] === 1 || s["quiz"] === "1" ? { quiz: 1 } : {}),
  component: DevocionalDoDia,
});

function QuizIntro({ onClose }: { onClose: () => void }) {
  return (
    <div className="theme-dark fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-5" onClick={onClose}>
      <div role="dialog" aria-label="Como funciona o quiz" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10">
        <span className="text-5xl">📖</span>
        <h2 className="mt-3 text-xl font-extrabold">Olá, seja bem-vindo!</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-muted)]">
          Primeiro faça o devocional: estude, leia com calma e medite na Palavra. O quiz de 10 perguntas está <b className="text-[var(--text)]">no final desta tela</b>. Quando terminar a leitura, é só descer e responder para ganhar seus pontos. 🙌
        </p>
        <button type="button" onClick={onClose} className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]">Começar o devocional</button>
      </div>
    </div>
  );
}

function DevocionalDoDia() {
  const router = useRouter();
  const { quiz } = Route.useSearch();
  const [intro, setIntro] = useState(quiz === 1);
  const { data, isLoading, isError } = useDailyVerse();
  const sharePayload = useDevotionalShare(data);
  const books = useQuery({ queryKey: ["bible-books"], queryFn: loadBooks });
  const back = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else void router.navigate({ to: "/" });
  };
  const iconBtn = "flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] transition hover:bg-[var(--on)]/10";
  const idx = data ? dayIndex(data.dateKey) : 0;
  const ex = DEVOTIONALS[idx];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      {intro && <QuizIntro onClose={() => setIntro(false)} />}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[var(--bg)]/90 px-2 py-2 backdrop-blur">
        <button type="button" onClick={back} aria-label="Voltar" className={iconBtn}>
          <ArrowLeft size={22} />
        </button>
        <p className="text-sm font-bold tracking-wide text-[var(--text-muted)]">Devocional do dia</p>
        <div className="flex items-center">
          {sharePayload && <ShareButton payload={sharePayload} size={20} className={iconBtn} />}
          <Link to="/sabedoria" aria-label="Ranking Sabedoria" title="Ranking Sabedoria" className={iconBtn}>
            <Trophy size={20} />
          </Link>
        </div>
      </header>

      {isError ? (
        <p className="py-24 text-center text-[var(--text-muted)]">Não consegui carregar o devocional agora. Tente de novo.</p>
      ) : isLoading || !data || !ex ? (
        <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>
      ) : (
        <article className="mx-auto max-w-2xl px-5 pb-40 pt-4 sm:pt-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand)]">Missão de {dateLabel(data.dateKey)}</p>
          <h1 className="mt-2 break-words text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{data.title}</h1>

          <blockquote className="mt-8 break-words border-l-4 border-[var(--brand)] pl-5">
            <p className="text-xl font-semibold leading-relaxed sm:text-2xl">“{verseText(data.verses)}”</p>
            <footer className="mt-3 font-extrabold text-[var(--brand)]">{data.verseRef}</footer>
          </blockquote>

          <div className="mt-10 space-y-4 text-lg leading-relaxed text-[var(--text)]/90">
            {data.message.split(/\n{2,}/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {data.passage.length > 0 && (
            <section className="mt-12">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--brand)]">
                <BookOpen size={20} /> Leia a passagem · {data.passageRef}
              </h2>
              <div className="mt-4 space-y-2 text-[17px] leading-relaxed">
                {data.passage.map((v) => {
                  const hl = data.verses.some((x) => x.number === v.number);
                  return (
                    <p key={v.number} className={hl ? "rounded-md bg-[var(--brand)]/15 px-2 py-0.5" : "px-2 text-[var(--text)]/80"}>
                      <sup className="mr-1.5 text-xs font-bold text-[var(--brand)]">{v.number}</sup>
                      {v.text}
                    </p>
                  );
                })}
              </div>
              {(() => {
                const ref = data.passageRef && books.data ? parseReference(data.passageRef, books.data) : null;
                return ref ? (
                  <Link to="/biblia/$livro/$capitulo" params={{ livro: ref.book.slug, capitulo: String(ref.chapter) }} className="mt-4 inline-block px-2 text-sm font-bold text-[var(--brand)] hover:underline">
                    Ler o capítulo inteiro
                  </Link>
                ) : null;
              })()}
            </section>
          )}

          <section className="mt-12">
            <h2 className="text-lg font-extrabold text-[var(--brand)]">Reflexão</h2>
            <div className="mt-3 space-y-4 text-lg leading-relaxed text-[var(--text)]/90">
              {ex.r.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section className="mt-10 rounded-2xl bg-[var(--surface-2)] p-5">
            <h2 className="text-lg font-extrabold text-[var(--brand)]">Para viver hoje</h2>
            <p className="mt-2 text-[17px] leading-relaxed">{ex.a}</p>
          </section>

          <section className="mt-10">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--brand)]">
              <Headphones size={18} /> Oração
            </h2>
            <p className="mt-2 text-[17px] italic leading-relaxed text-[var(--text)]/90">{ex.p}</p>
          </section>

          <DailyQuiz index={idx} />

          <footer className="mt-12 border-t border-[var(--stroke)] pt-5 text-sm leading-relaxed text-[var(--text-muted)]">
            {data.note && (
              <p>
                <span className="font-bold text-[var(--text)]">Nota: </span>
                {data.note}
              </p>
            )}
            <p className="mt-3 text-xs">Texto bíblico: {BIBLE_CREDIT}</p>
          </footer>
        </article>
      )}
    </div>
  );
}
