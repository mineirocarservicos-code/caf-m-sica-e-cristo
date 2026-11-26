import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Headphones, Mic2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatTime, getSongBySlug, listSongs, toTrack } from "@/lib/api";
import { songLink } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { PlayCircle } from "@/components/site/MediaCard";
import { PageHeader } from "@/components/site/PageHeader";
import { SongList } from "@/components/site/SongList";

// LINK PERMANENTE DA MÚSICA: /m/{slug}
// É este endereço que vai no QR Code do livro. Trocar o MP3, a capa ou o título
// não muda o slug; se o slug for alterado, o antigo redireciona para o novo.
export const Route = createFileRoute("/_site/m/$slug")({
  head: () => ({
    meta: [{ title: "Café, Música e Cristo" }],
  }),
  component: SongPage,
});

function SongPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["song", slug],
    queryFn: () => getSongBySlug(slug),
  });
  const more = useQuery({ queryKey: ["songs"], queryFn: listSongs });
  const { current, isPlaying, playQueue, toggle, load } = usePlayer();
  const [copied, setCopied] = useState(false);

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

  if (isLoading || data?.redirectTo) {
    return <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>;
  }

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

  const share = async () => {
    const url = songLink(song.slug);
    try {
      if (navigator.share) {
        await navigator.share({ title: song.title, text: `Ouça "${song.title}"`, url });
        return;
      }
    } catch {
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
            Café, Música e Cristo
            {song.duration_seconds ? ` · ${formatTime(song.duration_seconds)}` : ""}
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
          <button
            type="button"
            onClick={share}
            aria-label="Compartilhar"
            className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-bold text-[var(--text)] transition hover:border-white"
          >
            {copied ? <Check size={16} /> : <Share2 size={16} />}
            {copied ? "Link copiado" : "Compartilhar"}
          </button>
          {!track && <span className="text-sm text-[var(--text-muted)]">Áudio em breve</span>}
        </div>
      </PageHeader>

      <div className="grid gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_340px]">
        {song.lyrics ? (
          <section className="rounded-xl bg-[linear-gradient(160deg,oklch(0.42_0.07_55),oklch(0.28_0.04_50))] p-6 sm:p-10">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
              <Mic2 size={22} /> Letra
            </h2>
            <div className="whitespace-pre-line text-xl font-bold leading-relaxed text-[var(--text)]/95 sm:text-2xl">
              {song.lyrics}
            </div>
          </section>
        ) : (
          <div />
        )}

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
