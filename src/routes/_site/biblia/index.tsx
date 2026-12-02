import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Loader2 } from "lucide-react";
import { useState } from "react";
import { BIBLE_CREDIT, loadBooks, normalize, searchText, type BookInfo } from "@/lib/bible";
import { BibleSearch } from "@/components/site/BibleSearch";
import { SectionHero } from "@/components/site/ContentBits";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/biblia/")({
  validateSearch: (s: Record<string, unknown>): { q?: string } =>
    typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {},
  head: () => ({
    meta: pageMeta({
      title: "Bíblia Online",
      description: "Leia, pesquise e estude a Bíblia online: busca por referência ou por palavra, capítulo por capítulo.",
      path: "/biblia",
    }),
  }),
  component: Biblia,
});

function Highlight({ text, query }: { text: string; query: string }) {
  const words = normalize(query).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return <>{text}</>;
  const norm = normalize(text);
  const marks: [number, number][] = [];
  for (const w of words) {
    let i = norm.indexOf(w);
    while (i >= 0) {
      marks.push([i, i + w.length]);
      i = norm.indexOf(w, i + w.length);
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  const out: React.ReactNode[] = [];
  let pos = 0;
  marks.forEach(([a, b], k) => {
    if (a < pos) return;
    out.push(text.slice(pos, a));
    out.push(
      <mark key={k} className="rounded bg-[var(--brand)]/30 px-0.5 text-[var(--text)]">
        {text.slice(a, b)}
      </mark>,
    );
    pos = b;
  });
  out.push(text.slice(pos));
  return <>{out}</>;
}

/** Antigo e Novo Testamento em abas (a lista não fica enorme). */
function Testaments({ books }: { books: BookInfo[] }) {
  const [tab, setTab] = useState<"OT" | "NT">("NT");
  const tabs: { id: "OT" | "NT"; label: string }[] = [
    { id: "NT", label: "Novo Testamento" },
    { id: "OT", label: "Antigo Testamento" },
  ];
  return (
    <section className="mt-8">
      <div className="mb-4 flex gap-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface-2)] text-[var(--text-muted)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <BookGrid books={books.filter((b) => b.testamento === tab)} />
    </section>
  );
}

function BookGrid({ books }: { books: BookInfo[] }) {
  return (
    <section>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {books.map((b) => (
          <Link
            key={b.slug}
            to="/biblia/$livro"
            params={{ livro: b.slug }}
            className="flex items-center gap-3 rounded-lg bg-[var(--surface-2)] p-3 transition hover:bg-[var(--surface-3)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--brand)]/15 text-sm font-extrabold text-[var(--brand)]">
              {b.abrev}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{b.nome}</span>
              <span className="text-xs text-[var(--text-muted)]">
                {b.caps.length} {b.caps.length === 1 ? "capítulo" : "capítulos"}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Biblia() {
  const { q } = Route.useSearch();
  const books = useQuery({ queryKey: ["bible-books"], queryFn: loadBooks });
  const results = useQuery({
    queryKey: ["bible-search", q],
    queryFn: () => searchText(q!, books.data!, 150),
    enabled: !!q && !!books.data,
  });

  return (
    <div>
      <SectionHero icon={BookOpen} title="Bíblia Online" text="Leia, pesquise e estude a Palavra de Deus.">
        <div className="mt-6">
          <BibleSearch key={q ?? ""} initial={q ?? ""} />
        </div>
      </SectionHero>

      <div className="px-4 sm:px-8">
        {q ? (
          <section>
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-bold">Resultados para “{q}”</h2>
              <Link to="/biblia" className="text-sm font-bold text-[var(--text-muted)] hover:underline">
                Ver livros
              </Link>
            </div>
            {results.isLoading || books.isLoading ? (
              <p className="flex items-center gap-2 py-8 text-[var(--text-muted)]">
                <Loader2 size={18} className="animate-spin" /> Procurando em toda a Bíblia…
              </p>
            ) : (results.data?.length ?? 0) === 0 ? (
              <p className="py-8 text-[var(--text-muted)]">
                Nada encontrado. Tente outra palavra ou uma referência como “Salmos 23”.
              </p>
            ) : (
              <>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {results.data!.length >= 150 ? "Mostrando os primeiros 150 versículos" : `${results.data!.length} versículos`}
                </p>
                <ul className="mt-4 divide-y divide-[var(--stroke)]">
                  {results.data!.map((h) => (
                    <li key={`${h.book.slug}-${h.chapter}-${h.verse}`}>
                      <Link
                        to="/biblia/$livro/$capitulo"
                        params={{ livro: h.book.slug, capitulo: String(h.chapter) }}
                        search={{ v: h.verse, ate: h.verse }}
                        className="block rounded-lg px-2 py-3 transition hover:bg-[var(--surface-2)]"
                      >
                        <p className="text-sm font-bold text-[var(--brand)]">
                          {h.book.nome} {h.chapter}:{h.verse}
                        </p>
                        <p className="mt-0.5 leading-relaxed text-[var(--text)]/90">
                          <Highlight text={h.text} query={q} />
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        ) : books.data ? (
          <Testaments books={books.data} />
        ) : (
          <PageLoading />
        )}
        <p className="mt-10 text-xs text-[var(--text-muted)]">Texto bíblico: {BIBLE_CREDIT}</p>
      </div>
    </div>
  );
}
