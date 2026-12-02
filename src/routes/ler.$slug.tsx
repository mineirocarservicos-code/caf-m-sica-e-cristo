import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns2,
  Headphones,
  List,
  Loader2,
  Pause,
  RectangleVertical,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { audioUrls, getBookBySlug, loadTexts, pageUrls, type TocEntry } from "@/lib/books";
import { pageMeta, safe } from "@/lib/ssr";
import { fileUrl } from "@/lib/db";
import { coverPath } from "@/lib/books";
import { BookReader, spreadPages, useDefaultMode } from "@/components/book/BookReader";
import { useNarration } from "@/components/book/useNarration";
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
      path: `/ler/${loaderData?.book?.slug ?? ""}`,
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
  const [tocOpen, setTocOpen] = useState(false);
  const textsQ = useQuery({
    queryKey: ["book-texts", book?.id, book?.text_path],
    queryFn: () => loadTexts(book!),
    enabled: !!book?.text_path,
    staleTime: 60 * 60 * 1000,
  });
  const audioQ = useQuery({
    queryKey: ["book-audio", book?.id, book?.audio?.key],
    queryFn: () => audioUrls(book!),
    enabled: !!book?.audio?.dir,
    staleTime: 60 * 60 * 1000,
  });
  const nextRef = useRef<{ canNext: boolean; next: () => void } | null>(null);
  const totalPages = urlsQ.data?.length ?? 0;
  const visible = useMemo(() => {
    if (!totalPages) return [];
    const p = Math.min(page, totalPages - 1);
    return mode === "spread" ? spreadPages(Math.floor((p + 1) / 2), totalPages).filter((x) => x >= 0) : [p];
  }, [page, mode, totalPages]);
  const narration = useNarration({
    texts: textsQ.data ?? null,
    audio: audioQ.data ?? null,
    visible,
    onPageDone: () => {
      const n = nextRef.current;
      if (!n?.canNext) return false;
      n.next();
      return true;
    },
  });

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
            footer={(c) => {
              nextRef.current = { canNext: c.canNext, next: c.next };
              return (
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
                  <div className="flex min-w-0 items-center gap-2 sm:flex-1">
                    <button
                      type="button"
                      onClick={() => setTocOpen(true)}
                      aria-label="Sumário"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
                    >
                      <List size={22} />
                    </button>
                    <CoffeeCup className="hidden h-8 w-8 shrink-0 text-[var(--brand)] lg:block" />
                    <p className="hidden truncate text-xs text-[var(--text-muted)] lg:block">
                      Pegue seu café e fique um pouco com Deus.
                    </p>
                  </div>
                  <div className="flex flex-1 items-center justify-center gap-1.5 sm:flex-none">
                    <button type="button" onClick={c.first} disabled={!c.canPrev} aria-label="Início" className="hidden rounded-full p-2 text-[var(--text-muted)] disabled:opacity-30 sm:block">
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
                    <button type="button" onClick={c.last} disabled={!c.canNext} aria-label="Fim" className="hidden rounded-full p-2 text-[var(--text-muted)] disabled:opacity-30 sm:block">
                      <ChevronsRight size={20} />
                    </button>
                  </div>
                  <div className="flex justify-end sm:flex-1">
                    {narration.supported && (
                      <button
                        type="button"
                        onClick={narration.playing ? narration.stop : narration.start}
                        aria-label={narration.playing ? "Parar a leitura" : "Ouvir a página"}
                        className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                          narration.playing
                            ? "bg-[var(--brand)] text-[var(--brand-ink)]"
                            : "bg-[var(--surface-3)] text-[var(--text)]"
                        }`}
                      >
                        {narration.playing ? <Pause size={16} fill="currentColor" /> : <Headphones size={16} />}
                        <span className="hidden sm:inline">{narration.playing ? "Parar" : "Ouvir"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </footer>
              );
            }}
          />
        )}
      </main>

      {tocOpen && book && (
        <TocSheet
          toc={book.toc ?? []}
          current={page + 1}
          onPick={(p) => {
            setPage(Math.max(0, Math.min(p - 1, totalPages - 1)));
            setTocOpen(false);
          }}
          onClose={() => setTocOpen(false)}
        />
      )}
    </div>
  );
}

/** Janela do sumário: toca no capítulo e o livro abre nele. */
function TocSheet({
  toc,
  current,
  onPick,
  onClose,
}: {
  toc: TocEntry[];
  current: number;
  onPick: (page: number) => void;
  onClose: () => void;
}) {
  const items = [{ page: 1, title: "Capa", label: null } as TocEntry, ...toc.filter((e) => e.page > 1)];
  const active = items.reduce((a, e, i) => (e.page <= current ? i : a), 0);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div
        className="flex max-h-[80dvh] w-full max-w-md flex-col rounded-t-3xl bg-[var(--surface)] pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <div className="flex items-center gap-2">
            <CoffeeCup className="h-7 w-7 text-[var(--brand)]" />
            <p className="text-lg font-extrabold">Sumário</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-white/10">
            <X size={20} />
          </button>
        </div>
        {toc.length === 0 && (
          <p className="px-5 pb-2 text-sm text-[var(--text-muted)]">
            O sumário deste livro ainda não foi montado.
          </p>
        )}
        <ul className="min-h-0 flex-1 overflow-y-auto px-3">
          {items.map((e, i) => (
            <li key={`${e.page}-${i}`}>
              <button
                ref={i === active ? activeRef : undefined}
                type="button"
                onClick={() => onPick(e.page)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-white/5 ${
                  i === active ? "bg-[var(--brand)]/15" : ""
                }`}
              >
                <span className="min-w-0 flex-1">
                  {e.label && (
                    <span className="block text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
                      {e.label}
                    </span>
                  )}
                  <span className="block truncate font-semibold">{e.title}</span>
                </span>
                <span className="shrink-0 text-sm tabular-nums text-[var(--text-muted)]">{e.page}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
