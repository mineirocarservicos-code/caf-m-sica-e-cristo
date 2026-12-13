import { useEffect, useState } from "react";
import { falar, pararFala, podeFalar } from "@/lib/falar";

// Botão "🔊 Ouvir": a voz do aparelho lê a mensagem do jogo em voz alta.
export function OuvirButton({ texto, className = "" }: { texto: string; className?: string }) {
  const [pode, setPode] = useState(false);
  const [tocando, setTocando] = useState(false);
  useEffect(() => {
    setPode(podeFalar());
    return () => pararFala();
  }, []);
  if (!pode) return null;
  return (
    <button
      type="button"
      aria-label="Ouvir a mensagem"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (tocando) { pararFala(); setTocando(false); return; }
        setTocando(true);
        falar(texto, () => setTocando(false));
      }}
      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/15 px-4 text-sm font-extrabold text-white ring-1 ring-white/30 active:scale-95 ${className}`}
    >
      {tocando ? "⏹ Parar" : "🔊 Ouvir"}
    </button>
  );
}
