import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listPlaylists } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";

export const Route = createFileRoute("/_site/playlists/")({
  head: () => ({
    meta: [
      { title: "Playlists — Café, Música e Cristo" },
      { name: "description", content: "Playlists de músicas autorais do Café, Música e Cristo." },
    ],
  }),
  component: Playlists,
});

function Playlists() {
  const { data, isLoading } = useQuery({ queryKey: ["playlists"], queryFn: listPlaylists });
  return (
    <div className="py-8">
      <h1 className="font-hand text-4xl text-[var(--coffee)]">Playlists</h1>
      {isLoading ? (
        <p className="py-6 text-[var(--muted-ink)]">Carregando…</p>
      ) : (data?.length ?? 0) === 0 ? (
        <p className="py-10 text-center text-[var(--muted-ink)]">Nenhuma playlist ainda.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {data!.map((p) => (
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
      )}
    </div>
  );
}
