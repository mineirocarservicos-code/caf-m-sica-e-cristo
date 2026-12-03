import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, BookOpenText, Headphones, Mic, Newspaper, ShoppingBag, type LucideIcon } from "lucide-react";
import {
  artistOf,
  listBanners,
  listFeatured,
  listRecent,
  listSongs,
  toTrack,
  toTracks,
  type Song,
} from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { listLatestBooks } from "@/lib/books";
import { BooksCarousel } from "@/components/site/BooksCarousel";
import { DEFAULT_TINT } from "@/lib/color";
import { pageMeta, safe } from "@/lib/ssr";
import { usePlayer } from "@/components/player/PlayerProvider";
import { HeroBanner } from "@/components/site/HeroBanner";
import { MediaCard, Shelf } from "@/components/site/MediaCard";
import { SongList } from "@/components/site/SongList";
import { DailyVerseCard } from "@/components/site/DailyVerseCard";
import { CardRowSkeleton, ErrorState, SongListSkeleton } from "@/components/site/States";

export const Route = createFileRoute("/_site/")({
  // dados já vêm prontos do servidor (primeira tela rápida e boa para o Google)
  loader: async () => {
    const [banners, featured, recent, songs, books] = await Promise.all([
      safe(listBanners()),
      safe(listFeatured()),
      safe(listRecent(6)),
      safe(listSongs()),
      safe(listLatestBooks(10)),
    ]);
    return { banners, featured, recent, songs, books };
  },
  head: () => ({ meta: pageMeta({ path: "/" }) }),
  component: Home,
});

function Home() {
  const initial = Route.useLoaderData();
  const { playQueue, current, isPlaying, toggle } = usePlayer();
  const banners = useQuery({ queryKey: ["banners"], queryFn: listBanners, initialData: initial.banners ?? undefined });
  const featured = useQuery({ queryKey: ["featured"], queryFn: listFeatured, initialData: initial.featured ?? undefined });
  const recent = useQuery({ queryKey: ["recent"], queryFn: () => listRecent(6), initialData: initial.recent ?? undefined });
  const books = useQuery({
    queryKey: ["latest-books"],
    queryFn: () => listLatestBooks(10),
    initialData: initial.books ?? undefined,
  });
  const all = useQuery({ queryKey: ["songs"], queryFn: listSongs, initialData: initial.songs ?? undefined });
  // "Comece a ouvir": destaques do painel ou, se não houver, todas as músicas
  const highlight: Song[] = (featured.data?.length ? featured.data : all.data) ?? [];
  // lançamentos só quando trazem algo além do que já está em "Comece a ouvir"
  const showRecent = !!recent.data?.some((s) => !highlight.some((h) => h.id === s.id));

  const listenNow = () => playQueue(toTracks(highlight), 0);
  const playFrom = (list: Song[], song: Song) => {
    if (current?.id === song.id) return toggle();
    const tracks = toTracks(list);
    playQueue(tracks, Math.max(0, tracks.findIndex((t) => t.id === song.id)));
  };

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72"
        style={{ background: `linear-gradient(180deg, ${DEFAULT_TINT} 0%, transparent 100%)`, opacity: 0.35 }}
      />
      <div className="relative px-4 pb-6 pt-4 sm:px-8 sm:pt-8">
        {/* 1. Marca e mensagem principal */}
        <HeroBanner banners={banners.data ?? []} onListen={listenNow} />

        {/* 2. Comece a ouvir */}
        {all.isError && featured.isError ? (
          <section className="mt-10">
            <ErrorState
              title="Não foi possível carregar as músicas"
              onRetry={() => {
                void all.refetch();
                void featured.refetch();
              }}
            />
          </section>
        ) : !all.data && !featured.data ? (
          <section className="mt-10">
            <CardRowSkeleton />
          </section>
        ) : highlight.length > 0 ? (
          <Shelf title="Comece a ouvir" icon={Headphones}>
            {highlight.map((song) => (
              <MediaCard
                key={song.id}
                title={song.title}
                subtitle={artistOf(song)}
                cover={fileUrl("covers", song.cover_path)}
                target={{ kind: "song", slug: song.slug }}
                playing={current?.id === song.id && isPlaying}
                onPlay={toTrack(song) ? () => playFrom(highlight, song) : undefined}
              />
            ))}
          </Shelf>
        ) : null}

        {/* 3. Versículo do dia */}
        <Section title="Palavra de hoje">
          <DailyVerseCard />
        </Section>

        {/* 4. Lançamentos */}
        {showRecent && (
        <Section
          title="Lançamentos"
          action={
            <Link to="/lancamentos" className="section-link">
              Ver todos
            </Link>
          }
        >
          {recent.isError ? (
            <ErrorState onRetry={() => void recent.refetch()} />
          ) : !recent.data ? (
            <SongListSkeleton rows={4} />
          ) : (
            <div className="-mx-2">
              <SongList songs={recent.data.slice(0, 5)} showHeader={false} />
            </div>
          )}
        </Section>
        )}

        {/* 4b. Livros (carrossel que corre sozinho) */}
        {!!books.data?.length && (
          <Section
            title="Livros"
            action={
              <Link to="/livros" className="section-link">
                Ver todos
              </Link>
            }
          >
            <BooksCarousel books={books.data} />
          </Section>
        )}

        {/* 5. O livro */}
        <section className="mt-12 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#3a2414,#1a110b)] p-6 ring-1 ring-white/5 sm:p-8">
          <p className="kicker">O livro</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            Para ler e também ouvir
          </h2>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[var(--text-muted)]">
            Cada capítulo nasce de uma música autoral.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/livros" className="btn btn-primary">
              <BookOpenText size={17} /> Folhear o livro
            </Link>
            <Link to="/livro" className="btn btn-outline">
              Conhecer
            </Link>
          </div>
        </section>

        {/* 7. Conteúdos */}
        <Section title="Para continuar com Deus">
          <div className="grid grid-cols-3 gap-3">
            <ContentTile to="/devocional" icon={BookOpen} title="Devocional" />
            <ContentTile to="/podcast" icon={Mic} title="Podcast" />
            <ContentTile to="/blog" icon={Newspaper} title="Blog" />
          </div>
        </Section>

        {/* 8. Loja */}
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

function ContentTile({
  to,
  icon: Icon,
  title,
}: {
  to: "/devocional" | "/podcast" | "/blog";
  icon: LucideIcon;
  title: string;
}) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-2 py-5 text-center transition hover:bg-[var(--surface-3)]"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
        <Icon size={20} />
      </span>
      <span className="text-sm font-bold">{title}</span>
    </Link>
  );
}
