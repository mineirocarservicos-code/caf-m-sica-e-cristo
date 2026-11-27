import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Disc3, Flame, ListMusic, Tags, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getPlaylistSongs,
  listBanners,
  listFeatured,
  listPlaylists,
  listRecent,
  listSongs,
  artistOf,
  toTrack,
  toTracks,
  type Playlist,
  type Song,
} from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { DEFAULT_TINT } from "@/lib/color";
import { usePlayer } from "@/components/player/PlayerProvider";
import { HeroBanner } from "@/components/site/HeroBanner";
import { MediaCard, Shelf } from "@/components/site/MediaCard";
import { SongList } from "@/components/site/SongList";
import { PillarGrid } from "@/components/site/AboutBlocks";
import { DailyVerseCard } from "@/components/site/DailyVerseCard";
import { listCategories, useSiteSettings } from "@/lib/content";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Café, Música e Cristo — Para ler, ouvir e se apaixonar por Jesus" },
      {
        name: "description",
        content:
          "Músicas autorais que falam do amor de Jesus. Um convite para uma pausa, um café a sós com Deus.",
      },
    ],
  }),
  component: Home,
});

function greeting(hour: number) {
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

function Home() {
  const { playQueue, current, isPlaying, toggle } = usePlayer();
  const banners = useQuery({ queryKey: ["banners"], queryFn: listBanners });
  const featured = useQuery({ queryKey: ["featured"], queryFn: listFeatured });
  const recent = useQuery({ queryKey: ["recent"], queryFn: () => listRecent(6) });
  const playlists = useQuery({ queryKey: ["playlists"], queryFn: listPlaylists });
  const all = useQuery({ queryKey: ["songs"], queryFn: listSongs });
  const categories = useQuery({ queryKey: ["categories", "music"], queryFn: () => listCategories("music") });
  const settings = useSiteSettings();
  const [hello, setHello] = useState("Olá");

  useEffect(() => setHello(greeting(new Date().getHours())), []);

  const listenNow = () => {
    const source = featured.data?.length ? featured.data : (all.data ?? []);
    playQueue(toTracks(source), 0);
  };

  const playSongFrom = (list: Song[], song: Song) => {
    if (current?.id === song.id) return toggle();
    const tracks = toTracks(list);
    playQueue(tracks, Math.max(0, tracks.findIndex((t) => t.id === song.id)));
  };

  const playPlaylist = async (p: Playlist) => {
    const songs = await getPlaylistSongs(p.id);
    playQueue(toTracks(songs), 0);
  };

  // Destaques: se nenhuma música foi marcada, mostra as mais recentes
  const highlight = (featured.data?.length ? featured.data : all.data) ?? [];

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{ background: `linear-gradient(180deg, ${DEFAULT_TINT} 0%, transparent 100%)`, opacity: 0.45 }}
      />
      <div className="relative px-4 pb-6 pt-5 sm:px-8 sm:pt-8">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{hello}!</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Pegue seu café e fique um pouco com Deus.</p>

        <div className="mt-5">
          <HeroBanner banners={banners.data ?? []} onListen={listenNow} />
        </div>

        <Section title="Versículo do dia" icon={BookOpen}>
          <DailyVerseCard />
        </Section>

        {highlight.length > 0 && (
          <Shelf title="Em destaque" icon={Flame}>
            {highlight.map((song) => (
              <MediaCard
                key={song.id}
                title={song.title}
                subtitle={artistOf(song)}
                cover={fileUrl("covers", song.cover_path)}
                target={{ kind: "song", slug: song.slug }}
                playing={current?.id === song.id && isPlaying}
                onPlay={toTrack(song) ? () => playSongFrom(highlight, song) : undefined}
              />
            ))}
          </Shelf>
        )}

        {(playlists.data?.length ?? 0) > 0 && (
          <Shelf
            title="Playlists"
            icon={ListMusic}
            action={
              <Link to="/playlists" className="section-link">
                Ver tudo
              </Link>
            }
          >
            {playlists.data!.map((p) => (
              <MediaCard
                key={p.id}
                title={p.title}
                subtitle={p.description ?? "Playlist"}
                cover={fileUrl("covers", p.cover_path)}
                target={{ kind: "playlist", slug: p.slug }}
                onPlay={() => void playPlaylist(p)}
              />
            ))}
          </Shelf>
        )}

        <Section
          title="Lançamentos"
          icon={Disc3}
          action={
            <Link to="/musicas" className="section-link">
              Ver tudo
            </Link>
          }
        >
          {recent.isLoading ? (
            <p className="py-6 text-sm text-[var(--text-muted)]">Carregando…</p>
          ) : (
            <div className="-mx-2">
              <SongList songs={recent.data ?? []} showHeader={false} />
            </div>
          )}
        </Section>

        {(categories.data?.length ?? 0) > 0 && (
          <Section title="Navegar por categoria" icon={Tags}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {categories.data!.map((c) => (
                <Link
                  key={c.id}
                  to="/c/$slug"
                  params={{ slug: c.slug }}
                  className="group relative h-24 overflow-hidden rounded-xl p-3.5 transition hover:brightness-110 sm:h-28"
                  style={{ backgroundColor: c.color || "#8A5A2B" }}
                >
                  <span className="relative z-10 block max-w-[75%] text-base font-extrabold leading-tight text-white">
                    {c.name}
                  </span>
                  {c.cover_path ? (
                    <img
                      src={fileUrl("covers", c.cover_path) ?? ""}
                      alt=""
                      className="absolute -bottom-2 -right-3 h-16 w-16 rotate-[25deg] rounded object-cover shadow-xl"
                    />
                  ) : (
                    <Disc3
                      className="absolute -bottom-3 -right-3 h-16 w-16 rotate-[25deg] text-black/25 transition group-hover:rotate-[45deg]"
                      strokeWidth={1.5}
                    />
                  )}
                </Link>
              ))}
            </div>
          </Section>
        )}

        {/* Sobre o projeto */}
        <section className="mt-12 rounded-2xl bg-[var(--surface-2)] p-5 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand)]">Sobre o projeto</p>
          <h2 className="mt-2 text-xl font-extrabold leading-snug tracking-tight sm:text-3xl">
            Um livro para ler, ouvir e se apaixonar por Jesus
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--text-muted)] sm:text-base">
            {settings.about_short}
          </p>
          <div className="mt-6">
            <PillarGrid />
          </div>
          <Link to="/sobre" className="btn btn-outline mt-6">
            Conheça a história <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  action,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="section-title">
          {Icon && <Icon size={20} className="text-[var(--brand)]" />}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
