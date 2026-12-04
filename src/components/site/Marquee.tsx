import { useEffect, useRef, useState, type ReactNode } from "react";

const SPEED = 28; // pixels por segundo

/**
 * Faixa de cartões. Enquanto todos cabem na tela ficam parados, cada um uma vez só.
 * Quando passam do tamanho da tela, a faixa corre sozinha da direita para a esquerda
 * (e pausa quando a pessoa encosta).
 */
export function Marquee({
  items,
  itemWidth,
  gap = 18,
}: {
  items: { key: string; node: ReactNode }[];
  itemWidth: number;
  gap?: number;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [overflow, setOverflow] = useState(false);
  const natural = items.length * (itemWidth + gap) + gap;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const check = () => setOverflow(natural > el.clientWidth);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [natural]);

  if (!items.length) return null;
  // só repete (para o laço não ter buraco) quando realmente vai correr
  const loop = overflow ? [...items, ...items] : items;
  const seconds = Math.max(12, Math.round((items.length * (itemWidth + gap)) / SPEED));
  return (
    <div ref={wrapRef} className="books-marquee-wrap -mx-4 overflow-hidden py-3 sm:-mx-8">
      <ul
        className={overflow ? "books-marquee" : "flex w-max max-w-full"}
        style={{ gap, paddingLeft: gap, ...(overflow ? { animationDuration: `${seconds}s` } : {}) }}
      >
        {loop.map((it, i) => {
          const copy = overflow && i >= items.length;
          return (
            <li key={`${it.key}-${i}`} style={{ width: itemWidth }} className="shrink-0" aria-hidden={copy || undefined}>
              {it.node}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
