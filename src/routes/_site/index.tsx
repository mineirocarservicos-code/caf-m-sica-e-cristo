import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Disc3, Flame, Headphones, ListMusic, Tags } from "lucide-react";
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
import { DEFAULT_TINT, useDominantColor } from "@/lib/color";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "@/components/site/Cover";
import { HeroBanner } from "@/components/site/HeroBanner";
import { MediaCard, PlayCircle, Shelf } from "@/components/site/MediaCard";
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
  const [hoverTint, setHoverTint] = useState<string | null>(null);
  const tint = useDominantColor(hoverTint);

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

  // Atalhos rápidos (como o "Bom dia" do Spotify): destaques + playlists
  const quick: ({ kind: "song"; item: Song } | { kind: "playlist"; item: Playlist })[] = [
    ...(featured.data ?? []).slice(0, 4).map((item) => ({ kind: "song" as const, item })),
    ...(playlists.data ?? []).slice(0, 4).map((item) => ({ kind: "playlist" as const, item })),
  ].slice(0, 8);

  return (
    <div className="relative">
      {/* Degradê do topo, muda de cor ao passar o mouse nos atalhos */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] transition-colors duration-700"
        style={{
          background: `linear-gradient(180deg, ${hoverTint ? tint : DEFAULT_TINT} 0%, transparent 100%)`,
          opacity: 0.55,
        }}
      />
      <div className="relative px-4 pb-4 pt-4 sm:px-8 sm:pt-6">
        <h1 className="mb-5 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
          <Headphones size={26} className="text-[var(--brand)]" /> {hello}!
        </h1>

        <HeroBanner banners={banners.data ?? []} onListen={listenNow} />

        <section className="mt-6">
          <DailyVerseCard />
        </section>

        {quick.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {quick.map((q) => {
              const cover = fileUrl("covers", q.item.cover_path);
              const isSong = q.kind === "song";
              const playing = isSong && current?.id === q.item.id && isPlaying;
              const title = q.item.title;
              const onPlay = () =>
                isSong
                  ? playSongFrom(featured.data ?? [], q.item as Song)
                  : void playPlaylist(q.item as Playlist);
              const inner = (
                <>
                  <Cover src={cover} alt="" className="h-14 w-14 rounded-l-md sm:h-16 sm:w-16" />
                  <span className="flex-1 py-2 pr-2 leading-snug break-words [overflow-wrap:anywhere]">
                    <span className="block text-sm font-bold text-[var(--text)]">{title}</span>
                    <span className="block text-xs text-[var(--text-muted)]">
                      {isSong ? artistOf(q.item as Song) : "Playlist"}
                    </span>
                  </span>
                  <PlayCircle
                    size="sm"
                    playing={playing}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onPlay();
                    }}
                    className={`mr-3 hidden sm:flex ${playing ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                  />
                </>
              );
              const cls =
                "group flex items-center gap-3 overflow-hidden rounded-md bg-white/[0.07] transition hover:bg-white/[0.16]";
              const hover = {
                onMouseEnter: () => setHoverTint(cover),
              };
              return isSong ? (
                <Link key={q.item.id} to="/m/$slug" params={{ slug: q.item.slug }} className={cls} {...hover}>
                  {inner}
                </Link>
              ) : (
                <Link key={q.item.id} to="/p/$slug" params={{ slug: q.item.slug }} className={cls} {...hover}>
                  {inner}
                </Link>
              );
            })}
          </div>
        )}

        {(featured.data?.length ?? 0) > 0 && (
          <Shelf title="Em destaque" icon={Flame}>
            {(featured.data ?? []).map((song) => (
              <MediaCard
                key={song.id}
                title={song.title}
                subtitle={artistOf(song)}
                cover={fileUrl("covers", song.cover_path)}
                target={{ kind: "song", slug: song.slug }}
                playing={current?.id === song.id && isPlaying}
                {...(toTrack(song) ? { onPlay: () => playSongFrom(featured.data ?? [], song) } : {})}
              />
            ))}
          </Shelf>
        )}

        {(playlists.data?.length ?? 0) > 0 && (
          <Shelf
            title="Playlists"
            icon={ListMusic}
            action={
              <Link to="/playlists" className="text-sm font-bold text-[var(--text-muted)] hover:underline">
                Mostrar tudo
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

        <section className="mt-10">
          <div className="mb-3 flex items-end justify-between px-1">
            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
              <Disc3 size={22} className="text-[var(--brand)]" /> Lançamentos
            </h2>
            <Link to="/musicas" className="text-sm font-bold text-[var(--text-muted)] hover:underline">
              Todas as músicas
            </Link>
          </div>
          {recent.isLoading ? (
            <p className="py-6 text-[var(--text-muted)]">Carregando…</p>
          ) : (
            <SongList songs={recent.data ?? []} showHeader={false} />
          )}
        </section>

        {(categories.data?.length ?? 0) > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 flex items-center gap-2 px-1 text-xl font-bold tracking-tight sm:text-2xl">
              <Tags size={22} className="text-[var(--brand)]" /> Navegar por categoria
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {categories.data!.map((c) => (
                <Link
                  key={c.id}
                  to="/c/$slug"
                  params={{ slug: c.slug }}
                  className="group relative aspect-[16/9] overflow-hidden rounded-xl p-4 transition hover:brightness-110"
                  style={{ backgroundColor: c.color || "#8A5A2B" }}
                >
                  <span className="relative z-10 text-lg font-extrabold leading-tight text-white sm:text-xl">
                    {c.name}
                  </span>
                  {c.cover_path ? (
                    <img
                      src={fileUrl("covers", c.cover_path) ?? ""}
                      alt=""
                      className="absolute -bottom-2 -right-4 h-[70%] rotate-[25deg] rounded shadow-xl transition group-hover:rotate-[20deg]"
                    />
                  ) : (
                    <Disc3
                      className="absolute -bottom-4 -right-4 h-[75%] w-auto rotate-[25deg] text-black/25 transition group-hover:rotate-[40deg]"
                      strokeWidth={1.5}
                    />
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Sobre o projeto */}
        <section className="mt-14">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--surface-2)] to-[var(--surface)] p-6 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
              Sobre o projeto
            </p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Um livro para ler, ouvir e se apaixonar por Jesus
            </h2>
            <p className="mt-4 max-w-2xl text-[var(--text-muted)] sm:text-lg">
              {settings.about_short}
            </p>
            <div className="mt-8">
              <PillarGrid />
            </div>
            <Link
              to="/sobre"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-6 py-3 font-bold text-[var(--bg)] transition hover:scale-[1.03]"
            >
              Conheça a história <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
