import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns2,
  List,
  Loader2,
  Lock,
  Music2,
  Pause,
  Play,
  RectangleVertical,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getBookBySlug, listSections, loadTexts, pageUrls, type TocEntry } from "@/lib/books";
import { songSlugFromPage } from "@/lib/qrScan";
import { pageMeta, safe } from "@/lib/ssr";
import { fileUrl } from "@/lib/db";
import { coverPath } from "@/lib/books";
import { BookReader, spreadPages, useDefaultMode } from "@/components/book/BookReader";
import { EbookViewer, type ReaderCtl } from "@/components/book/EbookViewer";
import { getSongBySlug, toTrack, type Song } from "@/lib/api";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/authContext";
import { useNotice } from "@/lib/notice";
import { markBookFinished, markBookOpened, useBookmark } from "@/lib/account";
import { Logo } from "@/components/site/SiteLayout";
import { CoffeeCup } from "@/components/site/Decor";

// Leitor do e-book: tela própria, sem o menu do site, com cabeçalho e rodapé estilo player.
const PREVIEW_PAGES = 10;
/** Depois da prévia, abre o final do livro: orelha, prefácio e contracapa. */
const TAIL_PAGES = 3;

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
  errorComponent: ReaderError,
});

function ReaderError() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center text-[var(--text)]">
      <p className="text-2xl font-extrabold">Ops! Não consegui abrir este livro</p>
      <p className="max-w-xs text-[var(--text-muted)]">
        Talvez você precise de uma conta grátis para acessar. Que tal começar agora?
      </p>
      <Link to="/planos" className="btn btn-primary">
        Ver a biblioteca completa
      </Link>
      <Link to="/livros" className="btn btn-outline">
        Voltar aos livros
      </Link>
    </div>
  );
}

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
  // quem pode ler: visitante não lê; conta grátis lê os livros liberados; Pro lê todos
  const { ready, session, plan, openAuth, openPlans } = useAuth();
  const need: "account" | "pro" | null = !ready || !book ? null : !session ? "account" : book.access === "pro" && plan !== "pro" ? "pro" : null;
  const bookmark = useBookmark(book?.id);
  const { notify } = useNotice();
  const urlsQ = useQuery({
    queryKey: ["book-pages", book?.id, book?.pages_dir],
    queryFn: () => pageUrls(book!),
    enabled: !!book?.pages_dir && ready,
    staleTime: 60 * 60 * 1000,
  });
  const sectionsQ = useQuery({ queryKey: ["book-sections"], queryFn: listSections, staleTime: 5 * 60 * 1000 });
  // e-book (seção "E-books"): só a leitura online, em tela cheia. Livro: leitura em tela cheia + opção de folhear.
  const ebook = !!book?.section_id && sectionsQ.data?.find((x) => x.id === book.section_id)?.slug === "ebooks";
  const [folheto, setFolheto] = useState(false);
  const modoFolheto = !ebook && folheto;
  const [mode, setMode] = useDefaultMode();
  const [page, setPage] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  // O menu usa exclusivamente a transcrição da página SUMÁRIO salva no cadastro.
  const toc = book?.toc ?? [];

  // textos das páginas: página sem texto (ou só com o número) é candidata a "em branco" no e-book
  const textsQ = useQuery({
    queryKey: ["book-texts", book?.id, book?.text_path],
    queryFn: () => loadTexts(book!),
    enabled: !!book?.text_path && ready,
    staleTime: 60 * 60 * 1000,
  });
  // PDF só com o miolo: abre na capa cadastrada e termina na contracapa (livro ou e-book)
  const coverUrl = book && !book.cover_in_pdf ? fileUrl("covers", book.cover_path) : null;
  const backUrl = book && !book.cover_in_pdf ? fileUrl("covers", book.back_cover_path) : null;
  const lead = coverUrl ? 1 : 0;

  // sem acesso: a capa + 10 páginas de prévia; com acesso: o livro todo. No e-book: capa, miolo e contracapa.
  const { shownUrls, skipFlags } = useMemo(() => {
    const all = urlsQ.data ?? [];
    let idx = all.map((_, i) => i);
    if (need !== null) {
      const head = idx.slice(0, 1 + PREVIEW_PAGES);
      idx = [...head, ...(all.length > head.length + TAIL_PAGES ? idx.slice(-TAIL_PAGES) : idx.slice(head.length))];
    }
    const texts = textsQ.data ?? [];
    const urlsOut: string[] = idx.map((i) => all[i]!);
    // candidata a em branco: sem texto algum ou só dígitos (número da página); sem texto salvo, confere pela imagem
    const flags: boolean[] = idx.map((i) => (texts.length ? !/[^\s\d]/.test(texts[i] ?? "") : true));
    if (coverUrl) {
      urlsOut.unshift(coverUrl);
      flags.unshift(false);
    }
    if (backUrl) {
      urlsOut.push(backUrl);
      flags.push(false);
    }
    return { shownUrls: urlsOut, skipFlags: flags };
  }, [urlsQ.data, textsQ.data, need, coverUrl, backUrl]);
  const totalPages = shownUrls.length;
  const visible = useMemo(() => {
    if (!totalPages) return [];
    const p = Math.min(page, totalPages - 1);
    return mode === "spread" ? spreadPages(Math.floor((p + 1) / 2), totalPages).filter((x) => x >= 0) : [p];
  }, [page, mode, totalPages]);
  // música da página: lê o QR Code da página aberta (o mesmo link que a câmera abriria)
  const firstQrPage = visible.find((i) => i >= 0) ?? -1;
  const qrQ = useQuery({
    queryKey: ["page-qr", book?.id, visible.join(","), shownUrls.length],
    queryFn: async () => {
      for (const i of visible) {
        const u = shownUrls[i];
        const slug = u ? await songSlugFromPage(u) : null;
        if (slug) return slug;
      }
      return null;
    },
    enabled: firstQrPage >= 0 && !!urlsQ.data,
    staleTime: Infinity,
  });
  const songQ = useQuery({
    queryKey: ["page-song", qrQ.data],
    queryFn: async () => {
      const r = await getSongBySlug(qrQ.data!);
      if (r.song) return r.song;
      return r.redirectTo ? ((await getSongBySlug(r.redirectTo)).song ?? null) : null;
    },
    enabled: !!qrQ.data,
    staleTime: 5 * 60 * 1000,
  });
  const pageSong = qrQ.data && songQ.data?.audio_path ? songQ.data : null;

  // trocou de página: a música tocada aqui para e volta para o início
  const player = usePlayer();
  const playerRef = useRef(player);
  playerRef.current = player;
  const startedHere = useRef(new Set<string>());
  const visibleKey = visible.join(",");
  useEffect(() => {
    const p = playerRef.current;
    if (p.current && startedHere.current.has(p.current.id)) {
      p.pause();
      p.seek(0);
    }
  }, [visibleKey]);
  useEffect(
    () => () => {
      // saiu do livro: para a música
      const p = playerRef.current;
      if (p.current && startedHere.current.has(p.current.id)) p.pause();
    },
    [],
  );

  const back = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else void router.navigate({ to: "/livros" });
  };

  // sem acesso: todo livro mostra a capa + 10 páginas para a pessoa conhecer, depois pede conta ou Pro
  const locked = need !== null;
  const preview = locked;
  const urls = shownUrls;
  const askAccess = () => (need === "account" ? openAuth("book") : openPlans("book-pro"));
  const ratio = book?.page_width && book.page_height ? book.page_width / book.page_height : 148 / 210;
  const total = urls.length;

  // histórico de leitura (alimenta "Lendo agora" e "Já li" da credencial)
  const uidRead = session?.user.id;
  const bookIdRead = book?.id;
  useEffect(() => {
    if (!uidRead || !bookIdRead || locked || !total) return;
    void markBookOpened(uidRead, bookIdRead);
  }, [uidRead, bookIdRead, locked, total]);
  useEffect(() => {
    if (!uidRead || !bookIdRead || locked || total < 4) return;
    if (page >= total - 2) void markBookFinished(uidRead, bookIdRead);
  }, [uidRead, bookIdRead, locked, total, page]);

  const renderFooter = (c: ReaderCtl) => {
              if (locked) return <LockFooter kind={need ?? "account"} onAction={askAccess} preview={preview} ctl={c} />;
              return (
              <footer className="relative z-30 border-t border-[var(--on)]/5 bg-[var(--surface)]/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur">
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
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[var(--on)]/10"
                    >
                      <List size={22} />
                    </button>
                    <CoffeeCup className="hidden h-8 w-8 shrink-0 text-[var(--brand)] lg:block" />
                    <p className="hidden truncate text-xs text-[var(--text-muted)] lg:block">
                      Pegue seu café e fique um pouco com Jesus.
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
                    <button
                      type="button"
                      onClick={() => {
                        const here = Math.min(page, total - 1) + 1;
                        bookmark.save(bookmark.page === here ? null : here);
                        notify(
                          bookmark.page === here
                            ? { kind: "info", title: "Marcador removido" }
                            : { kind: "success", title: "Página marcada!", text: `Você volta direto para a página ${here}.` },
                        );
                      }}
                      aria-label={bookmark.page === Math.min(page, total - 1) + 1 ? "Tirar o marcador desta página" : "Marcar esta página"}
                      aria-pressed={bookmark.page === Math.min(page, total - 1) + 1}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[var(--on)]/10 ${bookmark.page === Math.min(page, total - 1) + 1 ? "text-[var(--brand)]" : ""}`}
                    >
                      <Bookmark size={22} fill={bookmark.page === Math.min(page, total - 1) + 1 ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>
              </footer>
              );
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* cabeçalho */}
      <header className="relative z-30 flex items-center gap-2 border-b border-[var(--on)]/5 bg-[var(--bg)]/95 px-2 py-2 backdrop-blur">
        <button
          type="button"
          onClick={back}
          aria-label="Voltar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[var(--on)]/10"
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
        {total > 0 && !ebook && (
          <button
            type="button"
            onClick={() => setFolheto(!folheto)}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 text-xs font-semibold"
            aria-label={modoFolheto ? "Voltar para a leitura em tela cheia" : "Folhear como o livro impresso"}
          >
            <BookOpen size={16} />
            {modoFolheto ? "E-book" : "Folhear"}
          </button>
        )}
        {total > 0 && modoFolheto && (
          <button
            type="button"
            onClick={() => setMode(mode === "spread" ? "single" : "spread")}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 text-xs font-semibold"
            aria-label={mode === "spread" ? "Ver uma página" : "Ver duas páginas, como impresso"}
          >
            {mode === "spread" ? <RectangleVertical size={16} /> : <Columns2 size={16} />}
            <span className="hidden sm:inline">{mode === "spread" ? "1 página" : "Impresso"}</span>
          </button>
        )}
      </header>

      {/* livro */}
      {total > 0 && (modoFolheto || !!pageSong) && (
        <div className="flex h-14 shrink-0 items-center justify-center px-4">
          <ChapterSong song={pageSong} onPlay={(id) => startedHere.current.add(id)} />
        </div>
      )}
      <main className="relative min-h-0 flex-1">
        {bookQ.isLoading || !ready || (book?.pages_dir && urlsQ.isLoading) ? (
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
          modoFolheto ? (
          <BookReader
            urls={urls}
            ratio={ratio}
            mode={mode}
            page={Math.min(page, total - 1)}
            onPage={setPage}
            {...(locked && !preview ? { onLockedTap: askAccess } : {})}
            {...(preview ? { onEnd: askAccess } : {})}
            footer={renderFooter}
          />
          ) : (
          <EbookViewer
            urls={urls}
            skip={skipFlags}
            page={Math.min(page, total - 1)}
            onPage={setPage}
            onLockedTap={locked && !preview ? askAccess : undefined}
            onEnd={preview ? askAccess : undefined}
            footer={renderFooter}
          />
          )
        )}
      </main>

      {tocOpen && book && (
        <TocSheet
          toc={toc}
          bookmark={bookmark.page}
          current={page + 1 - lead}
          onPick={(p) => {
            setPage(Math.max(0, Math.min(p - 1 + lead, totalPages - 1)));
            setTocOpen(false);
          }}
          onClose={() => setTocOpen(false)}
        />
      )}
    </div>
  );
}

/** Botão para ouvir a música do capítulo de fundo, enquanto lê. */
function ChapterSong({ song, onPlay }: { song: Song | null; onPlay: (id: string) => void }) {
  const { current, isPlaying, playQueue, toggle } = usePlayer();
  if (!song) return null;
  const mine = current?.id === song.id;
  const playing = mine && isPlaying;
  const play = () => {
    onPlay(song.id);
    if (mine) return toggle();
    const t = toTrack(song);
    if (t) playQueue([t], 0);
  };
  return (
    <button
      type="button"
      onClick={play}
      className="flex max-w-full items-center gap-2 rounded-full bg-[var(--surface-2)]/95 py-1.5 pl-1.5 pr-4 text-left shadow-lg ring-1 ring-[var(--on)]/10 backdrop-blur"
      aria-label={playing ? `Pausar ${song.title}` : `Ouvir ${song.title}`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
        {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-0.5" />}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[var(--brand)]">
          <Music2 size={11} /> {playing ? "Tocando" : "Ouvir a música"}
        </span>
        <span className="block truncate text-sm font-semibold leading-tight">{song.title}</span>
      </span>
    </button>
  );
}

/** Janela do sumário: toca no capítulo e o livro abre nele. */
function TocSheet({
  toc,
  bookmark,
  current,
  onPick,
  onClose,
}: {
  toc: TocEntry[];
  bookmark: number | null;
  current: number;
  onPick: (page: number) => void;
  onClose: () => void;
}) {
  const items = [{ page: 1, title: "Capa", label: null } as TocEntry, ...toc.filter((e) => e.section || e.page > 1)];
  const active = items.reduce((a, e, i) => (!e.section && e.page <= current ? i : a), 0);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div className="theme-dark fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div
        className="flex max-h-[80dvh] w-full max-w-md flex-col rounded-t-3xl bg-[var(--surface)] pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <div className="flex items-center gap-2">
            <CoffeeCup className="h-7 w-7 text-[var(--brand)]" />
            <p className="text-lg font-extrabold">Sumário</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-[var(--on)]/10">
            <X size={20} />
          </button>
        </div>
        {bookmark !== null && (
          <button
            type="button"
            onClick={() => onPick(bookmark)}
            className="mx-4 mb-2 flex items-center gap-2 rounded-xl bg-[var(--brand)]/15 px-3 py-3 text-left font-semibold text-[var(--brand)]"
          >
            <Bookmark size={18} fill="currentColor" /> Ir para o meu marcador (página {bookmark})
          </button>
        )}
        {toc.length === 0 && (
          <p className="px-5 pb-2 text-sm text-[var(--text-muted)]">
            O sumário deste livro ainda não foi montado.
          </p>
        )}
        <ul className="min-h-0 flex-1 overflow-y-auto px-3">
          {items.map((e, i) => (
            <li key={`${e.page}-${i}`}>
              {e.section ? (
                <div className="px-3 pb-1 pt-4 text-xs font-extrabold uppercase tracking-widest text-[var(--brand)]">{e.title}</div>
              ) : (
                <button
                  ref={i === active ? activeRef : undefined}
                  type="button"
                  onClick={() => onPick(e.page)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[var(--on)]/5 ${i === active ? "bg-[var(--brand)]/15" : ""}`}
                >
                  <span className="min-w-0 flex-1">
                    {e.label && <span className="block text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">{e.label}</span>}
                    <span className="block font-semibold">{e.title}</span>
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-[var(--text-muted)]">{e.page}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Barra no lugar dos controles quando a pessoa ainda não pode folhear o livro. */
function LockFooter({
  kind,
  onAction,
  preview,
  ctl,
}: {
  kind: "account" | "pro";
  onAction: () => void;
  preview: boolean;
  ctl: { canPrev: boolean; prev: () => void; next: () => void; label: string };
}) {
  const text = preview
    ? kind === "account"
      ? `Prévia grátis: as primeiras ${PREVIEW_PAGES} páginas e o final do livro. Crie sua conta para continuar.`
      : `Prévia grátis: as primeiras ${PREVIEW_PAGES} páginas e o final do livro. Para ler o livro inteiro: acesso à biblioteca por R$ 9,90.`
    : kind === "account"
      ? "Crie sua conta grátis para folhear este livro"
      : "Este livro faz parte da biblioteca (R$ 9,90)";
  return (
    <footer className="relative z-30 border-t border-[var(--on)]/5 bg-[var(--surface)]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
      <div className="mx-auto flex max-w-md flex-col items-center gap-2 text-center">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Lock size={16} className="shrink-0 text-[var(--brand)]" />
          {text}
        </p>
        {preview && (
          <div className="flex w-full items-center justify-between gap-2">
            <button type="button" onClick={ctl.prev} disabled={!ctl.canPrev} className="btn btn-outline btn-sm disabled:opacity-40">
              Anterior
            </button>
            <span className="text-xs text-[var(--text-muted)]">{ctl.label}</span>
            <button type="button" onClick={ctl.next} className="btn btn-outline btn-sm">
              Próxima
            </button>
          </div>
        )}
        <button type="button" onClick={onAction} className="btn btn-primary w-full justify-center">
          {kind === "account" ? "Criar conta grátis ou entrar" : "Liberar a biblioteca por R$ 9,90"}
        </button>
      </div>
    </footer>
  );
}
