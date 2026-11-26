import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Pause, Play, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatTime, getSongBySlug, toTrack } from "@/lib/api";
import { songLink } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "@/components/site/Cover";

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

  // Chegou pelo QR Code: deixa a música carregada na barra, pronta para um toque
  useEffect(() => {
    if (track && !current) load(track);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id]);

  useEffect(() => {
    if (song) document.title = `${song.title} — Café, Música e Cristo`;
  }, [song]);

  if (isLoading || data?.redirectTo) {
    return <p className="py-16 text-center text-[var(--muted-ink)]">Carregando…</p>;
  }

  if (!song) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">Música não encontrada</h1>
        <p className="mt-2 text-[var(--muted-ink)]">Ela pode ainda não ter sido publicada.</p>
        <Link
          to="/musicas"
          className="mt-6 inline-block rounded-full bg-[var(--coffee)] px-6 py-2.5 font-semibold text-[var(--cream)]"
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

  return (
    <article className="py-8">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
        <Cover
          src={track?.coverUrl}
          alt={song.title}
          className="aspect-square w-64 rounded-2xl shadow-xl sm:w-60"
        />
        <div className="w-full text-center sm:text-left">
          {song.chapter_number != null && (
            <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent-brown)]">
              Capítulo {song.chapter_number}
            </p>
          )}
          <h1 className="mt-1 font-hand text-4xl leading-tight text-[var(--coffee)] sm:text-5xl">
            {song.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-ink)]">
            Café, Música e Cristo · {formatTime(song.duration_seconds)}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3 sm:justify-start">
            <button
              type="button"
              disabled={!track}
              onClick={() => (isCurrent ? toggle() : track && playQueue([track], 0))}
              aria-label={isCurrent && isPlaying ? "Pausar" : "Tocar"}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--coffee)] text-[var(--cream)] shadow-lg transition hover:scale-105 active:scale-95 disabled:opacity-40"
            >
              {isCurrent && isPlaying ? (
                <Pause size={28} fill="currentColor" />
              ) : (
                <Play size={28} fill="currentColor" className="translate-x-[2px]" />
              )}
            </button>
            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--coffee)]"
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              {copied ? "Link copiado" : "Compartilhar"}
            </button>
          </div>
          {!track && (
            <p className="mt-3 text-sm text-[var(--muted-ink)]">Áudio em breve.</p>
          )}
        </div>
      </div>

      {song.description && (
        <p className="mx-auto mt-10 max-w-2xl text-center text-lg italic text-[var(--ink)]">
          {song.description}
        </p>
      )}

      {song.lyrics && (
        <section className="mx-auto mt-10 max-w-2xl rounded-2xl bg-white/60 p-6 shadow-sm sm:p-10">
          <h2 className="mb-4 font-hand text-2xl text-[var(--coffee)]">Letra</h2>
          <div className="whitespace-pre-line text-lg leading-relaxed text-[var(--ink)]">
            {song.lyrics}
          </div>
        </section>
      )}
    </article>
  );
}
