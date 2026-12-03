import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Crown } from "lucide-react";
import { coverPath, type Book } from "@/lib/books";
import { fileUrl } from "@/lib/db";

const CARD = 112; // largura do livro (px)
const GAP = 18;
const SPEED = 28; // pixels por segundo

/**
 * Galeria de livros. Enquanto todos cabem na tela, ficam parados, cada livro uma vez só.
 * Quando passam do tamanho da tela, a faixa passa a correr sozinha da direita para a esquerda.
 */
export function BooksCarousel({ books }: { books: Book[] }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [overflow, setOverflow] = useState(false);
  const natural = books.length * (CARD + GAP) + GAP;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const check = () => setOverflow(natural > el.clientWidth);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [natural]);

  if (!books.length) return null;
  // só repete a lista (para o laço não ter buraco) quando realmente vai correr
  const loop = overflow ? [...books, ...books] : books;
  const seconds = Math.max(12, Math.round((books.length * (CARD + GAP)) / SPEED));
  return (
    <div ref={wrapRef} className="books-marquee-wrap -mx-4 overflow-hidden py-3 sm:-mx-8">
      <ul
        className={overflow ? "books-marquee" : "flex w-max max-w-full"}
        style={{
          gap: GAP,
          paddingLeft: GAP,
          ...(overflow ? { animationDuration: `${seconds}s` } : {}),
        }}
      >
        {loop.map((b, i) => {
          const cover = fileUrl("covers", coverPath(b));
          const copy = overflow && i >= books.length;
          return (
            <li key={`${b.id}-${i}`} style={{ width: CARD }} className="shrink-0" aria-hidden={copy}>
              <Link to="/ler/$slug" params={{ slug: b.slug }} className="group block" tabIndex={copy ? -1 : 0}>
                <div className="relative aspect-[148/210] overflow-hidden rounded-[2px_6px_6px_2px] bg-[var(--surface-2)] shadow-[0_14px_26px_-10px_rgba(0,0,0,.7),4px_0_0_-2px_#e9e2d6]">
                  {cover ? (
                    <img src={cover} alt={b.title} loading="lazy" draggable={false} className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center">
                      <BookOpen size={26} className="text-[var(--brand)]" />
                    </span>
                  )}
                  <span className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/40 via-white/10 to-transparent" />
                </div>
                <p className="mt-2 line-clamp-2 text-xs font-semibold leading-tight">{b.title}</p>
                {b.access === "pro" && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                    <Crown size={11} strokeWidth={2.6} /> Pro
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
