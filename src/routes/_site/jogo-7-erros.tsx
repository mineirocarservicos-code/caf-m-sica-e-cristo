import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { pageMeta } from "@/lib/ssr";
import { sfx, type SfxKind } from "@/lib/sfx";
import { GameInfoButton, GameMenu, MusicButton } from "@/components/site/GameMenu";
import { FullscreenButton, GameFrame } from "@/components/site/GameFrame";
import { MuteButton } from "@/components/site/MuteButton";
import { montarSeteErros, type SomErros } from "@/lib/seteErros/jogo";

export const Route = createFileRoute("/_site/jogo-7-erros")({
  head: () => ({
    meta: pageMeta({
      title: "Jogo dos 7 erros",
      description: "Ache as 7 diferenças em cenas da Bíblia: Arca de Noé, ruas de Jerusalém, Jesus no mar da Galileia e as muralhas de Jericó. Fácil, médio e difícil, com tempo.",
      path: "/jogo-7-erros",
    }),
  }),
  component: SeteErros,
});

// Sons do jogo usando os sons que o portal já tem
const SONS: Record<SomErros, SfxKind> = {
  certo: "right",
  errado: "wrong",
  dica: "beepHi",
  vitoria: "win",
  derrota: "timeout",
  clique: "click",
  tique: "tick",
};

function SeteErros() {
  const area = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!area.current) return;
    return montarSeteErros(area.current, { som: (s) => sfx(SONS[s]) });
  }, []);
  return (
    <GameFrame>
    <div className="mx-auto max-w-md px-4 py-3">
      <div className="flex items-center justify-between">
        <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>
        <h1 className="text-base font-black">Jogo dos 7 erros</h1>
        <MuteButton /><FullscreenButton />
        <GameMenu title="Jogo dos 7 erros" howTo="Compare as duas imagens e toque na de baixo onde estiver cada diferença. Encontre os 7 erros para vencer." />
      </div>
      <div className="mt-2 flex justify-center"><MusicButton light /></div>
      <div ref={area} className="mt-3" />
      <GameInfoButton title="Jogo dos 7 erros">
        <p>Escolha o nível: Fácil, Médio ou Difícil (muda o tempo e as dicas).</p>
        <p>Compare as duas imagens e toque na de baixo onde estiver cada diferença. Encontre os 7 erros antes de o tempo acabar.</p>
      </GameInfoButton>
    </div>
    </GameFrame>
  );
}
