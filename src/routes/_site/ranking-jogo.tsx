import { createFileRoute, Link } from "@tanstack/react-router";
import { Gamepad2 } from "lucide-react";
import { RankingBoard } from "@/components/site/RankingBoard";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/ranking-jogo")({
  head: () => ({
    meta: pageMeta({
      title: "Ranking do Jogo da Sabedoria",
      description: "Jogue os quizzes da Bíblia e suba no ranking do Jogo da Sabedoria.",
      path: "/ranking-jogo",
    }),
  }),
  component: RankingJogo,
});

function RankingJogo() {
  return (
    <RankingBoard
      board="jogo"
      kicker="Jogo da Sabedoria"
      title="Ranking do Jogo"
      intro="Pontos dos quizzes rápidos de 5 perguntas: cada acerto vale 2 pontos, até 50 pontos por dia. Só pontua quem finaliza o quiz. É outro ranking, separado do devocional."
      cta={
        <Link to="/quiz" className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[var(--brand)] px-4 text-sm font-bold text-[var(--brand-ink)]">
          <Gamepad2 size={15} /> Jogar agora
        </Link>
      }
      empty="Ainda ninguém pontuou. Seja o primeiro a jogar! 🎮"
    />
  );
}
