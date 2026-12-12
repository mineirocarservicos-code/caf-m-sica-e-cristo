import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Headphones, Mic2 } from "lucide-react";
import { useEffect, useState } from "react";
import { artistOf, formatTime, getSongBySlug, listSongs, toTrack } from "@/lib/api";
import { usePlayer } from "@/components/player/PlayerProvider";
import { PlayCircle } from "@/components/site/MediaCard";
import { PageHeader } from "@/components/site/PageHeader";
import { SongList } from "@/components/site/SongList";
import { ErrorState, PageSkeleton } from "@/components/site/States";
import { pageMeta, safe } from "@/lib/ssr";
import { fileUrl } from "@/lib/db";
import { CafesCount, CommentsSection, SocialActions } from "@/components/site/Social";

// LINK PERMANENTE DA MÚSICA: /m/{slug}
// É este endereço que vai no QR Code do livro. Trocar o MP3, a capa ou o título
// não muda o slug; se o slug for alterado, o antigo redireciona para o novo.
export const Route = createFileRoute("/_site/m/$slug")({
  loader: async ({ params }) => ({ result: await safe(getSongBySlug(params.slug)) }),
  head: ({ loaderData, params }) => {
    const song = loaderData?.result?.song;
    if (!song) return { meta: pageMeta({ title: "Música", path: `/m/${params.slug}` }) };
    return {
      meta: pageMeta({
        title: song.title,
        description:
          song.description ??
          `Ouça "${song.title}"${song.artist ? ` com ${song.artist}` : ""}${song.chapter_number != null ? `, capítulo ${song.chapter_number} do livro Café, Música e Cristo` : ""}.`,
        image: fileUrl("covers", song.cover_path),
        path: `/m/${song.slug}`,
      }),
    };
  },
  component: SongPage,
});

function SongPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const initial = Route.useLoaderData();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["song", slug],
    queryFn: () => getSongBySlug(slug),
    initialData: initial.result ?? undefined,
  });
  const more = useQuery({ queryKey: ["songs"], queryFn: listSongs });
  const { current, isPlaying, playQueue, toggle, load } = usePlayer();

  const song = data?.song ?? null;
  const track = song ? toTrack(song) : null;
  const isCurrent = !!track && current?.id === track.id;

  // Link antigo → manda para o atual
  useEffect(() => {
    if (data?.redirectTo) {
      void navigate({ to: "/m/$slug", params: { slug: data.redirectTo }, replace: true });
    }
  }, [data?.redirectTo, navigate]);

  // Chegou pelo QR Code: deixa a música carregada no player, pronta para um toque
  useEffect(() => {
    if (track && !current) load(track);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id]);

  useEffect(() => {
    if (song) document.title = `${song.title} — Café, Música e Cristo`;
  }, [song]);

  if (isError && !data) {
    return (
      <div className="px-4 py-16 sm:px-8">
        <ErrorState title="Não foi possível abrir esta música" onRetry={() => void refetch()} />
      </div>
    );
  }
  if (isLoading || data?.redirectTo) return <PageSkeleton />;

  if (!song) {
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="text-3xl font-extrabold">Música não encontrada</h1>
        <p className="mt-2 text-[var(--text-muted)]">Ela pode ainda não ter sido publicada.</p>
        <Link
          to="/musicas"
          className="mt-6 inline-block rounded-full bg-[var(--text)] px-6 py-3 font-bold text-[var(--bg)]"
        >
          Ver todas as músicas
        </Link>
      </div>
    );
  }

  const others = (more.data ?? []).filter((s) => s.id !== song.id).slice(0, 5);

  return (
    <article>
      <PageHeader
        kind={song.chapter_number != null ? `Música · Capítulo ${song.chapter_number}` : "Música"}
        title={song.title}
        cover={track?.coverUrl ?? null}
        description={song.description}
        vinyl
        spinning={isCurrent && isPlaying}
        meta={
          <>
            {artistOf(song)}
            {song.duration_seconds ? ` · ${formatTime(song.duration_seconds)}` : ""}
            <span className="mx-1.5">·</span>
            <CafesCount songId={song.id} />
          </>
        }
      >
        <div className="flex items-center gap-5">
          <PlayCircle
            size="lg"
            playing={isCurrent && isPlaying}
            onClick={() => (isCurrent ? toggle() : track && playQueue([track], 0))}
            className={track ? "" : "pointer-events-none opacity-40"}
          />
          <SocialActions
            songId={song.id}
            title={song.title}
            slug={song.slug}
            media={{
              coverUrl: track?.coverUrl ?? null,
              audioUrl: track?.audioUrl,
              artist: artistOf(song),
              composer: song.composer ?? undefined,
              chapter: song.chapter_number,
              duration: song.duration_seconds,
            }}
            showDownload
            onComment={() =>
              document.getElementById("comentarios")?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            size={26}
            className="[&_button:not([aria-pressed=true])]:!text-[var(--text)]"
          />
          {!track && <span className="text-sm text-[var(--text-muted)]">Áudio em breve</span>}
        </div>
      </PageHeader>

      {(song.artist || song.composer) && (
        <div className="flex flex-wrap gap-x-8 gap-y-2 px-4 pb-6 text-sm sm:px-8">
          {song.artist && (
            <p>
              <span className="text-[var(--text-muted)]">Cantor(a): </span>
              <span className="font-semibold">{song.artist}</span>
            </p>
          )}
          {song.composer && (
            <p>
              <span className="text-[var(--text-muted)]">Composição: </span>
              <span className="font-semibold">{song.composer}</span>
            </p>
          )}
        </div>
      )}
      <div className="grid gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
        {song.lyrics && <Lyrics text={song.lyrics} />}
          <CommentsSection songId={song.id} />
        </div>

        {others.length > 0 && (
          <aside>
            <h2 className="mb-2 flex items-center gap-2 px-2 text-lg font-bold">
              <Headphones size={20} className="text-[var(--brand)]" /> Ouça também
            </h2>
            <SongList songs={others} showHeader={false} />
          </aside>
        )}
      </div>
    </article>
  );
}

/** Letra: mostra o começo e abre inteira com um toque (a página não fica enorme). */
function Lyrics({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const lines = text.trim().split("\n");
  const long = lines.length > 14;
  const shown = open || !long ? text.trim() : lines.slice(0, 12).join("\n");
  return (
    <section className="theme-dark rounded-2xl text-[var(--text)] bg-[linear-gradient(160deg,oklch(0.42_0.07_55),oklch(0.28_0.04_50))] p-6 sm:p-10">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
        <Mic2 size={20} /> Letra
      </h2>
      <div className="relative">
        <div className="whitespace-pre-line text-lg font-semibold leading-relaxed text-[var(--text)]/95 sm:text-2xl sm:font-bold">
          {shown}
        </div>
        {long && !open && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[oklch(0.3_0.045_50)] to-transparent" />
        )}
      </div>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-4 py-2 text-sm font-semibold"
        >
          {open ? "Mostrar menos" : "Ver letra completa"}
          <ChevronDown size={16} className={open ? "rotate-180 transition" : "transition"} />
        </button>
      )}
    </section>
  );
}
