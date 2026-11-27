import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { loadBooks } from "@/lib/bible";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/biblia/$livro/")({
  head: () => ({ meta: pageMeta({ title: "Bíblia Online" }) }),
  component: Livro,
});

function Livro() {
  const { livro } = Route.useParams();
  const books = useQuery({ queryKey: ["bible-books"], queryFn: loadBooks });
  const book = books.data?.find((b) => b.slug === livro);

  if (books.isLoading) return <PageLoading />;
  if (!book) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-extrabold">Livro não encontrado</h1>
        <Link to="/biblia" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Ver todos os livros
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-8">
      <Link to="/biblia" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">
        <ArrowLeft size={16} /> Bíblia
      </Link>
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-[var(--brand)]">
        {book.testamento === "OT" ? "Antigo Testamento" : "Novo Testamento"}
      </p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{book.nome}</h1>
      <p className="mt-1 text-[var(--text-muted)]">Escolha o capítulo</p>
      <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-10">
        {book.caps.map((_, i) => (
          <Link
            key={i}
            to="/biblia/$livro/$capitulo"
            params={{ livro: book.slug, capitulo: String(i + 1) }}
            className="flex aspect-square items-center justify-center rounded-lg bg-[var(--surface-2)] text-lg font-bold transition hover:bg-[var(--brand)] hover:text-[var(--brand-ink)]"
          >
            {i + 1}
          </Link>
        ))}
      </div>
    </div>
  );
}
