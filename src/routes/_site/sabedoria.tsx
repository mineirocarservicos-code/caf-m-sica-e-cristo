import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { RankingBoard } from "@/components/site/RankingBoard";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/sabedoria")({
  head: () => ({
    meta: pageMeta({
      title: "Ranking do Devocional",
      description: "Faça o devocional do dia, responda o quiz e suba no ranking do devocional.",
      path: "/sabedoria",
    }),
  }),
  component: Sabedoria,
});

function Sabedoria() {
  return (
    <RankingBoard
      board="devocional"
      kicker="Devocional + Quiz do dia"
      title="Ranking do Devocional"
      intro="Só entra aqui quem faz o devocional do dia. Ao finalizar o quiz de 10 perguntas, cada acerto vale 10 pontos (nota de 0 a 100), com 10 segundos por pergunta. Quiz que não é finalizado não pontua. Os pontos acumulam!"
      cta={
        <Link to="/devocional-do-dia" search={{ quiz: 1 }} className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[var(--brand)] px-4 text-sm font-bold text-[var(--brand-ink)]">
          <BookOpen size={15} /> Fazer o devocional de hoje
        </Link>
      }
      empty="Ainda ninguém pontuou. Seja o primeiro a fazer o devocional e o quiz de hoje! 🙌"
    />
  );
}
