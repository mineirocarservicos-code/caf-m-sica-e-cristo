import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpenText, ChevronRight, ShoppingBag, Trophy } from "lucide-react";
import { listBanners, listPlaylistCards, listTopSongs } from "@/lib/api";
import { listLatestBooks, listSections } from "@/lib/books";
import { BookMockup, BooksCarousel } from "@/components/site/BooksCarousel";
import { PlaylistsCarousel } from "@/components/site/PlaylistsCarousel";
import { TopSongs } from "@/components/site/TopSongs";
import { DEFAULT_TINT } from "@/lib/color";
import { pageMeta, safe } from "@/lib/ssr";
import { HeroBanner } from "@/components/site/HeroBanner";
import { DailyVerseCard } from "@/components/site/DailyVerseCard";
import { ErrorState, SongListSkeleton } from "@/components/site/States";

export const Route = createFileRoute("/_site/")({
  // dados já vêm prontos do servidor (primeira tela rápida e boa para o Google)
  loader: async () => {
    const [banners, top, playlists, books, sections] = await Promise.all([
      safe(listBanners()),
      safe(listTopSongs(10)),
      safe(listPlaylistCards()),
      safe(listLatestBooks(10)),
      safe(listSections()),
    ]);
    return { banners, top, playlists, books, sections };
  },
  head: () => ({ meta: pageMeta({ path: "/" }) }),
  component: Home,
});

function Home() {
  const initial = Route.useLoaderData();
  const banners = useQuery({ queryKey: ["banners"], queryFn: listBanners, initialData: initial.banners ?? undefined });
  const top = useQuery({ queryKey: ["top-songs"], queryFn: () => listTopSongs(10), initialData: initial.top ?? undefined });
  const playlists = useQuery({
    queryKey: ["playlist-cards"],
    queryFn: listPlaylistCards,
    initialData: initial.playlists ?? undefined,
  });
  const books = useQuery({
    queryKey: ["latest-books"],
    queryFn: () => listLatestBooks(10),
    initialData: initial.books ?? undefined,
  });
  const sections = useQuery({ queryKey: ["book-sections"], queryFn: listSections, initialData: initial.sections ?? undefined });

  // o livro do projeto (para o cartão "Conheça o livro"): o mais antigo da Biblioteca
  const libraryId = sections.data?.find((s) => s.slug === "biblioteca")?.id;
  const bookList = books.data ?? [];
  const mainBook =
    [...bookList].reverse().find((b) => !libraryId || b.section_id === libraryId) ?? bookList[bookList.length - 1];

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72"
        style={{ background: `linear-gradient(180deg, ${DEFAULT_TINT} 0%, transparent 100%)`, opacity: 0.35 }}
      />
      <div className="relative px-4 pb-6 pt-4 sm:px-8 sm:pt-8">
        {/* 1. Marca, disco e mensagem principal */}
        <HeroBanner banners={banners.data ?? []} />

        {/* 2. Versículo do dia */}
        <Section title="Palavra de hoje">
          <DailyVerseCard />
          <Link
            to="/devocional-do-dia"
            className="mt-3 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[var(--brand)]/25 to-[var(--surface-2)] p-4 ring-1 ring-[var(--brand)]/30 transition hover:ring-[var(--brand)]/60"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/25 text-[var(--brand)]">
              <Trophy size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold uppercase tracking-wider text-[var(--brand)]">Missão do dia</span>
              <span className="block text-lg font-extrabold leading-tight text-[var(--text)]">Devocional completo + quiz</span>
              <span className="block text-sm text-[var(--text-muted)]">Responda, ganhe pontos e suba no ranking Sabedoria.</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-[var(--text-muted)]" />
          </Link>
        </Section>

        {/* 3. Top 10 mais ouvidas */}
        <Section title="Top 10 mais ouvidas">
          {top.isError ? (
            <ErrorState onRetry={() => void top.refetch()} />
          ) : !top.data ? (
            <SongListSkeleton rows={5} />
          ) : (
            <TopSongs songs={top.data} />
          )}
        </Section>

        {/* 4. Playlists do site */}
        {!!playlists.data?.length && (
          <Section
            title="Playlists"
            action={
              <Link to="/playlists" className="section-link">
                Ver todas
              </Link>
            }
          >
            <PlaylistsCarousel playlists={playlists.data} />
          </Section>
        )}

        {/* 5. Livros */}
        {!!bookList.length && (
          <Section
            title="Livros"
            action={
              <Link to="/livros" className="section-link">
                Ver todos
              </Link>
            }
          >
            <BooksCarousel books={bookList} />
          </Section>
        )}

        {/* 6. Conheça o livro */}
        <section className="mt-12 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#3a2414,#1a110b)] p-6 ring-1 ring-white/5 sm:p-8">
          <div className="flex items-center gap-5 sm:gap-8">
            <div className="min-w-0 flex-1">
              <p className="kicker">O livro</p>
              <h2 className="mt-2 text-[1.65rem] font-extrabold leading-[1.1] tracking-tight sm:text-4xl">
                Conheça o livro <span className="text-[var(--brand)]">Café, Música e Cristo</span>
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--text-muted)]">
                Para ler e também ouvir: cada capítulo nasce de uma música autoral.
              </p>
              <Link to="/livros" className="btn btn-primary mt-5 inline-flex">
                <BookOpenText size={17} /> Folhear o livro
              </Link>
            </div>
            {mainBook && (
              <Link
                to="/ler/$slug"
                params={{ slug: mainBook.slug }}
                aria-label={`Abrir ${mainBook.title}`}
                className="w-[34%] max-w-[170px] shrink-0 -rotate-3 transition hover:rotate-0"
              >
                <BookMockup book={mainBook} />
              </Link>
            )}
          </div>
        </section>

        {/* 7. Loja */}
        <Link
          to="/loja"
          className="group mt-10 flex items-center gap-4 rounded-2xl border border-white/10 p-5 transition hover:bg-white/5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
            <ShoppingBag size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">Loja</span>
            <span className="block text-sm text-[var(--text-muted)]">O livro e produtos do projeto</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-[var(--text-muted)] transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="section-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
