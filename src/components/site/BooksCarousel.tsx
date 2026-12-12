import { Link } from "@tanstack/react-router";
import { BookOpen, Crown } from "lucide-react";
import { coverPath, type Book } from "@/lib/books";
import { fileUrl } from "@/lib/db";
import { Marquee } from "./Marquee";

/** Capa de livro com cara de livro (lombada e sombra). */
export function BookMockup({ book, className = "" }: { book: Book; className?: string }) {
  const cover = fileUrl("covers", coverPath(book));
  return (
    <div
      className={`relative aspect-[148/210] overflow-hidden rounded-[2px_6px_6px_2px] bg-[var(--surface-2)] shadow-[0_14px_26px_-10px_rgba(0,0,0,.7),4px_0_0_-2px_#e9e2d6] ${className}`}
    >
      {cover ? (
        <img src={cover} alt={book.title} loading="lazy" draggable={false} className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full items-center justify-center">
          <BookOpen size={26} className="text-[var(--brand)]" />
        </span>
      )}
      <span className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/40 via-[var(--on)]/10 to-transparent" />
    </div>
  );
}

/** Galeria de livros: parada enquanto cabe; corre sozinha quando passa da tela. */
export function BooksCarousel({ books }: { books: Book[] }) {
  return (
    <Marquee
      itemWidth={112}
      items={books.map((b) => ({
        key: b.id,
        node: (
          <Link to="/ler/$slug" params={{ slug: b.slug }} className="group block">
            <BookMockup book={b} />
            <p className="mt-2 line-clamp-2 text-xs font-semibold leading-tight">{b.title}</p>
            {b.access === "pro" ? (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                <Crown size={11} strokeWidth={2.6} /> PRO
              </span>
            ) : (
              <span className="mt-1.5 inline-flex items-center rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-emerald-950">
                GRÁTIS
              </span>
            )}
          </Link>
        ),
      }))}
    />
  );
}
