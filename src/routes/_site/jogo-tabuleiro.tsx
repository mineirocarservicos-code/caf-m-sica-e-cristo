import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { pageMeta } from "@/lib/ssr";
import { sfx, type SfxKind } from "@/lib/sfx";
import { GameInfoButton, GameMenu, MusicButton } from "@/components/site/GameMenu";
import { FullscreenButton, GameFrame, useFullscreen } from "@/components/site/GameFrame";
import { MuteButton } from "@/components/site/MuteButton";
import { montarTabuleiro, type SomTab } from "@/lib/tabuleiro/jogo";

export const Route = createFileRoute("/_site/jogo-tabuleiro")({
  head: () => ({
    meta: pageMeta({
      title: "Tabuleiro de Jerusalém",
      description: "Jogo de tabuleiro bíblico: role o dado, responda perguntas da Bíblia e chegue primeiro a Jerusalém. De 2 a 4 jogadores.",
      path: "/jogo-tabuleiro",
    }),
  }),
  component: Tabuleiro,
});

// Sons do tabuleiro usando os sons que o portal já tem
const SONS: Record<SomTab, SfxKind> = {
  dado: "shuffle",
  parar: "beepHi",
  passo: "click",
  certo: "right",
  errado: "wrong",
  premio: "coin",
  prenda: "crash",
  vitoria: "win",
  clique: "click",
};

function Tabuleiro() {
  const area = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!area.current) return;
    return montarTabuleiro(area.current, { som: (s) => sfx(SONS[s]) });
  }, []);
  const full = useFullscreen();
  // em tela cheia: o painel (vez + dado) sobe para o topo, bem compacto, e o tabuleiro ocupa o resto
  useEffect(() => {
    area.current?.querySelector(".tb")?.classList.toggle("tb-full", full);
  }, [full]);
  return (
    <GameFrame scale={false}>
    <div className={full ? "mx-auto w-full px-2 py-1" : "mx-auto max-w-md px-4 py-4"}>
      <div className={`flex items-center ${full ? "justify-end gap-2" : "justify-between"}`}>
        {!full && <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>}
        {!full && <h1 className="text-base font-black">Tabuleiro de Jerusalém</h1>}
        <MuteButton /><FullscreenButton />
        <GameMenu title="Tabuleiro de Jerusalém" howTo="Jogue o dado e ande pelas casas do tabuleiro. Cada casa traz uma surpresa. Chegue primeiro em Jerusalém para vencer." />
      </div>
      {!full && <div className="mt-2 flex justify-center"><MusicButton light /></div>}
      <div ref={area} className={full ? "mt-1" : "mt-3"} />
      {!full && <GameInfoButton title="Tabuleiro de Jerusalém">
        <p>Escolha quantos jogadores (cada um pode pôr o nome) e comece.</p>
        <p>Na sua vez, jogue o dado e ande pelas casas. Cada casa traz uma surpresa, pergunta ou desafio. Chega primeiro em Jerusalém quem vencer.</p>
      </GameInfoButton>}
    </div>
    </GameFrame>
  );
}
