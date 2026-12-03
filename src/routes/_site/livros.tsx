import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, BookOpenText, Crown, Lock } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useState } from "react";
import { coverPath, listBooks, listSections } from "@/lib/books";
import { fileUrl } from "@/lib/db";
import { pageMeta, safe } from "@/lib/ssr";
import { ErrorState } from "@/components/site/States";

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
  const { session, plan } = useAuth();
  const q = useQuery({ queryKey: ["books"], queryFn: () => listBooks(), initialData: initial.books ?? undefined });
  const sectionsQ = useQuery({
    queryKey: ["book-sections"],
    queryFn: listSections,
    initialData: initial.sections ?? undefined,
  });
  const [picked, setPicked] = useState<string | null>(null);
  const sections = sectionsQ.data ?? [];
  const all = q.data ?? [];
  const sectionIds = new Set(sections.map((x) => x.id));
  const orphans = all.filter((b) => !b.section_id || !sectionIds.has(b.section_id));
  // abas: as seções do painel (+ "Outros" se sobrar livro sem seção)
  const tabs = [
    ...sections.map((x) => ({ id: x.id, title: x.title })),
    ...(orphans.length ? [{ id: "outros", title: "Outros" }] : []),
  ];
  const activeId = tabs.some((t) => t.id === picked) ? picked : (tabs.find((t) => all.some((b) => (t.id === "outros" ? orphans.includes(b) : b.section_id === t.id)))?.id ?? tabs[0]?.id ?? null);
  const shown = all.filter((b) => (activeId === "outros" ? orphans.includes(b) : b.section_id === activeId));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8">
      <p className="kicker">Livros</p>
      <h1 className="page-title">Nossa biblioteca</h1>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Pegue seu café e folheie o livro página por página, como se estivesse com ele nas mãos.
      </p>

      {tabs.length > 1 && (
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
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {shown.map((b) => {
            const cover = fileUrl("covers", coverPath(b));
            return (
              <li key={b.id}>
                <Link to="/ler/$slug" params={{ slug: b.slug }} className="group block">
                  <div className="relative mx-auto w-[88%] [perspective:900px]">
                    <div className="relative aspect-[148/210] overflow-hidden rounded-[2px_6px_6px_2px] bg-[var(--surface-2)] shadow-[0_22px_40px_-12px_rgba(0,0,0,.7),6px_0_0_-2px_#e9e2d6,9px_2px_0_-3px_#d8cfc0] transition duration-500 [transform:rotateY(-14deg)] group-hover:[transform:rotateY(-4deg)]">
                      {cover ? (
                        <img src={cover} alt={b.title} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center">
                          <BookOpen size={36} className="text-[var(--brand)]" />
                        </span>
                      )}
                      <span className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/40 via-white/10 to-transparent" />
                    </div>
                  </div>
                  <p className="mt-5 font-bold leading-tight">{b.title}</p>
                  {b.subtitle && <p className="mt-0.5 text-sm text-[var(--text-muted)]">{b.subtitle}</p>}
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)]">
                    {b.access === "pro" && plan !== "pro" ? (
                      <>
                        <Crown size={16} /> Livro do plano Pro
                      </>
                    ) : !session ? (
                      <>
                        <Lock size={16} /> Entre para ler
                      </>
                    ) : (
                      <>
                        <BookOpenText size={16} /> Folhear o livro
                      </>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
