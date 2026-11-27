import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Headphones } from "lucide-react";
import { useEffect } from "react";
import { adminGetSong, toTrack } from "@/lib/api";
import { formatDate, getRowBySlug } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Prose } from "@/components/site/ContentBits";
import { PlayCircle } from "@/components/site/MediaCard";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/devocional/$slug")({
  head: () => ({ meta: pageMeta({ title: "Devocional" }) }),
  component: Devocional,
});

function Devocional() {
  const { slug } = Route.useParams();
  const { data: d, isLoading } = useQuery({
    queryKey: ["devotional", slug],
    queryFn: () => getRowBySlug("devotionals", slug),
  });
  const songId = (d?.["song_id"] as string | null) ?? null;
  const song = useQuery({
    queryKey: ["song-by-id", songId],
    queryFn: () => adminGetSong(songId!),
    enabled: !!songId,
  });
  const { playQueue, current, isPlaying, toggle } = usePlayer();

  useEffect(() => {
    if (d) document.title = `${String(d["title"])} — Devocional`;
  }, [d]);

  if (isLoading) return <PageLoading />;
  if (!d) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-extrabold">Devocional não encontrado</h1>
        <Link to="/devocional" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Ver devocionais
        </Link>
      </div>
    );
  }

  const cover = fileUrl("covers", d["cover_path"] as string | null);
  const track = song.data ? toTrack(song.data) : null;
  const isCurrent = !!track && current?.id === track.id;

  return (
    <article className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
      <Link to="/devocional" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">
        <ArrowLeft size={16} /> Devocional
      </Link>
      {cover && <img src={cover} alt="" className="mt-4 aspect-[16/9] w-full rounded-2xl object-cover" />}
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
        {formatDate(d["publish_date"] as string)}
      </p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{String(d["title"])}</h1>

      {typeof d["verse_text"] === "string" && d["verse_text"] && (
        <blockquote className="mt-6 rounded-2xl border-l-4 border-[var(--brand)] bg-[var(--surface-2)] p-5 text-xl italic">
          "{String(d["verse_text"])}"
          {typeof d["verse_reference"] === "string" && (
            <footer className="mt-2 text-base not-italic font-bold text-[var(--brand)]">
              {String(d["verse_reference"])}
            </footer>
          )}
        </blockquote>
      )}

      {track && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl bg-[var(--surface-2)] p-4">
          <PlayCircle
            playing={isCurrent && isPlaying}
            onClick={() => (isCurrent ? toggle() : playQueue([track], 0))}
          />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
              <Headphones size={14} /> Ouça enquanto lê
            </p>
            <Link to="/m/$slug" params={{ slug: track.slug }} className="truncate font-bold hover:underline">
              {track.title}
            </Link>
          </div>
        </div>
      )}

      <div className="mt-8">
        <Prose text={d["body"] as string | null} />
      </div>
    </article>
  );
}
