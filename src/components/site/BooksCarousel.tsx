import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { coverPath, type Book } from "@/lib/books";
import { fileUrl } from "@/lib/db";

const CARD = 112; // largura do livro (px)
const GAP = 18;
const SPEED = 28; // pixels por segundo

/** Livros correndo da direita para a esquerda, sem parar (pausa quando a pessoa encosta). */
export function BooksCarousel({ books }: { books: Book[] }) {
  if (!books.length) return null;
  // enche a faixa para o laço ficar contínuo mesmo com poucos livros
  const base: Book[] = [];
  while (base.length < 8) base.push(...books);
  const loop = [...base, ...base];
  const seconds = Math.round((base.length * (CARD + GAP)) / SPEED);
  return (
    <div className="books-marquee-wrap -mx-4 overflow-hidden py-3 sm:-mx-8">
      <ul className="books-marquee" style={{ animationDuration: `${seconds}s`, gap: GAP, paddingLeft: GAP }}>
        {loop.map((b, i) => {
          const cover = fileUrl("covers", coverPath(b));
          return (
            <li key={`${b.id}-${i}`} style={{ width: CARD }} className="shrink-0" aria-hidden={i >= base.length}>
              <Link to="/ler/$slug" params={{ slug: b.slug }} className="group block" tabIndex={i >= base.length ? -1 : 0}>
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
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
