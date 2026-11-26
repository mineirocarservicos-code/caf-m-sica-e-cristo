import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { loadBooks, parseReference } from "@/lib/bible";

/** Campo de busca da Bíblia: referência ("João 3:16") abre direto; palavras vão para a busca. */
export function BibleSearch({ initial = "", autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState(initial);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    const books = await loadBooks();
    const ref = parseReference(text, books);
    if (ref) {
      void navigate({
        to: "/biblia/$livro/$capitulo",
        params: { livro: ref.book.slug, capitulo: String(ref.chapter) },
        search: ref.verseStart ? { v: ref.verseStart, ate: ref.verseEnd ?? ref.verseStart } : {},
      });
    } else {
      void navigate({ to: "/biblia", search: { q: text } });
    }
  };

  return (
    <form onSubmit={submit} className="relative w-full max-w-xl">
      <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        enterKeyHint="search"
        placeholder="Ex.: João 3:16, Salmos 23 ou uma palavra"
        className="w-full rounded-full border-2 border-transparent bg-[var(--surface-2)] py-3.5 pl-12 pr-24 text-[var(--text)] outline-none transition placeholder:text-[var(--text-muted)] hover:bg-[var(--surface-3)] focus:border-[var(--brand)]"
      />
      {q && (
        <button
          type="button"
          aria-label="Limpar"
          onClick={() => setQ("")}
          className="absolute right-20 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)]"
        >
          <X size={18} />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[var(--brand)] px-4 py-2 text-sm font-bold text-[var(--brand-ink)]"
      >
        Buscar
      </button>
    </form>
  );
}
