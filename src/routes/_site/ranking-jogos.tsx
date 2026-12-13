import { createFileRoute, Link } from "@tanstack/react-router";
import { RankingBoard } from "@/components/site/RankingBoard";
import { GAME_INFO, loadGameRanking, type GameId } from "@/lib/gameScore";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/ranking-jogos")({
  validateSearch: (s: Record<string, unknown>): { jogo?: GameId } => {
    const j = s["jogo"];
    return j === "carrinho" || j === "aventura" || j === "memoria" || j === "mimica" ? { jogo: j } : {};
  },
  head: () => ({
    meta: pageMeta({
      title: "Ranking dos Jogos",
      description: "Veja quem lidera os rankings dos jogos: Estrada de Jericó, Caça aos Tesouros, Jogo da memória e Mímica Bíblica.",
      path: "/ranking-jogos",
    }),
  }),
  component: RankingJogos,
});

function RankingJogos() {
  const { jogo } = Route.useSearch();
  const game: GameId = jogo ?? "carrinho";
  const info = GAME_INFO[game];
  return (
    <div>
      <div className="mx-auto flex max-w-2xl gap-2 px-4 pt-5 md:px-8">
        {(Object.keys(GAME_INFO) as GameId[]).map((g) => (
          <Link key={g} to="/ranking-jogos" search={{ jogo: g }} replace className={`flex-1 rounded-2xl px-2 py-2.5 text-center text-xs font-extrabold ${g === game ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)]"}`}>
            <span className="block text-xl">{GAME_INFO[g].emoji}</span>
            {GAME_INFO[g].title}
          </Link>
        ))}
      </div>
      <RankingBoard
        key={game}
        board={`jogo-${game}`}
        loader={(p) => loadGameRanking(game, p)}
        kicker="Ranking dos jogos"
        title={info.title}
        intro="Os pontos das partidas de quem tem cadastro (grátis) são somados. Cada jogo tem o seu ranking e um limite de pontos por dia."
        cta={
          <Link to={info.path} className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[var(--brand)] px-4 text-sm font-bold text-[var(--brand-ink)]">
            {info.emoji} Jogar agora
          </Link>
        }
        empty="Ainda ninguém pontuou neste jogo. Seja o primeiro! 🎮"
      />
    </div>
  );
}
