import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookMarked, BookOpen, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/ssr";
import { dateLabel, useDailyVerse } from "@/components/site/DailyVerseCard";
import { verseText } from "@/lib/dailyVerse";

export const Route = createFileRoute("/_site/palavra")({
  head: () => ({
    meta: pageMeta({
      title: "Palavra",
      description: "Bíblia online, a Palavra do dia, devocionais com quiz e o ranking Sabedoria.",
      path: "/palavra",
    }),
  }),
  component: Palavra,
});

function Palavra() {
  const { data, isLoading } = useDailyVerse();
  return (
    <div className="px-5 py-8 sm:px-8 sm:py-12">
      <p className="kicker">Palavra</p>
      <h1 className="page-title mt-2">Um tempo com a Palavra</h1>
      <p className="mt-3 max-w-lg text-[var(--text-muted)]">Leia a Bíblia, medite no versículo de hoje e responda o quiz do dia.</p>

      <Link to="/versiculo-do-dia" className="mt-8 block rounded-[1.75rem] bg-[var(--surface-2)] p-6 transition hover:bg-[var(--surface-3)] sm:p-10">
        <p className="kicker">Palavra para hoje{data ? ` · ${dateLabel(data.dateKey)}` : ""}</p>
        {isLoading || !data ? (
          <div className="mt-4 h-28 animate-pulse rounded-xl bg-[var(--surface-3)]" />
        ) : (
          <>
            <h2 className="display mt-2 text-2xl font-semibold leading-tight sm:text-4xl">{data.title}</h2>
            <p className="display mt-4 text-lg italic leading-relaxed sm:text-xl">“{verseText(data.verses)}”</p>
            <p className="mt-2 text-sm font-bold text-[var(--brand)]">{data.verseRef}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              Ler a reflexão completa <ArrowRight size={16} />
            </span>
          </>
        )}
      </Link>

      <div className="mt-8 grid gap-x-8 sm:grid-cols-2">
        <Row to="/biblia" icon={<BookMarked size={20} />} title="Bíblia online" text="Leia, pesquise e marque onde parou." />
        <Row to="/devocional-do-dia" icon={<BookOpen size={20} />} title="Devocional + quiz" text="O estudo completo do dia e a missão de hoje." />
        <Row to="/quiz" icon={<Trophy size={20} />} title="Jogo da Sabedoria" text="Quizzes rápidos, quantos quiser, com ranking próprio." />
        <Row to="/sabedoria" icon={<Trophy size={20} />} title="Ranking do Devocional" text="Quem mais faz o estudo e o quiz do dia." />
        <Row to="/devocional" icon={<BookOpen size={20} />} title="Devocionais publicados" text="Estudos e mensagens anteriores." />
      </div>
    </div>
  );
}

function Row({ to, icon, title, text }: { to: "/biblia" | "/devocional-do-dia" | "/sabedoria" | "/ranking-jogo" | "/quiz" | "/devocional"; icon: ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 border-b border-[var(--stroke)] py-5">
      <span className="text-[var(--brand)]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-bold">{title}</span>
        <span className="block text-sm text-[var(--text-muted)]">{text}</span>
      </span>
      <ArrowRight size={18} className="shrink-0 text-[var(--text-muted)] transition group-hover:translate-x-0.5" />
    </Link>
  );
}
