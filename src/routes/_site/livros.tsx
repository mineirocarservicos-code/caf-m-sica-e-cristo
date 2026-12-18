import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Crown } from "lucide-react";
import { useState } from "react";
import { listBooks, listSections, type Book } from "@/lib/books";
import { BooksCarousel } from "@/components/site/BooksCarousel";
import { pageMeta, safe } from "@/lib/ssr";
import { ErrorState } from "@/components/site/States";

const ROW_SIZE = 3;

export const Route = createFileRoute("/_site/livros")({
  loader: async () => ({ books: await safe(listBooks()), sections: await safe(listSections()) }),
  head: () => ({
    meta: pageMeta({
      title: "Biblioteca",
      description: "Folheie o livro Café, Música e Cristo aqui no site, página por página.",
      path: "/livros",
    }),
  }),
  component: Livros,
});

function Livros() {
  const initial = Route.useLoaderData();
  const q = useQuery({ queryKey: ["books"], queryFn: () => listBooks(), initialData: initial.books ?? undefined });
  const sectionsQ = useQuery({
    queryKey: ["book-sections"],
    queryFn: listSections,
    initialData: initial.sections ?? undefined,
  });
  // "todos" abre a página com tudo; as seções filtram
  const [picked, setPicked] = useState<string>("todos");
  const sections = sectionsQ.data ?? [];
  const all = q.data ?? [];
  const sectionIds = new Set(sections.map((x) => x.id));
  const orphans = all.filter((b) => !b.section_id || !sectionIds.has(b.section_id));
  const tabs = [
    { id: "todos", title: "Todos" },
    ...sections.filter((x) => all.some((b) => b.section_id === x.id)).map((x) => ({ id: x.id, title: x.title })),
    ...(orphans.length && sections.length ? [{ id: "outros", title: "Outros" }] : []),
  ];
  const activeId = tabs.some((t) => t.id === picked) ? picked : "todos";
  const shown =
    activeId === "todos" ? all : all.filter((b) => (activeId === "outros" ? orphans.includes(b) : b.section_id === activeId));
  // grupos de três livros, empilhados verticalmente em cada página do carrossel
  const rows: Book[][] = [];
  for (let i = 0; i < shown.length; i += ROW_SIZE) rows.push(shown.slice(i, i + ROW_SIZE));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8">
      <p className="kicker">Livros</p>
      <h1 className="page-title">Nossa biblioteca</h1>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Pegue seu café e folheie o livro página por página, como se estivesse com ele nas mãos.
      </p>

      <p className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-amber-400/15 px-4 py-2.5 text-sm font-bold text-[var(--text)] ring-1 ring-amber-400/40">
        <Crown size={16} className="shrink-0 text-amber-400" /> Acesso a todo o conteúdo por R$ 9,90. Os livros marcados GRÁTIS você lê sem pagar.
      </p>

      {tabs.length > 2 && (
        <div role="tablist" aria-label="Seções" className="scrollbar-none -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === activeId}
              onClick={() => setPicked(t.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${t.id === activeId ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]"}`}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}

      {q.isError ? (
        <ErrorState onRetry={() => void q.refetch()} />
      ) : q.isLoading ? (
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
          {[0, 1].map((i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : !shown.length ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center text-[var(--text-muted)]">
          <BookOpen size={40} className="text-[var(--brand)]" />
          <p>{all.length ? "Em breve vai ter novidades nesta seção." : "Em breve o livro estará disponível para folhear aqui."}</p>
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {rows.map((row, i) => (
            <BooksCarousel key={`${activeId}-${i}`} books={row} />
          ))}
        </div>
      )}
    </div>
  );
}
