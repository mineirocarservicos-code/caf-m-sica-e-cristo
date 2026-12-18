import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Crown, ChevronLeft, ChevronRight } from "lucide-react";
import { coverPath, type Book } from "@/lib/books";
import { fileUrl } from "@/lib/db";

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

/** Carrossel por páginas: três livros empilhados, swipe nativo e avanço automático. */
export function BooksCarousel({ books }: { books: Book[] }) {
  const track = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const pages: Book[][] = [];
  for (let i = 0; i < books.length; i += 3) pages.push(books.slice(i, i + 3));

  useEffect(() => {
    const el = track.current;
    if (!el || pages.length < 2 || paused) return;
    const timer = window.setInterval(() => {
      const next = el.scrollLeft + el.clientWidth;
      el.scrollTo({ left: next >= el.scrollWidth - 4 ? 0 : next, behavior: "smooth" });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [pages.length, paused]);

  if (!books.length) return null;
  const move = (direction: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    setPaused(true);
    const next = el.scrollLeft + direction * el.clientWidth;
    el.scrollTo({ left: Math.max(0, Math.min(next, el.scrollWidth - el.clientWidth)), behavior: "smooth" });
    window.setTimeout(() => setPaused(false), 6500);
  };

  return (
    <div className="relative">
      <div ref={track} onTouchStart={() => setPaused(true)} onTouchEnd={() => window.setTimeout(() => setPaused(false), 6500)} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none scroll-smooth touch-pan-x" aria-label="Carrossel de livros">
        {pages.map((page, index) => (
          <div key={page[0]?.id ?? index} className="w-full shrink-0 snap-start space-y-3 px-1 py-2">
            {page.map((book) => (
              <Link key={book.id} to="/ler/$slug" params={{ slug: book.slug }} className="group flex items-center gap-4 rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] p-3 transition hover:bg-[var(--surface-2)]">
                <div className="w-[76px] shrink-0"><BookMockup book={book} /></div>
                <div className="min-w-0 flex-1">
                  <p className="display text-base font-semibold leading-snug">{book.title}</p>
                  {book.subtitle && <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{book.subtitle}</p>}
                  <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${book.access === "pro" ? "bg-amber-400 text-amber-950" : "bg-emerald-500 text-emerald-950"}`}>
                    {book.access === "pro" ? <><Crown size={11} /> PRO</> : "GRÁTIS"}
                  </span>
                </div>
                <ChevronRight size={18} className="shrink-0 text-[var(--text-muted)]" />
              </Link>
            ))}
          </div>
        ))}
      </div>
      {pages.length > 1 && <div className="mt-2 flex justify-end gap-2"><button type="button" onClick={() => move(-1)} aria-label="Livros anteriores" className="icon-btn"><ChevronLeft size={18} /></button><button type="button" onClick={() => move(1)} aria-label="Próximos livros" className="icon-btn"><ChevronRight size={18} /></button></div>}
    </div>
  );
}
