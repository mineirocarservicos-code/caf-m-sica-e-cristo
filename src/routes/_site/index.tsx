import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookMarked, BookOpen, Clapperboard, Disc3, ListMusic, Mic, Newspaper, Sparkles, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { listBanners, listPlaylistCards, listTopSongs } from "@/lib/api";
import { listLatestBooks, listSections } from "@/lib/books";
import { BookMockup, BooksCarousel } from "@/components/site/BooksCarousel";
import { PlaylistsCarousel } from "@/components/site/PlaylistsCarousel";
import { TopShowcase } from "@/components/site/TopSongs";
import { pageMeta, safe } from "@/lib/ssr";
import { HeroBanner } from "@/components/site/HeroBanner";
import { dateLabel, useDailyVerse, useVerseShare } from "@/components/site/DailyVerseCard";
import { ShareButton } from "@/components/site/ShareSheet";
import { Vinyl } from "@/components/site/Decor";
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

function Home() {
  const initial = Route.useLoaderData();
  const banners = useQuery({ queryKey: ["banners"], queryFn: listBanners, initialData: initial.banners ?? undefined });
  const top = useQuery({ queryKey: ["top-songs"], queryFn: () => listTopSongs(10), initialData: initial.top ?? undefined });
  const playlists = useQuery({ queryKey: ["playlist-cards"], queryFn: listPlaylistCards, initialData: initial.playlists ?? undefined });
  const books = useQuery({ queryKey: ["latest-books"], queryFn: () => listLatestBooks(10), initialData: initial.books ?? undefined });
  const sections = useQuery({ queryKey: ["book-sections"], queryFn: listSections, initialData: initial.sections ?? undefined });

  const libraryId = sections.data?.find((s) => s.slug === "biblioteca")?.id;
  const bookList = books.data ?? [];
  const mainBook = [...bookList].reverse().find((b) => !libraryId || b.section_id === libraryId) ?? bookList[bookList.length - 1];
  const otherBooks = bookList.filter((b) => b.id !== mainBook?.id);
  const heroImage = banners.data?.[0] ? fileUrl("covers", banners.data[0].image_path) : null;

  return (
    <div>
      {/* 1. Abertura cinematográfica */}
      <section className="band-black relative isolate overflow-hidden">
        {heroImage ? (
          <img src={heroImage} alt="" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-70" />
        ) : (
          <div className="absolute inset-0 -z-20 bg-[radial-gradient(70%_90%_at_82%_30%,#6b4a2c_0%,#2c2118_45%,#101110_100%)]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101110] via-[#101110]/40 to-[#101110]/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101110]/90 via-[#101110]/40 to-transparent" />
        {!heroImage && (
          <div className="pointer-events-none absolute -right-24 top-1/2 -z-10 hidden w-[560px] -translate-y-1/2 opacity-90 md:block">
            <Vinyl label="/capas/capa-cafe-musica-e-cristo.jpg" spinning className="w-full" />
          </div>
        )}
        <div className="mx-auto flex min-h-[560px] max-w-[1180px] flex-col justify-end px-5 pb-14 pt-28 sm:min-h-[680px] sm:px-8 sm:pb-24">
          <p className="rise text-xs font-bold uppercase tracking-[0.3em] text-[var(--brand)]">Para ler, ouvir e se apaixonar por Jesus</p>
          <h1 className="display rise mt-5 max-w-[11ch] text-[clamp(3.4rem,13vw,8rem)] font-bold leading-[0.95] tracking-tight">
            Café, Música e Cristo
          </h1>
          <p className="rise mt-6 max-w-md text-lg leading-relaxed text-[var(--text)]/85 sm:text-xl">
            Coloque o fone, pegue seu café e tenha um momento a sós com Deus.
          </p>
          <div className="rise mt-9 flex flex-wrap gap-3">
            <Link to="/palavra" className="btn btn-primary lift !h-14 !px-9 !text-base">Começar agora</Link>
            <Link to="/musicas" className="btn btn-outline lift !h-14 !px-8 !text-base">Ouvir músicas</Link>
          </div>
        </div>
      </section>

      {/* 2. Palavra de hoje */}
      <WordOfToday />

      {/* 3. Música */}
      <section className="band-graphite py-16 sm:py-24">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <div className="rise flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">Música</p>
              <h2 className="display mt-2 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">As mais ouvidas</h2>
              <p className="mt-3 max-w-md text-[var(--text-muted)]">Canções autorais para ouvir enquanto o café esfria e o coração se aquieta.</p>
            </div>
            <Link to="/musicas" className="btn btn-outline lift">Ver todas as músicas</Link>
          </div>
          <div className="mt-10">
            {top.isError ? <ErrorState onRetry={() => void top.refetch()} /> : !top.data ? <SongListSkeleton rows={5} /> : <TopShowcase songs={top.data} />}
          </div>
          {!!playlists.data?.length && (
            <div className="mt-16">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="display text-2xl font-semibold">Playlists para cada momento</h3>
                <Link to="/playlists" className="section-link">Ver todas</Link>
              </div>
              <PlaylistsCarousel playlists={playlists.data} />
            </div>
          )}
          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            <MiniLink to="/lancamentos" icon={<Disc3 size={18} />} label="Lançamentos" />
            <MiniLink to="/playlists" icon={<ListMusic size={18} />} label="Todas as playlists" />
            <MiniLink to="/podcast" icon={<Mic size={18} />} label="Podcasts e ministrações" />
          </div>
        </div>
      </section>

      {/* 4. Livros */}
      <section className="band-coffee py-16 sm:py-24">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <div className="grid items-center gap-10 sm:grid-cols-[minmax(0,330px)_1fr] sm:gap-16">
            <div className="rise mx-auto w-[66%] max-w-[330px] sm:w-full">
              {mainBook ? (
                <Link to="/ler/$slug" params={{ slug: mainBook.slug }} aria-label={`Abrir ${mainBook.title}`} className="lift block">
                  <BookMockup book={mainBook} />
                </Link>
              ) : (
                <div className="flex aspect-[148/210] items-center justify-center rounded bg-[var(--surface-3)]"><BookOpen className="text-[var(--brand)]" /></div>
              )}
            </div>
            <div className="rise">
              <p className="kicker">Livraria</p>
              <h2 className="display mt-2 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Café, Música e Cristo</h2>
              <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-[var(--text)]/90">
                Cada capítulo nasce de uma música autoral. Você lê a mensagem, medita na Palavra e, pelo QR Code, ouve a canção que inspirou a página.
              </p>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--text-muted)]">
                Um convite para fazer uma pausa a sós com Deus, como quem toma um café sem pressa.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {mainBook && (
                  <Link to="/ler/$slug" params={{ slug: mainBook.slug }} className="btn btn-primary lift">Folhear o livro</Link>
                )}
                <Link to="/livro" className="btn btn-outline lift">Conhecer o livro</Link>
                <Link to="/loja" className="btn btn-outline lift">Ir para a loja</Link>
              </div>
            </div>
          </div>
          {otherBooks.length > 0 && (
            <div className="mt-16 border-t border-[var(--stroke)] pt-10">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="display text-2xl font-semibold">Mais para ler</h3>
                <Link to="/livros" className="section-link">Ver todos</Link>
              </div>
              <BooksCarousel books={otherBooks} />
            </div>
          )}
        </div>
      </section>

      {!!banners.data?.length && (
        <section className="band-sand py-12 sm:py-16">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
            <HeroBanner banners={banners.data} />
          </div>
        </section>
      )}

      {/* 5. Explore a plataforma */}
      <section className="band-olive py-16 sm:py-24">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <p className="kicker">Descubra</p>
          <h2 className="display rise mt-2 text-4xl font-semibold tracking-tight sm:text-6xl">Explore a plataforma</h2>
          <div className="mt-10 grid auto-rows-[minmax(150px,auto)] gap-4 sm:grid-cols-4">
            <Tile to="/biblia" icon={<BookMarked size={26} />} title="Bíblia online" text="Leia, pesquise e marque onde parou." className="sm:col-span-2 sm:row-span-2" big />
            <Tile to="/versiculo-do-dia" icon={<Sparkles size={22} />} title="Versículo do dia" text="Leitura rápida para começar o dia." className="sm:col-span-2" />
            <Tile to="/devocional-do-dia" icon={<BookOpen size={22} />} title="Devocionais" text="Estudo completo e quiz." />
            <Tile to="/sabedoria" icon={<Trophy size={22} />} title="Ranking Sabedoria" text="Ganhe pontos na Palavra." />
            <Tile to="/podcast" icon={<Mic size={22} />} title="Podcast" text="Ministrações para ouvir." />
            <Tile to="/blog" icon={<Newspaper size={22} />} title="Blog" text="Textos para meditar." />
            <Tile to="/playlists" icon={<ListMusic size={22} />} title="Playlists" text="Seleções para cada momento." />
            <Tile to="/criar" icon={<Clapperboard size={22} />} title="Criar vídeos" text="Faça vídeos com as músicas (Pro)." className="sm:col-span-2" />
          </div>
        </div>
      </section>
    </div>
  );
}

