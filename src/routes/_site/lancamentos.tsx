import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Disc3, Play } from "lucide-react";
import { listRecent, toTracks } from "@/lib/api";
import { pageMeta, safe } from "@/lib/ssr";
import { usePlayer } from "@/components/player/PlayerProvider";
import { SongList } from "@/components/site/SongList";
import { EmptyState, ErrorState, SongListSkeleton } from "@/components/site/States";

export const Route = createFileRoute("/_site/lancamentos")({
  loader: async () => ({ songs: await safe(listRecent(50)) }),
  head: () => ({
    meta: pageMeta({
      title: "Lançamentos",
      description: "As músicas mais recentes do Café, Música e Cristo.",
      path: "/lancamentos",
    }),
  }),
  component: Lancamentos,
});

function Lancamentos() {
  const initial = Route.useLoaderData();
  const { data, isError, refetch } = useQuery({
    queryKey: ["recent-50"],
    queryFn: () => listRecent(50),
    initialData: initial.songs ?? undefined,
  });
  const { playQueue } = usePlayer();
  const tracks = toTracks(data ?? []);

  return (
    <div className="px-4 py-8 sm:px-8">
      <p className="kicker">Música</p>
      <h1 className="page-title mt-1">Lançamentos</h1>
      <p className="mt-2 text-[var(--text-muted)]">As músicas mais recentes, da mais nova para a mais antiga.</p>

      {tracks.length > 0 && (
        <button type="button" onClick={() => playQueue(tracks, 0)} className="btn btn-primary mt-6">
          <Play size={16} fill="currentColor" /> Ouvir todos
        </button>
      )}

      <div className="mt-8">
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : !data ? (
          <SongListSkeleton rows={8} />
        ) : data.length === 0 ? (
          <EmptyState icon={<Disc3 size={28} />} title="Nenhum lançamento ainda" text="As novas músicas aparecem aqui." />
        ) : (
          <div className="-mx-2">
            <SongList songs={data} />
          </div>
        )}
      </div>
    </div>
  );
}
