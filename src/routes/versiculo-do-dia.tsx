import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Download, Headphones, Loader2 } from "lucide-react";
import { useState } from "react";
import { adminGetSong, toTrack } from "@/lib/api";
import { BIBLE_CREDIT, loadBooks, parseReference } from "@/lib/bible";
import { dayIndex, verseText } from "@/lib/dailyVerse";
import { DEVOTIONALS } from "@/lib/devotionalData";
import { DailyQuiz } from "@/components/site/DailyQuiz";
import { downloadBlob } from "@/lib/verseImage";
import { usePlayer } from "@/components/player/PlayerProvider";
import { dateLabel, useDailyVerse, useVerseShare } from "@/components/site/DailyVerseCard";
import { PlayCircle } from "@/components/site/MediaCard";
import { ShareButton } from "@/components/site/ShareSheet";

// Página de leitura da mensagem do dia: limpa, sem menu nem rodapé do site.
export const Route = createFileRoute("/versiculo-do-dia")({
  head: () => ({
    meta: [
      { title: "Versículo do dia — Café, Música e Cristo" },
      { name: "description", content: "Um versículo, uma mensagem e um café com Deus todos os dias." },
    ],
  }),
  // ?v=Salmos 23:1-2 abre o estudo daquele versículo (link do Estúdio)
  validateSearch: (s: Record<string, unknown>): { v?: string } => {
    const v = typeof s["v"] === "string" ? s["v"].trim().slice(0, 60) : "";
    return v ? { v } : {};
  },
  component: VersiculoDoDia,
});

