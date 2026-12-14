import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

// Modo tela cheia dos jogos: some o cabeçalho, o rodapé e tudo; só o jogo, centralizado, sem rolagem.
let full = false;
const subs = new Set<() => void>();
function setFull(v: boolean) {
  if (full === v) return;
  full = v;
  subs.forEach((f) => f());
  try {
    if (v) void document.documentElement.requestFullscreen?.().catch(() => undefined);
    else if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined);
  } catch { /* o navegador não deixa; segue só com a tela cobrindo o site */ }
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useFullscreen = () => useSyncExternalStore(sub, () => full, () => false);
const useFull = () => useSyncExternalStore(sub, () => full, () => false);

/** Botão de tela cheia (vai no cantinho de cima de cada jogo). */
export function FullscreenButton() {
  const on = useFull();
  return (
    <button type="button" aria-label={on ? "Sair da tela cheia" : "Tela cheia"} title="Tela cheia" onClick={() => setFull(!on)} className="rounded-full bg-[var(--surface-2)] p-1.5 text-[var(--text)]">
      {on ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
    </button>
  );
}

/** Envolve o jogo: em tela cheia cobre o site todo e encolhe/estica o jogo para caber sem rolagem. */
export function GameFrame({ children, scale = true }: { children: ReactNode; scale?: boolean }) {
  const on = useFull();
  const inner = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mark = () => { if (!document.fullscreenElement && full) setFull(false); };
    document.addEventListener("fullscreenchange", mark);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", mark);
      window.removeEventListener("keydown", onKey);
      setFull(false);
    };
  }, []);

  useEffect(() => {
    const el = inner.current;
    if (!on || !el || !scale) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w0 = Math.min(448, vw);
      el.style.width = `${w0}px`;
      el.style.zoom = "1";
      const h0 = el.offsetHeight || 1;
      const s = Math.max(0.3, Math.min(2.2, vh / h0, vw / w0));
      el.style.zoom = String(Math.round(s * 1000) / 1000);
    };
    // só refaz a conta quando o tamanho visível do jogo mudou (evita travar a cada 250 ms)
    let ultimaAltura = -1, ultimoVw = -1, ultimoVh = -1;
    const fitSeMudou = () => {
      if (document.hidden) return;
      const h = Math.round(el.getBoundingClientRect().height);
      if (h === ultimaAltura && window.innerWidth === ultimoVw && window.innerHeight === ultimoVh) return;
      fit();
      ultimaAltura = Math.round(el.getBoundingClientRect().height);
      ultimoVw = window.innerWidth;
      ultimoVh = window.innerHeight;
    };
    fitSeMudou();
    const id = window.setInterval(fitSeMudou, 400);
    window.addEventListener("resize", fitSeMudou);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", fitSeMudou);
      document.body.style.overflow = prevOverflow;
      el.style.zoom = "";
      el.style.width = "";
    };
  }, [on, scale]);

  const wrap: CSSProperties | undefined = on && scale ? { display: "flex", alignItems: "center", justifyContent: "center" } : undefined;
  return (
    <div className={on ? "fixed inset-0 z-[85] overflow-hidden bg-[var(--bg)]" : undefined} style={wrap}>
      <div ref={inner} style={on && !scale ? { width: "100%", height: "100%" } : undefined}>{children}</div>
      {on && scale && (
        <button type="button" aria-label="Sair da tela cheia" onClick={() => setFull(false)} className="fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[86] flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/40 backdrop-blur">
          <Minimize2 size={18} />
        </button>
      )}
    </div>
  );
}
