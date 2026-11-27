import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { formatDate, getRowBySlug } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { Prose } from "@/components/site/ContentBits";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/blog/$slug")({
  head: () => ({ meta: pageMeta({ title: "Blog" }) }),
  component: Post,
});

function Post() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => getRowBySlug("posts", slug),
  });

  useEffect(() => {
    if (p) document.title = `${String(p["title"])} — Café, Música e Cristo`;
  }, [p]);

  if (isLoading) return <PageLoading />;
  if (!p) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-extrabold">Artigo não encontrado</h1>
        <Link to="/blog" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Ver o blog
        </Link>
      </div>
    );
  }
  const cover = fileUrl("covers", p["cover_path"] as string | null);
  const tags = (p["tags"] as string[] | null) ?? [];

  return (
    <article className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
      <Link to="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">
        <ArrowLeft size={16} /> Blog
      </Link>
      <p className="mt-6 text-sm text-[var(--text-muted)]">
        {formatDate((p["published_at"] as string) ?? (p["created_at"] as string))}
      </p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{String(p["title"])}</h1>
      {typeof p["excerpt"] === "string" && (
        <p className="mt-4 text-xl text-[var(--text-muted)]">{String(p["excerpt"])}</p>
      )}
      {cover && <img src={cover} alt="" className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover" />}
      <div className="mt-8">
        <Prose text={p["body"] as string | null} />
      </div>
      {tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {tags.map((t) => (
            <span key={t} className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm">
              #{t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
