import { Link } from "@tanstack/react-router";
import { BookOpen, Crown, ShoppingBag, X } from "lucide-react";
import { Portal } from "@/components/Portal";
import { useAuth } from "@/lib/authContext";
import { coverPath, salesPath, type Book } from "@/lib/books";
import { fileUrl } from "@/lib/db";

/** Livro só para assinantes e a pessoa ainda não é Pro. */
export const bookIsLocked = (book: Book, plan: string) => book.access === "pro" && plan !== "pro";

/** Pop-up de livro Pro: ler no digital por R$ 9,90 ou comprar o livro físico. */
export function BookGate({ book, onClose }: { book: Book; onClose: () => void }) {
  const { needPro } = useAuth();
  const cover = fileUrl("covers", coverPath(book));
  const hasShop = !!book.sales_page || !!book.buy_url;
  const digital = () => {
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
          {cover && <img src={cover} alt={book.title} className="mx-auto mb-4 h-36 rounded-md object-cover shadow-lg" />}
          <h2 className="text-xl font-extrabold">Olá! Este livro é sensacional 📖</h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            <strong className="text-[var(--text)]">{book.title}</strong> está pronto para você. Leia no digital por apenas R$ 9,90 ou leve o livro físico para casa.
          </p>
          <div className="mt-5 space-y-2.5">
            <button type="button" onClick={digital} className="btn btn-primary w-full justify-center">
              <Crown size={17} /> Ler no digital por R$ 9,90
            </button>
            {hasShop &&
              (book.sales_page ? (
                <a href={salesPath(book)} onClick={onClose} className="btn btn-outline w-full justify-center">
                  <ShoppingBag size={17} /> Comprar o livro físico
                </a>
              ) : (
                <a href={book.buy_url ?? "#"} target="_blank" rel="noopener noreferrer" onClick={onClose} className="btn btn-outline w-full justify-center">
                  <ShoppingBag size={17} /> Comprar o livro físico
                </a>
              ))}
          </div>
          <Link to="/ler/$slug" params={{ slug: book.slug }} onClick={onClose} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] underline-offset-4 hover:underline">
            <BookOpen size={13} /> Só folhear a prévia grátis
          </Link>
        </div>
      </div>
    </Portal>
  );
}
