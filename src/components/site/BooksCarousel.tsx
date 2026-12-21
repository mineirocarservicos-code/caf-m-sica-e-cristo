import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Crown, ChevronLeft, ChevronRight } from "lucide-react";
import { coverPath, type Book } from "@/lib/books";
import { fileUrl } from "@/lib/db";
import { useAuth } from "@/lib/authContext";
import { BookGate, bookIsLocked } from "./BookGate";

/** Capa de livro com lombada e sombra. */
export function BookMockup({ book, className = "" }: { book: Book; className?: string }) {
  const cover = fileUrl("covers", coverPath(book));
  return (
    <div className={`relative aspect-[148/210] overflow-hidden rounded-[2px_6px_6px_2px] bg-[var(--surface-2)] shadow-[0_14px_26px_-10px_rgba(0,0,0,.7),4px_0_0_-2px_#e9e2d6] ${className}`}>
      {cover ? <img src={cover} alt={book.title} loading="lazy" draggable={false} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center"><BookOpen size={26} className="text-[var(--brand)]" /></span>}
      <span className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/40 via-[var(--on)]/10 to-transparent" />
    </div>
  );
}

/** Carrossel manual em páginas de seis livros: três por linha, duas linhas. */
export function BooksCarousel({ books }: { books: Book[] }) {
  const track = useRef<HTMLDivElement | null>(null);
  const { plan } = useAuth();
  const [gated, setGated] = useState<Book | null>(null);
  const orderedBooks = [...books].sort((a, b) => {
    const aMain = a.slug === "cafe-musica-e-cristo" ? 0 : 1;
    const bMain = b.slug === "cafe-musica-e-cristo" ? 0 : 1;
    return aMain - bMain;
  });
  const pages: Book[][] = [];
  for (let i = 0; i < orderedBooks.length; i += 6) pages.push(orderedBooks.slice(i, i + 6));

  if (!books.length) return null;
  const move = (direction: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div ref={track} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none scroll-smooth" aria-label="Carrossel de livros">
        {pages.map((page, index) => (
          <div key={page[0]?.id ?? index} className="w-full shrink-0 snap-start px-1 py-2">
            <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-6">
              {page.map((book) => {
                const cover = fileUrl("covers", coverPath(book));
                return (
                  <Link
                    key={book.id}
                    to="/ler/$slug"
                    params={{ slug: book.slug }}
                    className="group min-w-0"
                    onClick={(e) => {
                      if (!bookIsLocked(book, plan)) return;
                      e.preventDefault();
                      setGated(book);
                    }}
                  >
                    <div className="relative mx-auto w-full max-w-[148px]">
                      <div className="relative aspect-[148/210] overflow-hidden rounded-[2px_6px_6px_2px] bg-[var(--surface-2)] shadow-[0_10px_20px_-10px_rgba(0,0,0,.65),3px_0_0_-2px_#e9e2d6] transition-transform duration-200 group-hover:-translate-y-1">
                        {cover ? <img src={cover} alt={book.title} loading="lazy" draggable={false} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center"><BookOpen size={24} className="text-[var(--brand)]" /></span>}
                        <span className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/40 via-white/10 to-transparent" />
                        {book.access === "pro" ? (
                          <span className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow" aria-label="Livro PRO"><Crown size={13} /></span>
                        ) : book.access === "free" ? (
                          <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-600 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white shadow">Grátis</span>
                        ) : null}
                      </div>
                    </div>
                    <p className="mx-auto mt-2 max-w-[148px] line-clamp-2 text-center text-xs font-semibold leading-tight">{book.title}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {pages.length > 1 && <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => move(-1)} aria-label="Livros anteriores" className="icon-btn"><ChevronLeft size={18} /></button><button type="button" onClick={() => move(1)} aria-label="Próximos livros" className="icon-btn"><ChevronRight size={18} /></button></div>}
      {gated && <BookGate book={gated} onClose={() => setGated(null)} />}
    </div>
  );
}
