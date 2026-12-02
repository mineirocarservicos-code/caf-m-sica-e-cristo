import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Columns2, Loader2, RectangleVertical } from "lucide-react";
import { useEffect, useState } from "react";
import { getBookBySlug, pageUrls } from "@/lib/books";
import { pageMeta, safe } from "@/lib/ssr";
import { fileUrl } from "@/lib/db";
import { coverPath } from "@/lib/books";
import { BookReader, useDefaultMode } from "@/components/book/BookReader";
import { Logo } from "@/components/site/SiteLayout";
import { CoffeeCup } from "@/components/site/Decor";

// Leitor do e-book: tela própria, sem o menu do site, com cabeçalho e rodapé estilo player.
export const Route = createFileRoute("/ler/$slug")({
  loader: async ({ params }) => ({ book: await safe(getBookBySlug(params.slug)) }),
  head: ({ loaderData }) => ({
    meta: pageMeta({
      title: loaderData?.book?.title ?? "Livro",
      description: loaderData?.book?.subtitle ?? "Folheie o livro Café, Música e Cristo.",
      image: loaderData?.book ? fileUrl("covers", coverPath(loaderData.book)) : null,
      path: loaderData?.book ? `/ler/${loaderData.book.slug}` : undefined,
    }),
  }),
  component: Ler,
});

function Ler() {
  const { slug } = Route.useParams();
  const initial = Route.useLoaderData();
  const router = useRouter();
  const bookQ = useQuery({
    queryKey: ["book", slug],
    queryFn: () => getBookBySlug(slug),
    initialData: initial.book ?? undefined,
  });
  const book = bookQ.data ?? null;
  const urlsQ = useQuery({
    queryKey: ["book-pages", book?.id, book?.pages_dir],
    queryFn: () => pageUrls(book!),
    enabled: !!book?.pages_dir,
    staleTime: 60 * 60 * 1000,
  });
  const [mode, setMode] = useDefaultMode();
  const [page, setPage] = useState(0);

  // lembra a página onde parou
  const storeKey = `livro:${slug}`;
  useEffect(() => {
    try {
      const p = Number(window.localStorage.getItem(storeKey));
      if (p > 0) setPage(p);
    } catch {
      /* sem memória no navegador */
    }
  }, [storeKey]);
  useEffect(() => {
    try {
      window.localStorage.setItem(storeKey, String(page));
    } catch {
      /* sem memória no navegador */
    }
  }, [page, storeKey]);

  const back = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else void router.navigate({ to: "/livros" });
  };

  const urls = urlsQ.data ?? [];
  const ratio = book?.page_width && book.page_height ? book.page_width / book.page_height : 148 / 210;
  const total = urls.length;

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* cabeçalho */}
      <header className="relative z-30 flex items-center gap-2 border-b border-white/5 bg-[var(--bg)]/95 px-2 py-2 backdrop-blur">
        <button
          type="button"
          onClick={back}
          aria-label="Voltar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
        >
          <ArrowLeft size={22} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Logo compact />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-extrabold leading-tight">{book?.title ?? "Livro"}</p>
            <p className="truncate text-xs text-[var(--text-muted)]">{book?.subtitle ?? "Café, Música e Cristo"}</p>
          </div>
        </div>
        {total > 0 && (
          <button
            type="button"
            onClick={() => setMode(mode === "spread" ? "single" : "spread")}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 text-xs font-semibold"
            aria-label={mode === "spread" ? "Ver uma página" : "Ver duas páginas, como impresso"}
          >
            {mode === "spread" ? <RectangleVertical size={16} /> : <Columns2 size={16} />}
            {mode === "spread" ? "1 página" : "Impresso"}
          </button>
        )}
      </header>

      {/* livro */}
      <main className="relative min-h-0 flex-1">
        {bookQ.isLoading || (book?.pages_dir && urlsQ.isLoading) ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 size={30} className="animate-spin text-[var(--brand)]" />
          </div>
        ) : !book || !total ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <BookOpen size={40} className="text-[var(--brand)]" />
            <p className="font-semibold">Este livro ainda não está disponível.</p>
            <Link to="/livros" className="btn btn-outline btn-sm">
              Ver livros
            </Link>
          </div>
        ) : (
          <BookReader
            urls={urls}
            ratio={ratio}
            mode={mode}
            page={Math.min(page, total - 1)}
            onPage={setPage}
            footer={(c) => (
              <footer className="relative z-30 border-t border-white/5 bg-[var(--surface)]/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur">
                {/* barra de progresso, como no player */}
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, total - 1)}
                  value={Math.min(page, total - 1)}
                  onChange={(e) => setPage(Number(e.target.value))}
                  aria-label="Ir para a página"
                  className="player-range absolute inset-x-0 -top-[7px] w-full"
                />
                <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 pt-3">
                  <div className="hidden min-w-0 flex-1 items-center gap-2 sm:flex">
                    <CoffeeCup className="h-8 w-8 shrink-0 text-[var(--brand)]" />
                    <p className="truncate text-xs text-[var(--text-muted)]">Pegue seu café e fique um pouco com Deus.</p>
                  </div>
                  <div className="flex flex-1 items-center justify-center gap-1.5 sm:flex-none">
                    <button type="button" onClick={c.first} disabled={!c.canPrev} aria-label="Início" className="rounded-full p-2 text-[var(--text-muted)] disabled:opacity-30">
                      <ChevronsLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={c.prev}
                      disabled={!c.canPrev}
                      aria-label="Página anterior"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-3)] disabled:opacity-30"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <span className="min-w-[6.5rem] text-center text-sm font-semibold tabular-nums">{c.label}</span>
                    <button
                      type="button"
                      onClick={c.next}
                      disabled={!c.canNext}
                      aria-label="Próxima página"
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] shadow-lg disabled:opacity-30"
                    >
                      <ChevronRight size={26} />
                    </button>
                    <button type="button" onClick={c.last} disabled={!c.canNext} aria-label="Fim" className="rounded-full p-2 text-[var(--text-muted)] disabled:opacity-30">
                      <ChevronsRight size={20} />
                    </button>
                  </div>
                  <div className="hidden flex-1 sm:block" />
                </div>
              </footer>
            )}
          />
        )}
      </main>
    </div>
  );
}
