import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Play } from "lucide-react";
import { listFeatured, listPlaylists, listRecent, listSongs, toTracks } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "@/components/site/Cover";
import { BrushCross, CoffeeCup, MusicNote } from "@/components/site/Decor";
import { SongList } from "@/components/site/SongList";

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

function Home() {
  const { playQueue } = usePlayer();
  const featured = useQuery({ queryKey: ["featured"], queryFn: listFeatured });
  const recent = useQuery({ queryKey: ["recent"], queryFn: () => listRecent(8) });
  const playlists = useQuery({ queryKey: ["playlists"], queryFn: listPlaylists });
  const all = useQuery({ queryKey: ["songs"], queryFn: listSongs });

  const listenNow = () => {
    const source = featured.data?.length ? featured.data : all.data ?? [];
    playQueue(toTracks(source), 0);
  };

  return (
    <div>
      {/* Topo */}
      <section className="relative overflow-hidden py-14 text-center sm:py-20">
        <BrushCross className="pointer-events-none absolute left-1/2 top-2 h-[110%] -translate-x-1/2 text-[var(--sand)]" />
        <MusicNote className="pointer-events-none absolute left-[8%] top-[60%] h-14 text-[var(--muted-ink)] opacity-40" />
        <MusicNote className="pointer-events-none absolute right-[10%] top-[25%] h-12 text-[var(--muted-ink)] opacity-40" />
        <div className="relative">
          <CoffeeCup className="mx-auto h-20 w-20 text-[var(--coffee)]" />
          <h1 className="mt-4 font-hand text-5xl leading-tight text-[var(--coffee)] sm:text-6xl">
            Café, Música e Cristo
          </h1>
          <p className="mx-auto mt-3 max-w-md text-lg text-[var(--ink)]">
            Para ler, ouvir e se apaixonar... por Jesus.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-ink)]">
            Pegue seu café, faça uma pausa e tenha um momento a sós com Deus.
          </p>
          <button
            type="button"
            onClick={listenNow}
            disabled={!all.data?.length}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-7 py-3 font-semibold text-[var(--cream)] shadow-lg transition hover:scale-[1.03] active:scale-95 disabled:opacity-50"
          >
            <Play size={18} fill="currentColor" /> Ouvir agora
          </button>
        </div>
      </section>

      {/* Destaques */}
      {(featured.data?.length ?? 0) > 0 && (
        <Section title="Destaques">
          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
            {featured.data!.map((song, i) => (
              <button
                key={song.id}
                type="button"
                onClick={() => playQueue(toTracks(featured.data!), i)}
                className="group w-40 shrink-0 snap-start text-left sm:w-48"
              >
                <div className="relative">
                  <Cover
                    src={fileUrl("covers", song.cover_path)}
                    alt={song.title}
                    className="aspect-square w-full rounded-xl shadow-md"
                  />
                  <span className="absolute bottom-2 right-2 flex h-11 w-11 translate-y-1 items-center justify-center rounded-full bg-[var(--coffee)] text-[var(--cream)] opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100">
                    <Play size={18} fill="currentColor" />
                  </span>
                </div>
                <p className="mt-2 truncate font-semibold">{song.title}</p>
                <p className="truncate text-sm text-[var(--muted-ink)]">
                  {song.chapter_number != null ? `Capítulo ${song.chapter_number}` : "Música"}
                </p>
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* Playlists */}
      {(playlists.data?.length ?? 0) > 0 && (
        <Section title="Playlists" link={{ to: "/playlists", label: "Ver todas" }}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {playlists.data!.slice(0, 10).map((p) => (
              <Link key={p.id} to="/p/$slug" params={{ slug: p.slug }} className="group">
                <Cover
                  src={fileUrl("covers", p.cover_path)}
                  alt={p.title}
                  className="aspect-square w-full rounded-xl shadow-md transition group-hover:shadow-xl"
                />
                <p className="mt-2 truncate font-semibold">{p.title}</p>
                {p.description && (
                  <p className="line-clamp-2 text-sm text-[var(--muted-ink)]">{p.description}</p>
                )}
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* Lançamentos */}
      <Section title="Lançamentos recentes" link={{ to: "/musicas", label: "Todas as músicas" }}>
        {recent.isLoading ? (
          <p className="py-6 text-[var(--muted-ink)]">Carregando…</p>
        ) : (
          <SongList songs={recent.data ?? []} numbered={false} />
        )}
      </Section>
    </div>
  );
}

function Section({
  title,
  link,
  children,
}: {
  title: string;
  link?: { to: "/playlists" | "/musicas"; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-hand text-3xl text-[var(--coffee)]">{title}</h2>
        {link && (
          <Link to={link.to} className="text-sm font-semibold text-[var(--accent-brown)] hover:underline">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
