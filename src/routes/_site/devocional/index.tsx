import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { formatDate, listRows } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { ComingSoon, SectionHero } from "@/components/site/ContentBits";
import { PageLoading } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/devocional/")({
  head: () => ({ meta: pageMeta({ title: "Devocional" }) }),
  component: Devocionais,
});

function Devocionais() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-rows", "devotionals"],
    queryFn: () => listRows("devotionals", { orderBy: "publish_date", ascending: false, publishedOnly: true }),
  });
  if (isLoading) return <PageLoading />;
  const items = data ?? [];
  if (items.length === 0) {
    return (
      <ComingSoon
        icon={BookOpen}
        title="Devocional"
        text="Um café com Jesus todos os dias: uma palavra, uma música e um momento de oração."
      />
    );
  }
  const [today, ...rest] = items;
  return (
    <div>
      <SectionHero icon={BookOpen} title="Devocional" text="Um café com Jesus todos os dias." />
      <div className="px-4 sm:px-8">
        {today && (
          <Link
            to="/devocional/$slug"
            params={{ slug: String(today["slug"]) }}
            className="theme-dark block overflow-hidden rounded-2xl text-[var(--text)] bg-[linear-gradient(135deg,oklch(0.42_0.07_55),oklch(0.24_0.03_50))] p-6 transition hover:brightness-110 sm:p-10"
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
              {formatDate(today["publish_date"] as string)}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{String(today["title"])}</h2>
            {typeof today["verse_text"] === "string" && (
              <p className="mt-4 max-w-2xl text-lg italic text-[var(--text)]/90">
                "{String(today["verse_text"])}"{" "}
                <span className="not-italic font-semibold text-[var(--brand)]">
                  {String(today["verse_reference"] ?? "")}
                </span>
              </p>
            )}
            <span className="mt-6 inline-block rounded-full bg-[var(--text)] px-6 py-2.5 font-bold text-[var(--bg)]">
              Ler o devocional
            </span>
          </Link>
        )}
        {rest.length > 0 && (
          <ul className="mt-8 divide-y divide-[var(--stroke)]">
            {rest.map((d) => (
              <li key={d.id}>
                <Link
                  to="/devocional/$slug"
                  params={{ slug: String(d["slug"]) }}
                  className="flex items-center gap-4 rounded-lg p-3 transition hover:bg-[var(--surface-2)]"
                >
                  <Cover
                    src={fileUrl("covers", d["cover_path"] as string | null)}
                    alt=""
                    className="h-16 w-16 rounded-md"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{String(d["title"])}</p>
                    <p className="text-sm text-[var(--text-muted)]">
                      {formatDate(d["publish_date"] as string)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
