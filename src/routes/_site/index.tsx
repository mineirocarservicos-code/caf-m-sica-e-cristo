import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookMarked, BookOpen, Disc3, ListMusic, Mic, Newspaper, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { listBanners, listPlaylistCards, listTopSongs } from "@/lib/api";
import { listLatestBooks, listSections } from "@/lib/books";
import { BookMockup, BooksCarousel } from "@/components/site/BooksCarousel";
import { PlaylistsCarousel } from "@/components/site/PlaylistsCarousel";
import { TopSongs } from "@/components/site/TopSongs";
import { pageMeta, safe } from "@/lib/ssr";
import { HeroBanner } from "@/components/site/HeroBanner";
import { dateLabel, useDailyVerse, useVerseShare } from "@/components/site/DailyVerseCard";
import { ShareButton } from "@/components/site/ShareSheet";
import { ErrorState, SongListSkeleton } from "@/components/site/States";
import { fileUrl } from "@/lib/db";
import { verseText } from "@/lib/dailyVerse";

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

const WRAP = "px-5 sm:px-8";

function Home() {
  const initial = Route.useLoaderData();
  const banners = useQuery({ queryKey: ["banners"], queryFn: listBanners, initialData: initial.banners ?? undefined });
  const top = useQuery({ queryKey: ["top-songs"], queryFn: () => listTopSongs(10), initialData: initial.top ?? undefined });
  const playlists = useQuery({ queryKey: ["playlist-cards"], queryFn: listPlaylistCards, initialData: initial.playlists ?? undefined });
  const books = useQuery({ queryKey: ["latest-books"], queryFn: () => listLatestBooks(10), initialData: initial.books ?? undefined });
  const sections = useQuery({ queryKey: ["book-sections"], queryFn: listSections, initialData: initial.sections ?? undefined });

  // o livro do projeto: o mais antigo da Biblioteca
  const libraryId = sections.data?.find((s) => s.slug === "biblioteca")?.id;
  const bookList = books.data ?? [];
  const mainBook = [...bookList].reverse().find((b) => !libraryId || b.section_id === libraryId) ?? bookList[bookList.length - 1];
  const heroImage = banners.data?.[0] ? fileUrl("covers", banners.data[0].image_path) : null;

  return (
    <div className="pb-4">
      {/* 1. Abertura */}
      <section className={`${WRAP} pt-4 sm:pt-8`}>
        <div className="theme-dark relative isolate overflow-hidden rounded-[1.75rem] bg-[var(--bg)] text-[var(--text)] sm:rounded-[2.25rem]">
          {heroImage ? (
            <img src={heroImage} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(110%_120%_at_85%_0%,oklch(0.42_0.06_60)_0%,oklch(0.26_0.03_55)_55%,oklch(0.19_0.012_50)_100%)]" />
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
          <div className="flex min-h-[460px] max-w-[640px] flex-col justify-end px-6 pb-9 pt-24 sm:min-h-[560px] sm:px-12 sm:pb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">Café, Música e Cristo</p>
            <h1 className="display mt-4 text-[clamp(2.1rem,7.4vw,3.9rem)] font-semibold leading-[1.06] tracking-tight text-white">
              Jesus é o centro. Jesus é o caminho. Jesus é o alvo.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 sm:text-lg">
              Um espaço para desacelerar, ouvir, aprender e se aproximar de Deus.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/palavra" className="inline-flex h-12 items-center rounded-full bg-[oklch(0.965_0.012_85)] px-7 text-[15px] font-bold text-[oklch(0.23_0.012_60)] transition hover:bg-white">
                Começar agora
              </Link>
              <Link to="/sobre" className="inline-flex h-12 items-center rounded-full border border-white/50 px-7 text-[15px] font-bold text-white transition hover:bg-white/10">
                Conhecer o projeto
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Palavra para hoje */}
      <WordOfToday />

      {/* 3. Música para sua caminhada */}
      <section className={`${WRAP} mt-20 sm:mt-28`}>
        <div className="theme-dark rounded-[1.75rem] bg-[var(--bg)] p-5 text-[var(--text)] sm:rounded-[2.25rem] sm:p-10">
          <p className="kicker !text-[var(--text-muted)]">Música</p>
          <h2 className="display mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Música para sua caminhada</h2>
          <p className="mt-2 max-w-md text-[15px] text-[var(--text-muted)]">Canções autorais para ouvir enquanto o café esfria e o coração se aquieta.</p>

          <div className="mt-8">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Mais ouvidas</h3>
            {top.isError ? <ErrorState onRetry={() => void top.refetch()} /> : !top.data ? <SongListSkeleton rows={5} /> : <TopSongs songs={top.data} />}
          </div>

          {!!playlists.data?.length && (
            <div className="mt-10">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Playlists</h3>
                <Link to="/playlists" className="section-link">Ver todas</Link>
              </div>
              <PlaylistsCarousel playlists={playlists.data} />
            </div>
          )}

          <div className="mt-8 grid gap-2 sm:grid-cols-3">
            <MiniLink to="/lancamentos" icon={<Disc3 size={18} />} label="Lançamentos" />
            <MiniLink to="/playlists" icon={<ListMusic size={18} />} label="Todas as playlists" />
            <MiniLink to="/podcast" icon={<Mic size={18} />} label="Podcasts e ministrações" />
          </div>
        </div>
      </section>

      {/* 4. Livros */}
      <section className={`${WRAP} mt-20 sm:mt-28`}>
        <div className="grid items-center gap-8 rounded-[1.75rem] bg-[var(--surface-2)] p-6 sm:grid-cols-[minmax(0,260px)_1fr] sm:gap-14 sm:rounded-[2.25rem] sm:p-12">
          <div className="mx-auto w-[58%] max-w-[230px] sm:w-full">
            {mainBook ? (
              <Link to="/ler/$slug" params={{ slug: mainBook.slug }} aria-label={`Abrir ${mainBook.title}`} className="block transition hover:-translate-y-1">
                <BookMockup book={mainBook} />
              </Link>
            ) : (
              <div className="flex aspect-[148/210] items-center justify-center rounded bg-[var(--surface-3)]"><BookOpen className="text-[var(--brand)]" /></div>
            )}
          </div>
          <div>
            <p className="kicker">O livro</p>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Café, Música e Cristo</h2>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-[var(--text-muted)]">
              Cada capítulo nasce de uma música autoral. Você lê a mensagem, medita na Palavra e, pelo QR Code, ouve a canção que inspirou a página.
            </p>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--text-muted)]">
              Um convite para fazer uma pausa a sós com Deus, como quem toma um café sem pressa.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/livro" className="btn btn-primary">Conhecer o livro</Link>
              <Link to="/livros" className="btn btn-outline">Folhear</Link>
              <Link to="/loja" className="btn btn-outline">Comprar na loja</Link>
            </div>
          </div>
        </div>
        {bookList.length > 1 && (
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="section-title">Mais para ler</h3>
              <Link to="/livros" className="section-link">Ver todos</Link>
            </div>
            <BooksCarousel books={bookList} />
          </div>
        )}
      </section>

      {/* destaques cadastrados no painel (banners) */}
      {!!banners.data?.length && (
        <section className={`${WRAP} mt-20 sm:mt-28`}>
          <HeroBanner banners={banners.data} />
        </section>
      )}

      {/* 5. Continue sua jornada */}
      <section className={`${WRAP} mt-20 sm:mt-28`}>
        <h2 className="display text-3xl font-semibold tracking-tight sm:text-4xl">Continue sua jornada</h2>
        <div className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          <Journey to="/biblia" icon={<BookMarked size={20} />} title="Bíblia online" text="Leia, pesquise e marque onde parou." />
          <Journey to="/devocional-do-dia" icon={<BookOpen size={20} />} title="Devocionais" text="Um estudo por dia, com quiz." />
          <Journey to="/playlists" icon={<ListMusic size={20} />} title="Playlists" text="Seleções para cada momento." />
          <Journey to="/podcast" icon={<Mic size={20} />} title="Podcasts" text="Ministrações para ouvir com calma." />
          <Journey to="/blog" icon={<Newspaper size={20} />} title="Blog" text="Textos para meditar e compartilhar." />
          <Journey to="/sabedoria" icon={<Trophy size={20} />} title="Quiz e ranking" text="Ganhe pontos de Sabedoria." />
        </div>
      </section>
    </div>
  );
}

