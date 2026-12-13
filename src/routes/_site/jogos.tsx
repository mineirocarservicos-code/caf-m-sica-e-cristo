import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/jogos")({
  head: () => ({
    meta: pageMeta({
      title: "Jogos",
      description: "Quiz da Bíblia e jogo da memória bíblico para jogar sozinho ou com a família.",
      path: "/jogos",
    }),
  }),
  component: Jogos,
});

function Jogos() {
  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <p className="kicker">Jogos</p>
      <h1 className="page-title !text-2xl">Aprenda brincando</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">Jogos para ficar mais perto da Palavra, sozinho ou com a família.</p>
      <div className="mt-5 grid gap-3">
        <Link to="/quiz" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#3f4a1f,#2a3315)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🎮</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Jogo da Sabedoria</span>
            <span className="block text-xs text-white/75">Quizzes da Bíblia com ranking próprio</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/jogo-memoria" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#5a3b25,#241810)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🃏</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Jogo da memória</span>
            <span className="block text-xs text-white/75">6 temas bíblicos, de 1 a 4 jogadores</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/jogo-carrinho" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#7a4a1f,#2a1a0c)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🚙</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Estrada de Jericó</span>
            <span className="block text-xs text-white/75">Corrida em 3D: desvie e colha frutas</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/jogo-aventura" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#1f5a4a,#0c241d)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🏃</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Caça aos Tesouros</span>
            <span className="block text-xs text-white/75">Corra e pule em 30 cenários, pegue joias e abra os baús</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/jogo-7-erros" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#2a4a7a,#0e1a2e)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🔍</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Jogo dos 7 erros</span>
            <span className="block text-xs text-white/75">Ache as diferenças em cenas da Bíblia, contra o tempo</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/jogo-tabuleiro" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#8a5a1f,#2e1d0c)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🎲</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Tabuleiro de Jerusalém</span>
            <span className="block text-xs text-white/75">Dado, perguntas da Bíblia, prêmios e prendas. De 2 a 4 jogadores</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/jogo-mimica" className="lift flex items-center gap-4 rounded-3xl bg-[linear-gradient(135deg,#5a2a6b,#1e0f26)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🎭</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold text-white">Mímica Bíblica</span>
            <span className="block text-xs text-white/75">Até 6 jogadores: faça a mímica e todos adivinham</span>
          </span>
          <ArrowRight className="text-white/80" size={20} />
        </Link>
        <Link to="/ranking-jogos" className="lift flex items-center gap-4 rounded-3xl bg-[var(--surface)] p-5 ring-1 ring-white/10">
          <span className="text-4xl">🏆</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold">Ranking dos jogos</span>
            <span className="block text-xs text-[var(--text-muted)]">Veja quem está liderando em cada jogo</span>
          </span>
          <ArrowRight size={20} />
        </Link>
      </div>
    </div>
  );
}
