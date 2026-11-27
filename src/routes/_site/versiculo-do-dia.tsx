import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Copy, Check, Headphones } from "lucide-react";
import { useState } from "react";
import { adminGetSong, toTrack } from "@/lib/api";
import { BIBLE_CREDIT, loadBooks, parseReference } from "@/lib/bible";
import { verseText } from "@/lib/dailyVerse";
import { usePlayer } from "@/components/player/PlayerProvider";
import { DailyVerseCard, VerseImageActions, dateLabel, useDailyVerse } from "@/components/site/DailyVerseCard";
import { PlayCircle } from "@/components/site/MediaCard";

export const Route = createFileRoute("/_site/versiculo-do-dia")({
  head: () => ({
    meta: [
      { title: "Versículo do dia — Café, Música e Cristo" },
      { name: "description", content: "Um versículo, uma mensagem e um café com Deus todos os dias." },
    ],
  }),
  component: VersiculoDoDia,
});

function VersiculoDoDia() {
  const { data, isLoading } = useDailyVerse();
  const books = useQuery({ queryKey: ["bible-books"], queryFn: loadBooks });
  const song = useQuery({
    queryKey: ["song-by-id", data?.songId],
    queryFn: () => adminGetSong(data!.songId!),
    enabled: !!data?.songId,
  });
  const { playQueue, current, isPlaying, toggle } = usePlayer();
  const [copied, setCopied] = useState(false);

  if (isLoading || !data) return <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>;

  const highlight = new Set(data.verses.map((v) => v.number));
  const passageRef = data.passageRef && books.data ? parseReference(data.passageRef, books.data) : null;
  const track = song.data ? toTrack(song.data) : null;
  const isCur = !!track && current?.id === track.id;

  const copy = async () => {
    await navigator.clipboard.writeText(
      `“${verseText(data.verses)}” — ${data.verseRef}\n\n${data.message}\n\n${window.location.origin}/versiculo-do-dia`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
        {dateLabel(data.dateKey)}
      </p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Versículo do dia</h1>

      <div className="mt-6">
        <DailyVerseCard linkToPage={false} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <VerseImageActions data={data} />
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-full px-4 py-3 font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? "Copiado" : "Copiar texto"}
        </button>
      </div>

      {data.message && (
        <section className="mt-10">
          <h2 className="text-xl font-bold">Mensagem do dia</h2>
          <p className="mt-3 text-lg leading-relaxed text-[var(--text)]/90">{data.message}</p>
        </section>
      )}

      {track && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl bg-[var(--surface-2)] p-4">
          <PlayCircle playing={isCur && isPlaying} onClick={() => (isCur ? toggle() : playQueue([track], 0))} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
              <Headphones size={14} /> Ouça enquanto medita
            </p>
            <p className="font-bold">{track.title}</p>
          </div>
        </div>
      )}

      {data.passage.length > 0 && (
        <section className="mt-10 rounded-2xl bg-[var(--surface-2)] p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <BookOpen size={22} className="text-[var(--brand)]" /> Leitura sugerida: {data.passageRef}
          </h2>
          <div className="mt-5 space-y-3 text-lg leading-relaxed">
            {data.passage.map((v) => (
              <p
                key={v.number}
                className={highlight.has(v.number) ? "rounded-lg bg-[var(--brand)]/15 px-2 py-1 text-[var(--text)]" : "text-[var(--text)]/85"}
              >
                <sup className="mr-1.5 text-xs font-bold text-[var(--brand)]">{v.number}</sup>
                {v.text}
              </p>
            ))}
          </div>
          {passageRef && (
            <Link
              to="/biblia/$livro/$capitulo"
              params={{ livro: passageRef.book.slug, capitulo: String(passageRef.chapter) }}
              className="mt-6 inline-flex items-center gap-2 font-bold text-[var(--brand)] hover:underline"
            >
              Ler o capítulo inteiro na Bíblia
            </Link>
          )}
        </section>
      )}

      {data.note && (
        <footer className="mt-8 border-t border-[var(--stroke)] pt-5 text-sm text-[var(--text-muted)]">
          <p>
            <span className="font-bold text-[var(--text)]">Nota: </span>
            {data.note}
          </p>
          <p className="mt-3 text-xs">Texto bíblico: {BIBLE_CREDIT}</p>
        </footer>
      )}
    </div>
  );
}