function MiniLink({ to, icon, label }: { to: "/lancamentos" | "/playlists" | "/podcast"; icon: ReactNode; label: string }) {
  return (
    <Link to={to} className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-[var(--stroke)] px-4 text-[15px] font-semibold transition hover:bg-[var(--surface-2)]">
      <span className="text-[var(--brand)]">{icon}</span>
      {label}
    </Link>
  );
}

function Journey({ to, icon, title, text }: { to: "/biblia" | "/devocional-do-dia" | "/playlists" | "/podcast" | "/blog" | "/sabedoria"; icon: ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 border-b border-[var(--stroke)] py-5 transition hover:bg-[var(--surface-2)]/60">
      <span className="text-[var(--brand)]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-bold">{title}</span>
        <span className="block text-sm text-[var(--text-muted)]">{text}</span>
      </span>
      <ArrowRight size={18} className="shrink-0 text-[var(--text-muted)] transition group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Palavra do dia em destaque: título, versículo, introdução, imagem discreta e acesso à reflexão completa. */
function WordOfToday() {
  const { data, isLoading } = useDailyVerse();
  const payload = useVerseShare(data);
  const bg = data ? fileUrl("covers", data.coverPath) : null;
  const intro = data ? data.message.split(/\n{2,}/)[0] ?? "" : "";
  return (
    <section className={`${WRAP} mt-20 sm:mt-28`}>
      <div className="grid items-stretch gap-8 sm:grid-cols-[1.15fr_1fr] sm:gap-14">
        <div className="flex flex-col justify-center">
          <p className="kicker">Palavra para hoje{data ? ` · ${dateLabel(data.dateKey)}` : ""}</p>
          {isLoading || !data ? (
            <div className="mt-4 h-52 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
          ) : (
            <>
              <h2 className="display mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{data.title}</h2>
              <blockquote className="mt-6 border-l-2 border-[var(--brand)] pl-5">
                <p className="display text-xl italic leading-relaxed sm:text-2xl">“{verseText(data.verses)}”</p>
                <footer className="mt-2 text-sm font-bold tracking-wide text-[var(--brand)]">{data.verseRef}</footer>
              </blockquote>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-[var(--text-muted)]">{intro}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/versiculo-do-dia" className="btn btn-primary">Ler a reflexão completa</Link>
                <Link to="/devocional-do-dia" className="btn btn-outline">Devocional + quiz</Link>
                {payload && <ShareButton payload={payload} size={18} className="icon-btn" />}
              </div>
            </>
          )}
        </div>
        <div className="relative hidden min-h-[320px] overflow-hidden rounded-[1.75rem] bg-[var(--surface-2)] sm:block">
          {bg ? (
            <img src={bg} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(90%_90%_at_30%_20%,var(--surface-3),var(--surface-2))]">
              <span className="display select-none text-[11rem] leading-none text-[var(--brand)]/25">“</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
