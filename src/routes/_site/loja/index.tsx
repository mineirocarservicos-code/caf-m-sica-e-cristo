import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { formatPrice, listCategories, listRows } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { Chip, ComingSoon, SectionHero } from "@/components/site/ContentBits";

export const Route = createFileRoute("/_site/loja/")({
  head: () => ({ meta: [{ title: "Loja — Café, Música e Cristo" }] }),
  component: Loja,
});

function Loja() {
  const products = useQuery({
    queryKey: ["public-rows", "products"],
    queryFn: () => listRows("products", { orderBy: "sort_order", ascending: true, publishedOnly: true }),
  });
  const cats = useQuery({ queryKey: ["categories", "product"], queryFn: () => listCategories("product") });
  const [cat, setCat] = useState<string | null>(null);

  if (products.isLoading) return <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>;
  const all = products.data ?? [];
  if (all.length === 0) {
    return (
      <ComingSoon
        icon={ShoppingBag}
        title="Loja"
        text="O livro Café, Música e Cristo, canecas e outros presentes."
      />
    );
  }
  const usedCats = (cats.data ?? []).filter((c) => all.some((p) => p["category_id"] === c.id));
  const shown = cat ? all.filter((p) => p["category_id"] === cat) : all;

  return (
    <div>
      <SectionHero icon={ShoppingBag} title="Loja" text="Presentes que levam a mensagem adiante.">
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
      <div className="grid grid-cols-2 gap-4 px-4 sm:grid-cols-3 sm:px-8 lg:grid-cols-4">
        {shown.map((p) => {
          const images = (p["image_paths"] as string[] | null) ?? [];
          return (
            <Link
              key={p.id}
              to="/loja/$slug"
              params={{ slug: String(p["slug"]) }}
              className="group rounded-xl bg-[var(--surface-2)] p-3 transition hover:bg-[var(--surface-3)]"
            >
              <Cover
                src={fileUrl("covers", images[0] ?? null)}
                alt={String(p["name"])}
                className="aspect-square w-full rounded-lg"
              />
              <p className="mt-3 line-clamp-2 font-semibold">{String(p["name"])}</p>
              <p className="mt-1 font-bold text-[var(--brand)]">
                {formatPrice(p["price_cents"] as number | null)}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
