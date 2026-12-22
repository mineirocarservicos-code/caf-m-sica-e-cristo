import { Link } from "@tanstack/react-router";
import { BookMockup } from "./BooksCarousel";
import { BookOpen, Crown, ShoppingBag, X } from "lucide-react";
import { Portal } from "@/components/Portal";
import { useAuth } from "@/lib/authContext";
import { useQuery } from "@tanstack/react-query";
import { listSections, salesPath, type Book } from "@/lib/books";

/** Todo livro abre primeiro o pop-up de apresentação. */
export const bookIsLocked = (_book: Book, _plan: string) => true;

/** Pop-up padrão de qualquer livro: ler online (ou comprar o livro físico). E-book só tem a leitura online. */
export function BookGate({ book, onClose }: { book: Book; onClose: () => void }) {
  const { needPro, plan } = useAuth();
  const sectionsQ = useQuery({ queryKey: ["book-sections"], queryFn: listSections, staleTime: 5 * 60 * 1000 });
  const ebook = !!book.section_id && sectionsQ.data?.find((x) => x.id === book.section_id)?.slug === "ebooks";
  const canRead = book.access !== "pro" || plan === "pro";
  const hasShop = !ebook && (!!book.sales_page || !!book.buy_url);
  const readLabel = ebook ? "Ler o e-book" : "Ler online";
  const unlock = () => {
    onClose();
    needPro("book-pro");
  };
  return (
    <Portal>
      <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center" role="dialog" aria-modal="true" onClick={onClose}>
        <div className="relative w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-[var(--surface-2)]">
            <X size={18} />
          </button>
          <div className="mx-auto mb-5 w-28 -rotate-3"><BookMockup book={book} className="shadow-[12px_14px_22px_rgba(0,0,0,.4)]" /></div>
          <h2 className="text-xl font-extrabold">Olá, tudo bem? Este livro é sensacional 📖</h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            <strong className="text-[var(--text)]">{book.title}</strong>: você vai adorar.{" "}
            {canRead ? "" : ebook ? "Leia o e-book por apenas R$ 9,90." : "Leia online por apenas R$ 9,90 ou leve o livro físico para casa."}
          </p>
          <div className="mt-5 space-y-2.5">
            {canRead ? (
              <Link to="/ler/$slug" params={{ slug: book.slug }} onClick={onClose} className="btn btn-primary w-full justify-center">
                <BookOpen size={17} /> {readLabel}
              </Link>
            ) : (
              <button type="button" onClick={unlock} className="btn btn-primary w-full justify-center">
                <Crown size={17} /> {readLabel} por R$ 9,90
              </button>
            )}
            {hasShop &&
              (book.sales_page ? (
                <a href={salesPath(book)} onClick={onClose} className="btn btn-outline w-full justify-center">
                  <ShoppingBag size={17} /> Comprar o livro
                </a>
              ) : (
                <a href={book.buy_url ?? "#"} target="_blank" rel="noopener noreferrer" onClick={onClose} className="btn btn-outline w-full justify-center">
                  <ShoppingBag size={17} /> Comprar o livro
                </a>
              ))}
          </div>
          {!canRead && !ebook && (
            <Link to="/ler/$slug" params={{ slug: book.slug }} onClick={onClose} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] underline-offset-4 hover:underline">
              <BookOpen size={13} /> Só folhear a prévia grátis
            </Link>
          )}
        </div>
      </div>
    </Portal>
  );
}
