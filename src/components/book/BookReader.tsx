import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Leitor de livro: o livro começa fechado, abre com um toque e as páginas viram
 * como folhas de papel. Modo "single" (uma página, bom no celular em pé) e modo
 * "spread" (duas páginas lado a lado, como o livro impresso aberto: par à esquerda,
 * ímpar à direita, capa sozinha).
 */

export type ReaderMode = "single" | "spread";

type Flip = {
  dir: "next" | "prev";
  /** índice de destino (página no modo single, par de páginas no modo spread) */
  target: number;
  under: [number, number]; // [esquerda, direita] por baixo da folha (-1 = vazio)
  front: number; // página na frente da folha
  back: number; // página no verso da folha
};

const DURATION = 700;

function spreadOf(page: number) {
  return Math.floor((page + 1) / 2);
}
export function spreadPages(s: number, total: number): [number, number] {
  if (s === 0) return [-1, 0];
  const l = 2 * s - 1;
  const r = 2 * s;
  return [l < total ? l : -1, r < total ? r : -1];
}

export function BookReader({
  urls,
  ratio,
  mode,
  page,
  onPage,
  onLockedTap,
  onEnd,
  footer,
}: {
  urls: string[];
  /** largura ÷ altura da página */
  ratio: number;
  mode: ReaderMode;
  page: number;
  onPage: (p: number) => void;
  /** Sem permissão: qualquer toque ou arrasto chama isto em vez de abrir e virar páginas. */
  onLockedTap?: () => void;
  /** Prévia: chamado quando a pessoa tenta passar da última página liberada. */
  onEnd?: () => void;
  footer: (ctl: {
    canPrev: boolean;
    canNext: boolean;
    prev: () => void;
    next: () => void;
    first: () => void;
    last: () => void;
    label: string;
  }) => ReactNode;
}) {
  const total = urls.length;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ w: 360, h: 560 });
  const [flip, setFlip] = useState<Flip | null>(null);

  // mede o espaço disponível
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setBox({ w: e.contentRect.width, h: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // tamanho da página
  const pad = 16;
  const availW = Math.max(100, box.w - pad * 2);
  const availH = Math.max(100, box.h - pad * 2);
  const perRow = mode === "spread" ? 2 : 1;
  const pageH = Math.floor(Math.min(availH, availW / (ratio * perRow)));
  const pageW = Math.floor(pageH * ratio);

  const spread = spreadOf(page);
  const lastSpread = spreadOf(total - 1);
  const closed = page === 0 && !flip;
  const atBackCover = mode === "spread" ? spreadPages(spread, total)[1] === -1 : false;

  // pré-carrega as páginas vizinhas
  useEffect(() => {
    for (let d = -2; d <= 4; d++) {
      const u = urls[page + d];
      if (u) {
        const img = new Image();
        img.src = u;
      }
    }
  }, [page, urls]);

  const go = useCallback(
    (dir: "next" | "prev") => {
      if (onLockedTap) {
        onLockedTap();
        return;
      }
      if (flip || !total) return;
      if (mode === "spread") {
        const target = dir === "next" ? spread + 1 : spread - 1;
        if (dir === "next" && target > lastSpread && onEnd) return onEnd();
        if (target < 0 || target > lastSpread) return;
        const cur = spreadPages(spread, total);
        const nxt = spreadPages(target, total);
        if (dir === "next") setFlip({ dir, target, under: [cur[0], nxt[1]], front: cur[1], back: nxt[0] });
        else setFlip({ dir, target, under: [nxt[0], cur[1]], front: nxt[1], back: cur[0] });
      } else {
        const target = dir === "next" ? page + 1 : page - 1;
        if (dir === "next" && target >= total && onEnd) return onEnd();
        if (target < 0 || target >= total) return;
        if (dir === "next") setFlip({ dir, target, under: [-1, target], front: page, back: -1 });
        else setFlip({ dir, target, under: [-1, page], front: target, back: -1 });
      }
    },
    [flip, total, mode, spread, lastSpread, page, onLockedTap, onEnd],
  );

  const finish = () => {
    if (!flip) return;
    const p = mode === "spread" ? Math.max(0, flip.target * 2 - 1) : flip.target;
    setFlip(null);
    onPage(p);
  };

  // teclado (computador)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go("next");
      if (e.key === "ArrowLeft") go("prev");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // arrastar / tocar
  const down = useRef<{ x: number; y: number; t: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? "next" : "prev");
      return;
    }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - d.t < 500) {
      // toque: livro fechado abre; lado direito avança, lado esquerdo volta
      if (closed) return go("next");
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      go(e.clientX > rect.left + rect.width / 2 ? "next" : "prev");
    }
  };

  // deslocamento: no modo duplo, capa e contracapa ficam centralizadas (como livro de verdade)
  const showSpread = flip && mode === "spread" ? flip.target : spread;
  const shift =
    mode === "spread"
      ? showSpread === 0 && (!flip || flip.dir === "prev")
        ? -pageW / 2
        : spreadPages(showSpread, total)[1] === -1 && (!flip || flip.dir === "next")
          ? pageW / 2
          : 0
      : 0;

  const pageStyle: CSSProperties = { width: pageW, height: pageH };
  const img = (i: number) =>
    i >= 0 && urls[i] ? (
      <img
        src={urls[i]}
        alt={`Página ${i + 1}`}
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-fill"
      />
    ) : null;

  // o que aparece parado (sem virar)
  const still: [number, number] = flip
    ? flip.under
    : mode === "spread"
      ? spreadPages(spread, total)
      : [-1, page];

  const label =
    mode === "spread"
      ? (() => {
          const [l, r] = spreadPages(spread, total);
          const ps = [l, r].filter((x) => x >= 0).map((x) => x + 1);
          return `${ps.join("–")} de ${total}`;
        })()
      : `${page + 1} de ${total}`;

  return (
    <div className="flex h-full flex-col">
      <style>{`
        @keyframes book-turn-next { from { transform: rotateY(0deg); } to { transform: rotateY(-180deg); } }
        @keyframes book-turn-prev { from { transform: rotateY(-180deg); } to { transform: rotateY(0deg); } }
        @keyframes book-shade { 0% { opacity: 0; } 50% { opacity: .55; } 100% { opacity: 0; } }
        @keyframes book-hint { 0%,100% { opacity: .55; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-3px); } }
      `}</style>
      <div
        ref={stageRef}
        className="relative min-h-0 flex-1 touch-pan-y select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        style={{ perspective: 2200 }}
      >
        {/* luz quente atrás do livro */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(60% 55% at 50% 48%, rgba(227,168,92,.16), transparent 70%)" }}
        />
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: pageW * perRow,
            height: pageH,
            transform: `translate(-50%, -50%) translateX(${shift}px)`,
            transition: `transform ${DURATION}ms cubic-bezier(.45,.05,.2,1)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* sombra no chão */}
          <div
            className="pointer-events-none absolute -bottom-5 left-[6%] right-[6%] h-8 rounded-[50%] bg-black/50 blur-xl"
            style={
              mode === "spread" && showSpread === 0
                ? { left: "53%", right: "3%" }
                : mode === "spread" && atBackCover
                  ? { left: "3%", right: "53%" }
                  : undefined
            }
          />

          {/* páginas paradas */}
          {mode === "spread" ? (
            <>
              <Paper style={{ ...pageStyle, left: 0 }} side="left" visible={still[0] >= 0}>
                {img(still[0])}
              </Paper>
              <Paper style={{ ...pageStyle, left: pageW }} side="right" visible={still[1] >= 0} cover={still[1] === 0}>
                {img(still[1])}
              </Paper>
              {/* lombada no meio */}
              {still[0] >= 0 && still[1] >= 0 && (
                <div
                  className="pointer-events-none absolute top-0 z-10 h-full"
                  style={{
                    left: pageW - 18,
                    width: 36,
                    background:
                      "linear-gradient(90deg, transparent, rgba(0,0,0,.18) 42%, rgba(0,0,0,.32) 50%, rgba(0,0,0,.18) 58%, transparent)",
                  }}
                />
              )}
            </>
          ) : (
            <Paper style={{ ...pageStyle, left: 0 }} side="right" visible cover={still[1] === 0}>
              {img(still[1])}
            </Paper>
          )}

          {/* folha virando */}
          {flip && (
            <div
              key={`${flip.dir}-${flip.target}`}
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget) finish();
              }}
              className="absolute top-0 z-20"
              style={{
                ...pageStyle,
                left: mode === "spread" ? pageW : 0,
                transformOrigin: "left center",
                transformStyle: "preserve-3d",
                animation: `book-turn-${flip.dir} ${DURATION}ms cubic-bezier(.45,.05,.2,1) forwards`,
              }}
            >
              {/* frente */}
              <div className="absolute inset-0 overflow-hidden bg-white" style={{ backfaceVisibility: "hidden" }}>
                {img(flip.front)}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: "linear-gradient(90deg, rgba(0,0,0,.25), transparent 30%)",
                    animation: `book-shade ${DURATION}ms ease-in-out forwards`,
                  }}
                />
              </div>
              {/* verso */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  background: flip.back >= 0 ? "#fff" : "linear-gradient(90deg,#efe7da,#f8f3ea)",
                }}
              >
                {img(flip.back)}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: "linear-gradient(270deg, rgba(0,0,0,.25), transparent 30%)",
                    animation: `book-shade ${DURATION}ms ease-in-out forwards`,
                  }}
                />
              </div>
            </div>
          )}

          {/* livro fechado: convite para abrir */}
          {closed && (
            <div
              className="pointer-events-none absolute -bottom-12 whitespace-nowrap text-sm font-semibold text-[var(--brand)]"
              style={{
                left: mode === "spread" ? pageW * 1.5 : pageW / 2,
                transform: "translateX(-50%)",
                animation: "book-hint 1.8s ease-in-out infinite",
              }}
            >
              Toque para abrir
            </div>
          )}
        </div>
      </div>
      {footer({
        canPrev: page > 0,
        canNext: mode === "spread" ? spread < lastSpread : page < total - 1,
        prev: () => go("prev"),
        next: () => go("next"),
        first: () => !flip && onPage(0),
        last: () => !flip && onPage(total - 1),
        label,
      })}
    </div>
  );
}

/** Uma página de papel (com cara de capa quando é a capa). */
function Paper({
  children,
  style,
  side,
  visible,
  cover,
}: {
  children: ReactNode;
  style: CSSProperties;
  side: "left" | "right";
  visible: boolean;
  cover?: boolean;
}) {
  if (!visible) return null;
  return (
    <div
      className="absolute top-0 overflow-hidden bg-white"
      style={{
        ...style,
        borderRadius: cover ? "2px 6px 6px 2px" : side === "left" ? "4px 0 0 4px" : "0 4px 4px 0",
        boxShadow: cover
          ? "0 24px 50px -12px rgba(0,0,0,.7), 6px 0 0 -2px #e9e2d6, 9px 2px 0 -3px #d8cfc0, 12px 4px 0 -4px #c9bfae"
          : "0 20px 40px -14px rgba(0,0,0,.6)",
      }}
    >
      {children}
      {/* sombra da dobra */}
      <div
        className="pointer-events-none absolute inset-y-0"
        style={
          cover
            ? { left: 0, width: "7%", background: "linear-gradient(90deg, rgba(0,0,0,.35), rgba(255,255,255,.12) 60%, transparent)" }
            : side === "left"
              ? { right: 0, width: "10%", background: "linear-gradient(270deg, rgba(0,0,0,.14), transparent)" }
              : { left: 0, width: "10%", background: "linear-gradient(90deg, rgba(0,0,0,.14), transparent)" }
        }
      />
    </div>
  );
}

export function useDefaultMode(): [ReaderMode, (m: ReaderMode) => void] {
  const [mode, setMode] = useState<ReaderMode>("single");
  const touched = useRef(false);
  useEffect(() => {
    const pick = () => {
      if (touched.current) return;
      setMode(window.innerWidth >= 820 && window.innerWidth > window.innerHeight * 0.9 ? "spread" : "single");
    };
    pick();
    window.addEventListener("resize", pick);
    return () => window.removeEventListener("resize", pick);
  }, []);
  const set = useMemo(
    () => (m: ReaderMode) => {
      touched.current = true;
      setMode(m);
    },
    [],
  );
  return [mode, set];
}
