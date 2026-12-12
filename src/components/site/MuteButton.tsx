import { useEffect, useState } from "react";
import { setSfxMuted, sfx, sfxMuted } from "@/lib/sfx";

// Botão pequeno para ligar/desligar os sons dos jogos.
export function MuteButton() {
  const [muted, setMuted] = useState(false);
  useEffect(() => setMuted(sfxMuted()), []);
  return (
    <button
      type="button"
      aria-label={muted ? "Ligar sons" : "Silenciar"}
      onClick={() => {
        const m = !muted;
        setMuted(m);
        setSfxMuted(m);
        if (!m) sfx("click");
      }}
      className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-base"
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