function Tile({ to, icon, title, text, className = "", big = false }: { to: "/biblia" | "/versiculo-do-dia" | "/devocional-do-dia" | "/sabedoria" | "/podcast" | "/blog" | "/playlists" | "/criar"; icon: ReactNode; title: string; text: string; className?: string; big?: boolean }) {
  return (
    <Link to={to} className={`lift rise group flex flex-col justify-between rounded-3xl border border-[var(--stroke)] bg-[var(--surface)] p-6 hover:bg-[var(--surface-2)] ${big ? "min-h-[260px] bg-[#f2ebdd] !text-[#2a2118] hover:!bg-[#fff8e8] sm:p-9" : ""} ${className}`}>
      <span className={big ? "text-[#667451]" : "text-[var(--brand)]"}>{icon}</span>
      <span>
        <span className={`display block font-semibold ${big ? "text-4xl" : "text-xl"}`}>{title}</span>
        <span className={`mt-1 flex items-center justify-between gap-3 text-sm ${big ? "text-[#5e5140]" : "text-[var(--text-muted)]"}`}>
          {text}
          <ArrowRight size={18} className="shrink-0 transition group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

function MiniLink({ to, icon, label }: { to: "/lancamentos" | "/playlists" | "/podcast"; icon: ReactNode; label: string }) {
  return (
    <Link to={to} className="lift flex min-h-[56px] items-center gap-3 rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] px-5 text-[15px] font-semibold hover:bg-[var(--surface-2)]">
      <span className="text-[var(--brand)]">{icon}</span>
      {label}
    </Link>
  );
}

/** Palavra do dia: ambiente areia, versículo em cartão de destaque. */
function WordOfToday() {
  const { data, isLoading } = useDailyVerse();
  const payload = useVerseShare(data);
  const bg = data ? fileUrl("covers", data.coverPath) : null;
  const intro = data ? data.message.split(/\n{2,}/)[0] ?? "" : "";
  return (
    <section className="band-sand py-16 sm:py-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 sm:grid-cols-[1fr_1.05fr] sm:gap-16 sm:px-8">
        <div className="rise">
          <p className="kicker">Palavra para hoje{data ? ` · ${dateLabel(data.dateKey)}` : ""}</p>
          {isLoading || !data ? (
            <div className="mt-4 h-52 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
          ) : (
            <>
              <h2 className="display mt-3 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">{data.title}</h2>
              <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-[var(--text-muted)]">{intro}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/devocional-do-dia" className="btn btn-primary lift">Devocional completo</Link>
                <Link to="/versiculo-do-dia" className="btn btn-outline lift">Reflexão rápida</Link>
                {payload && <ShareButton payload={payload} size={18} className="icon-btn" />}
              </div>
              <Link to="/devocional-do-dia" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-strong)]">
                <Trophy size={16} /> Responda o quiz de hoje e ganhe pontos <ArrowRight size={14} />
              </Link>
            </>
          )}
        </div>
        <div className="rise relative overflow-hidden rounded-[2rem] bg-[#171816] p-8 text-[#f2ebdd] shadow-[0_30px_60px_-30px_rgba(40,25,10,.7)] sm:p-12">
          {bg && <img src={bg} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
          <div className="absolute inset-0 bg-gradient-to-br from-[#2c2118]/80 to-[#171816]/95" />
          <div className="relative">
            <span className="display block text-7xl leading-none text-[#d9bd83]/70">“</span>
            {data ? (
              <>
                <p className="display -mt-4 text-2xl leading-relaxed sm:text-3xl">{verseText(data.verses)}</p>
                <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-[#d9bd83]">{data.verseRef}</p>
              </>
            ) : (
              <div className="h-32 animate-pulse rounded-xl bg-white/10" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
