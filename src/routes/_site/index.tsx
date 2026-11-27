import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Mic,
  Newspaper,
  Share2,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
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
import { useSiteSettings } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { DEFAULT_TINT } from "@/lib/color";
import { pageMeta, safe } from "@/lib/ssr";
import { usePlayer } from "@/components/player/PlayerProvider";
import { HeroBanner } from "@/components/site/HeroBanner";
import { MediaCard, Shelf } from "@/components/site/MediaCard";
import { SongList } from "@/components/site/SongList";
import { TriadGrid } from "@/components/site/AboutBlocks";
import { DailyVerseCard } from "@/components/site/DailyVerseCard";
import { CardRowSkeleton, ErrorState, SongListSkeleton } from "@/components/site/States";

export const Route = createFileRoute("/_site/")({
  // dados já vêm prontos do servidor (primeira tela rápida e boa para o Google)
  loader: async () => {
    const [banners, featured, recent, songs] = await Promise.all([
      safe(listBanners()),
      safe(listFeatured()),
      safe(listRecent(6)),
      safe(listSongs()),
    ]);
    return { banners, featured, recent, songs };
  },
  head: () => ({ meta: pageMeta({ path: "/" }) }),
  component: Home,
});

function greeting(hour: number) {
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

function Home() {
  const initial = Route.useLoaderData();
  const { playQueue, current, isPlaying, toggle } = usePlayer();
  const banners = useQuery({ queryKey: ["banners"], queryFn: listBanners, initialData: initial.banners ?? undefined });
  const featured = useQuery({ queryKey: ["featured"], queryFn: listFeatured, initialData: initial.featured ?? undefined });
  const recent = useQuery({ queryKey: ["recent"], queryFn: () => listRecent(6), initialData: initial.recent ?? undefined });
  const all = useQuery({ queryKey: ["songs"], queryFn: listSongs, initialData: initial.songs ?? undefined });
  const settings = useSiteSettings();
  const [hello, setHello] = useState<string | null>(null);

  useEffect(() => setHello(greeting(new Date().getHours())), []);

  // "Comece a ouvir": destaques do painel ou, se não houver, todas as músicas
  const highlight: Song[] = (featured.data?.length ? featured.data : all.data) ?? [];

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
        <p className="mb-4 text-sm text-[var(--text-muted)]">
          {hello ? <span className="font-semibold text-[var(--text)]">{hello}! </span> : null}
          Pegue seu café e fique um pouco com Deus.
        </p>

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

        {/* 5. O livro */}
        <section className="mt-12 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#3a2414,#1a110b)] p-6 ring-1 ring-white/5 sm:p-8">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="kicker">O livro</p>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                Um livro para ler e também ouvir
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--text-muted)] sm:text-base">
                Cada capítulo nasce de uma música autoral: a letra, a mensagem e a história por trás da canção. Aponte
                a câmera para o QR Code do capítulo e a música toca na hora.
              </p>
              <Link to="/livro" className="btn btn-primary mt-6">
                Conhecer o livro <ArrowRight size={16} />
              </Link>
            </div>
            <ol className="grid gap-2 text-sm md:w-64">
              {["Leia o capítulo", "Aponte a câmera para o QR Code", "Ouça a música e adore"].map((t, i) => (
                <li key={t} className="flex items-center gap-3 rounded-xl bg-black/20 px-4 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-extrabold text-[var(--brand-ink)]">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6. O projeto */}
        <Section title="Por que Café, Música e Cristo?">
          <p className="mb-5 max-w-2xl text-[15px] leading-relaxed text-[var(--text-muted)] sm:text-base">
            {settings.about_short}
          </p>
          <TriadGrid />
          <Link to="/sobre" className="btn btn-outline btn-sm mt-5">
            Sobre o projeto <ArrowRight size={15} />
          </Link>
        </Section>

        {/* 7. Conteúdos */}
        <Section title="Para continuar com Deus">
          <div className="grid gap-3 sm:grid-cols-3">
            <ContentTile to="/devocional" icon={BookOpen} title="Devocional" text="Uma palavra e uma oração para o seu dia." />
            <ContentTile to="/podcast" icon={Mic} title="Podcast" text="As histórias por trás de cada canção." />
            <ContentTile to="/blog" icon={Newspaper} title="Blog" text="Fé, família e o amor de Jesus no dia a dia." />
          </div>
        </Section>

        {/* 8. Loja */}
        <section className="mt-12 flex flex-col items-start gap-4 rounded-2xl border border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
              <ShoppingBag size={20} />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">Leve a mensagem com você</h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">O livro e os produtos do Café, Música e Cristo.</p>
            </div>
          </div>
          <Link to="/loja" className="btn btn-outline btn-sm">
            Ver a loja <ArrowRight size={15} />
          </Link>
        </section>

        <p className="mt-10 flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Share2 size={14} /> Se uma música ou um versículo tocar o seu coração, compartilhe com alguém.
        </p>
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
  text,
}: {
  to: "/devocional" | "/podcast" | "/blog";
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-xl bg-[var(--surface-2)] p-4 transition hover:bg-[var(--surface-3)]"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
        <Icon size={20} />
      </span>
      <span className="min-w-0">
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-[var(--text-muted)]">{text}</span>
      </span>
      <ArrowRight size={16} className="ml-auto shrink-0 text-[var(--text-muted)] transition group-hover:translate-x-0.5" />
    </Link>
  );
}