function VersiculoDoDia() {
  const router = useRouter();
  const { v } = Route.useSearch();
  const { data, isLoading, isError } = useDailyVerse(v);
  const payload = useVerseShare(data, v);
  const books = useQuery({ queryKey: ["bible-books"], queryFn: loadBooks });
  const song = useQuery({
    queryKey: ["song-by-id", data?.songId],
    queryFn: () => adminGetSong(data!.songId!),
    enabled: !!data?.songId,
  });
  const { playQueue, current, isPlaying, toggle } = usePlayer();
  const [downloading, setDownloading] = useState(false);

  const back = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else void router.navigate({ to: "/" });
  };

  const iconBtn =
    "flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] transition hover:bg-white/10";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* barra do topo: voltar + ícones */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[var(--bg)]/90 px-2 py-2 backdrop-blur">
        <button type="button" onClick={back} aria-label="Voltar" className={iconBtn}>
          <ArrowLeft size={22} />
        </button>
        <p className="text-sm font-bold tracking-wide text-[var(--text-muted)]">{v ? "Estudo do versículo" : "Versículo do dia"}</p>
        <div className="flex items-center">
          {payload && <ShareButton payload={payload} size={20} className={iconBtn} />}
          {payload && (
            <button
              type="button"
              aria-label="Baixar imagem"
              title="Baixar imagem"
              disabled={downloading}
              onClick={async () => {
                setDownloading(true);
                try {
                  downloadBlob(await payload.getImage!(), payload.imageName!);
                } finally {
                  setDownloading(false);
                }
              }}
              className={iconBtn}
            >
              {downloading ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
            </button>
          )}
        </div>
      </header>

      {isError ? (
        <div className="py-24 text-center text-[var(--text-muted)]">
          <p>Não encontrei esse versículo.</p>
          <Link to="/versiculo-do-dia" className="mt-3 inline-block font-bold text-[var(--brand)]">
            Ver o versículo do dia
          </Link>
        </div>
      ) : isLoading || !data ? (
        <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>
      ) : (
        <article className="mx-auto max-w-2xl px-5 pb-40 pt-4 sm:pt-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand)]">
            {v ? "Estudo do versículo" : dateLabel(data.dateKey)}
          </p>
          <h1 className="mt-2 break-words text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{data.title}</h1>

          {/* versículo */}
          <blockquote className="mt-8 break-words border-l-4 border-[var(--brand)] pl-5">
            <p className="text-xl font-semibold leading-relaxed sm:text-2xl">“{verseText(data.verses)}”</p>
            <footer className="mt-3 font-extrabold text-[var(--brand)]">{data.verseRef}</footer>
          </blockquote>

          {/* mensagem */}
          <div className="mt-10 space-y-4 text-lg leading-relaxed text-[var(--text)]/90">
            {data.message.split(/\n{2,}/).map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>

          {/* estudo devocional completo (versículo do dia da lista do site) */}
          {!v && !data.fromDevotional && (() => {
            const ex = DEVOTIONALS[dayIndex(data.dateKey)];
            return ex ? (
              <div className="mt-10 space-y-8">
                <section>
                  <h2 className="text-lg font-extrabold text-[var(--brand)]">Reflexão</h2>
                  <div className="mt-3 space-y-4 text-lg leading-relaxed text-[var(--text)]/90">
                    {ex.r.split(/\n{2,}/).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </section>
                <section className="rounded-2xl bg-[var(--surface-2)] p-5">
                  <h2 className="text-lg font-extrabold text-[var(--brand)]">Para viver hoje</h2>
                  <p className="mt-2 text-[17px] leading-relaxed">{ex.a}</p>
                </section>
                <section>
                  <h2 className="text-lg font-extrabold text-[var(--brand)]">Oração</h2>
                  <p className="mt-2 text-[17px] italic leading-relaxed text-[var(--text)]/90">{ex.p}</p>
                </section>
              </div>
            ) : null;
          })()}

          {/* música ligada (devocional) */}
          {song.data && toTrack(song.data) && (
            <div className="mt-8 flex items-center gap-4 rounded-2xl bg-[var(--surface-2)] p-4">
              <PlayCircle
                playing={current?.id === song.data.id && isPlaying}
                onClick={() => {
                  const t = toTrack(song.data!)!;
                  if (current?.id === t.id) toggle();
                  else playQueue([t], 0);
                }}
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
                  <Headphones size={14} /> Ouça enquanto medita
                </p>
                <p className="font-bold">{song.data.title}</p>
              </div>
            </div>
          )}

          {/* leitura sugerida */}
          {data.passage.length > 0 && (
            <section className="mt-12">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <BookOpen size={20} className="text-[var(--brand)]" /> Leitura sugerida · {data.passageRef}
              </h2>
              <div className="mt-4 space-y-2 text-[17px] leading-relaxed">
                {data.passage.map((v) => {
                  const hl = data.verses.some((x) => x.number === v.number);
                  return (
                    <p
                      key={v.number}
                      className={hl ? "rounded-md bg-[var(--brand)]/15 px-2 py-0.5" : "px-2 text-[var(--text)]/80"}
                    >
                      <sup className="mr-1.5 text-xs font-bold text-[var(--brand)]">{v.number}</sup>
                      {v.text}
                    </p>
                  );
                })}
              </div>
              {(() => {
                const ref = data.passageRef && books.data ? parseReference(data.passageRef, books.data) : null;
                return ref ? (
                  <Link
                    to="/biblia/$livro/$capitulo"
                    params={{ livro: ref.book.slug, capitulo: String(ref.chapter) }}
                    className="mt-4 inline-block px-2 text-sm font-bold text-[var(--brand)] hover:underline"
                  >
                    Ler o capítulo inteiro
                  </Link>
                ) : null;
              })()}
            </section>
          )}

          {/* quiz do dia */}
          {!v && !data.fromDevotional && <DailyQuiz index={dayIndex(data.dateKey)} />}

          {/* nota de rodapé */}
          <footer className="mt-12 border-t border-[var(--stroke)] pt-5 text-sm leading-relaxed text-[var(--text-muted)]">
            {data.note && (
              <p>
                <span className="font-bold text-[var(--text)]">Nota: </span>
                {data.note}
              </p>
            )}
            <p className="mt-3 text-xs">Texto bíblico: {BIBLE_CREDIT}</p>
          </footer>
        </article>
      )}
    </div>
  );
}
