import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Newspaper } from "lucide-react";
import { useState } from "react";
import { formatDate, listCategories, listRows } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { Chip, ComingSoon, SectionHero } from "@/components/site/ContentBits";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/blog/")({
  head: () => ({ meta: pageMeta({ title: "Blog" }) }),
  component: Blog,
});

function Blog() {
  const posts = useQuery({
    queryKey: ["public-rows", "posts"],
    queryFn: () => listRows("posts", { orderBy: "published_at", ascending: false, publishedOnly: true }),
  });
  const cats = useQuery({ queryKey: ["categories", "post"], queryFn: () => listCategories("post") });
  const [cat, setCat] = useState<string | null>(null);

  if (posts.isLoading) return <PageLoading />;
  const all = posts.data ?? [];
  if (all.length === 0) {
    return (
      <ComingSoon icon={Newspaper} title="Blog" text="Textos sobre fé, família e o amor de Jesus no dia a dia." />
    );
  }
  const usedCats = (cats.data ?? []).filter((c) => all.some((p) => p["category_id"] === c.id));
  const shown = cat ? all.filter((p) => p["category_id"] === cat) : all;

  return (
    <div>
      <SectionHero icon={Newspaper} title="Blog" text="Fé, família e o amor de Jesus no dia a dia.">
        {usedCats.length > 0 && (
          <div className="scrollbar-none mt-6 flex gap-2 overflow-x-auto">
            <Chip active={!cat} onClick={() => setCat(null)}>Tudo</Chip>
            {usedCats.map((c) => (
              <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
                {c.name}
              </Chip>
            ))}
          </div>
        )}
      </SectionHero>
      <div className="grid gap-5 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {shown.map((p) => (
          <Link
            key={p.id}
            to="/blog/$slug"
            params={{ slug: String(p["slug"]) }}
            className="group overflow-hidden rounded-2xl bg-[var(--surface-2)] transition hover:bg-[var(--surface-3)]"
          >
            <Cover
              src={fileUrl("covers", p["cover_path"] as string | null)}
              alt=""
              className="aspect-[16/9] w-full"
            />
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">
                {formatDate((p["published_at"] as string) ?? (p["created_at"] as string))}
              </p>
              <h2 className="mt-1 line-clamp-2 text-lg font-bold group-hover:underline">{String(p["title"])}</h2>
              {typeof p["excerpt"] === "string" && (
                <p className="mt-2 line-clamp-3 text-sm text-[var(--text-muted)]">{String(p["excerpt"])}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
