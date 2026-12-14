import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Camera, Headphones, Play, ShoppingBag } from "lucide-react";
import { listSongs, toTracks } from "@/lib/api";
import { listCategories, listRows } from "@/lib/content";
import { listLatestBooks, listSections } from "@/lib/books";
import { pageMeta, safe } from "@/lib/ssr";
import { usePlayer } from "@/components/player/PlayerProvider";
import { SongList } from "@/components/site/SongList";
import { CoffeeCup } from "@/components/site/Decor";
import { ErrorState, SongListSkeleton } from "@/components/site/States";

export const Route = createFileRoute("/_site/livro")({
  loader: async () => ({ songs: await safe(listSongs()) }),
  head: () => ({
    meta: pageMeta({
      title: "O livro",
      description:
        "Café, Música e Cristo: um livro para ler, ouvir e se apaixonar por Jesus. Cada capítulo nasce de uma música autoral e tem um QR Code para ouvir.",
      path: "/livro",
    }),
  }),
  component: Livro,
});

const STEPS = [
  { icon: BookOpen, title: "Leia o capítulo", text: "A letra, a mensagem e a história por trás da canção." },
  { icon: Camera, title: "Aponte a câmera", text: "Use a câmera do celular no QR Code impresso no capítulo." },
  { icon: Headphones, title: "Ouça e adore", text: "A música abre aqui no site e toca na hora, com a letra na tela." },
];

function Livro() {
  const initial = Route.useLoaderData();
  const songs = useQuery({ queryKey: ["songs"], queryFn: listSongs, initialData: initial.songs ?? undefined });
  // produto "livro" na loja (se cadastrado no painel)
  const bookCategory = useQuery({
    queryKey: ["categories", "product"],
    queryFn: () => listCategories("product"),
  });
  const products = useQuery({
    queryKey: ["public-rows", "products"],
    queryFn: () => listRows("products", { orderBy: "sort_order", ascending: true, publishedOnly: true }),
  });
  const livrosId = bookCategory.data?.find((c) => c.slug === "livros")?.id;
  const bookProduct = (products.data ?? []).find((p) => livrosId && p["category_id"] === livrosId);

  const booksQ = useQuery({ queryKey: ["latest-books"], queryFn: () => listLatestBooks(10) });
  const sectionsQ = useQuery({ queryKey: ["book-sections"], queryFn: listSections });
  const libraryId = sectionsQ.data?.find((x) => x.slug === "biblioteca")?.id;
  const bookList = booksQ.data ?? [];
  const mainBook = [...bookList].reverse().find((b) => !libraryId || b.section_id === libraryId) ?? bookList[bookList.length - 1];

  const { playQueue } = usePlayer();
  const chapters = (songs.data ?? []).filter((s) => s.chapter_number != null);
  const tracks = toTracks(chapters);

  return (
    <div>
      {/* apresentação */}
      <section className="bg-[linear-gradient(180deg,var(--surface-2)_0%,transparent_100%)] px-4 pb-10 pt-10 sm:px-8 sm:pt-14">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="kicker">O livro</p>
            <h1 className="page-title mt-2">Café, Música e Cristo</h1>
            <p className="mt-3 text-lg font-semibold text-[var(--text)]/90">
              Para ler, ouvir e se apaixonar... <span className="font-hand text-2xl text-[var(--brand)]">por Jesus.</span>
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-muted)] sm:text-base">
              Um livro que você lê e também escuta: cada capítulo nasce de uma música autoral.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {tracks.length > 0 && (
                <button type="button" onClick={() => playQueue(tracks, 0)} className="btn btn-primary">
                  <Play size={16} fill="currentColor" /> Ouvir os capítulos
                </button>
              )}
              {mainBook ? (
                <Link to="/ler/$slug" params={{ slug: mainBook.slug }} className="btn btn-outline">
                  <BookOpen size={16} /> Folhear o livro
                </Link>
              ) : (
                <Link to="/livros" className="btn btn-outline">
                  <BookOpen size={16} /> Folhear o livro
                </Link>
              )}
            </div>
          </div>
          <div className="mx-auto hidden h-48 w-48 items-center justify-center rounded-full bg-[var(--text)] text-[var(--coffee)] shadow-2xl md:flex">
            <CoffeeCup className="h-28 w-28" />
          </div>
        </div>
      </section>

      <div className="px-4 sm:px-8">
        {/* como funciona */}
        <section className="mt-6">
          <h2 className="section-title">Como funciona</h2>
          <ol className="mt-3 divide-y divide-[var(--stroke)] sm:grid sm:grid-cols-3 sm:gap-3 sm:divide-y-0">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-4 py-4 sm:rounded-xl sm:bg-[var(--surface-2)] sm:p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15 text-sm font-extrabold text-[var(--brand)]">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-bold">{s.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-[var(--text-muted)]">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* capítulos */}
        <section className="mt-12">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="section-title">Capítulos para ouvir</h2>
            <Link to="/musicas" className="section-link">
              Todas as músicas
            </Link>
          </div>
          {songs.isError ? (
            <ErrorState onRetry={() => void songs.refetch()} />
          ) : !songs.data ? (
            <SongListSkeleton />
          ) : chapters.length === 0 ? (
            <p className="rounded-xl bg-[var(--surface-2)] p-5 text-sm text-[var(--text-muted)]">
              As músicas dos capítulos aparecem aqui assim que forem publicadas.
            </p>
          ) : (
            <div className="-mx-2">
              <SongList songs={chapters} />
            </div>
          )}
        </section>

        {bookProduct ? (
          <Link
            to="/recomendo/$slug"
            params={{ slug: String(bookProduct["slug"]) }}
            className="group mt-10 flex items-center gap-4 rounded-2xl border border-[var(--on)]/10 p-5 transition hover:bg-[var(--on)]/5"
          >
            <ShoppingBag size={20} className="shrink-0 text-[var(--brand)]" />
            <span className="flex-1 font-bold">Quero o livro impresso</span>
            <ArrowRight size={18} className="shrink-0 text-[var(--text-muted)]" />
          </Link>
        ) : (
          <Link
            to="/recomendo"
            className="group mt-10 flex items-center gap-4 rounded-2xl border border-[var(--on)]/10 p-5 transition hover:bg-[var(--on)]/5"
          >
            <ShoppingBag size={20} className="shrink-0 text-[var(--brand)]" />
            <span className="flex-1 font-bold">Quero o livro impresso</span>
            <ArrowRight size={18} className="shrink-0 text-[var(--text-muted)]" />
          </Link>
        )}
      </div>
    </div>
  );
}
