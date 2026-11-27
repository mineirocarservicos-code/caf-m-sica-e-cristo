import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mic } from "lucide-react";
import { formatTime, type Track } from "@/lib/api";
import { formatDate, listRows, type Row } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "@/components/site/Cover";
import { ComingSoon, SectionHero } from "@/components/site/ContentBits";
import { PlayCircle } from "@/components/site/MediaCard";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/podcast")({
  head: () => ({ meta: pageMeta({ title: "Podcast" }) }),
  component: Podcast,
});

function toEpisodeTrack(e: Row): Track | null {
  const audioUrl = fileUrl("audio", e["audio_path"] as string | null);
  if (!audioUrl) return null;
  return {
    id: e.id,
    slug: String(e["slug"]),
    title: String(e["title"]),
    audioUrl,
    coverUrl: fileUrl("covers", e["cover_path"] as string | null),
    chapter: null,
    duration: (e["duration_seconds"] as number | null) ?? null,
    kind: "episode",
    subtitle:
      e["episode_number"] != null ? `Podcast · Episódio ${String(e["episode_number"])}` : "Podcast",
  };
}

function Podcast() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-rows", "podcast_episodes"],
    queryFn: () =>
      listRows("podcast_episodes", { orderBy: "published_at", ascending: false, publishedOnly: true }),
  });
  const { playQueue, current, isPlaying, toggle } = usePlayer();

  if (isLoading) return <PageLoading />;
  const episodes = data ?? [];
  if (episodes.length === 0) {
    return (
      <ComingSoon icon={Mic} title="Podcast" text="Conversas e ministrações sobre as histórias por trás de cada canção." />
    );
  }
  const tracks = episodes.map(toEpisodeTrack).filter((t): t is Track => t !== null);

  return (
    <div>
      <SectionHero icon={Mic} title="Podcast" text="As histórias por trás de cada canção." />
      <ul className="space-y-3 px-4 sm:px-8">
        {episodes.map((e) => {
          const t = tracks.find((x) => x.id === e.id);
          const isCur = !!t && current?.id === t.id;
          return (
            <li key={e.id} className="flex gap-4 rounded-2xl bg-[var(--surface-2)] p-4">
              <Cover
                src={fileUrl("covers", e["cover_path"] as string | null)}
                alt=""
                className="h-24 w-24 rounded-lg sm:h-28 sm:w-28"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
                  {e["episode_number"] != null ? `Episódio ${String(e["episode_number"])}` : "Episódio"}
                  {e["published_at"] ? ` · ${formatDate(e["published_at"] as string)}` : ""}
                </p>
                <h2 className="mt-1 text-lg font-bold">{String(e["title"])}</h2>
                {typeof e["description"] === "string" && (
                  <p className="mt-1 line-clamp-3 text-sm text-[var(--text-muted)]">
                    {String(e["description"])}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-3">
                  {t && (
                    <PlayCircle
                      size="sm"
                      playing={isCur && isPlaying}
                      onClick={() => (isCur ? toggle() : playQueue(tracks, tracks.indexOf(t)))}
                    />
                  )}
                  <span className="text-sm text-[var(--text-muted)]">
                    {formatTime(e["duration_seconds"] as number | null)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
