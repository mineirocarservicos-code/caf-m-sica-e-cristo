import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Info, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { formatPrice, listCategories, listRows } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { pageMeta, safe } from "@/lib/ssr";
import { Cover } from "@/components/site/Cover";
import { Chip, ComingSoon } from "@/components/site/ContentBits";
import { CardGridSkeleton, ErrorState } from "@/components/site/States";

const loadProducts = () => listRows("products", { orderBy: "sort_order", ascending: true, publishedOnly: true });

export const Route = createFileRoute("/_site/loja/")({
  loader: async () => ({ products: await safe(loadProducts()) }),
  head: () => ({
    meta: pageMeta({
      title: "Loja",
      description: "O livro Café, Música e Cristo e produtos que levam a mensagem adiante.",
      path: "/loja",
    }),
  }),
  component: Loja,
});

function Loja() {
  const initial = Route.useLoaderData();
  const products = useQuery({
    queryKey: ["public-rows", "products"],
    queryFn: loadProducts,
    initialData: initial.products ?? undefined,
  });
  const cats = useQuery({ queryKey: ["categories", "product"], queryFn: () => listCategories("product") });
  const [cat, setCat] = useState<string | null>(null);

  if (products.isError && !products.data) {
    return (
      <div className="px-4 py-16 sm:px-8">
        <ErrorState title="Não foi possível carregar a loja" onRetry={() => void products.refetch()} />
      </div>
    );
  }
  if (!products.data) {
    return (
      <div className="px-4 py-10 sm:px-8">
        <CardGridSkeleton />
      </div>
    );
  }
  const all = products.data;
  if (all.length === 0) {
    return <ComingSoon icon={ShoppingBag} title="Loja" text="O livro Café, Música e Cristo, canecas e outros presentes." />;
  }
  const usedCats = (cats.data ?? []).filter((c) => all.some((p) => p["category_id"] === c.id));
  const shown = cat ? all.filter((p) => p["category_id"] === cat) : all;

  return (
    <div className="px-4 py-8 sm:px-8">
      <p className="kicker">Loja</p>
      <h1 className="page-title mt-1">Produtos</h1>
      <p className="mt-2 text-[var(--text-muted)]">O livro e produtos que levam a mensagem adiante.</p>

      {usedCats.length > 0 && (
        <div className="scrollbar-none mt-6 flex gap-2 overflow-x-auto" role="tablist" aria-label="Categorias">
          <Chip active={!cat} onClick={() => setCat(null)}>
            Tudo
          </Chip>
          {usedCats.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
              {c.name}
            </Chip>
          ))}
        </div>
      )}

      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => {
          const images = (p["image_paths"] as string[] | null) ?? [];
          const price = p["price_cents"] as number | null;
          const stock = p["stock"] as number | null;
          const soldOut = stock != null && stock <= 0;
          return (
            <li key={p.id}>
              <Link
                to="/loja/$slug"
                params={{ slug: String(p["slug"]) }}
                className="group block rounded-xl bg-[var(--surface-2)] p-3 transition hover:bg-[var(--surface-3)]"
              >
                <div className="relative">
                  <Cover
                    src={fileUrl("covers", images[0] ?? null)}
                    alt={String(p["name"])}
                    className="aspect-square w-full rounded-lg"
                  />
                  {soldOut && (
                    <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">
                      Esgotado
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-2 text-[15px] font-semibold leading-snug">{String(p["name"])}</p>
                {price != null && <p className="mt-1 font-bold text-[var(--brand)]">{formatPrice(price)}</p>}
                <p className="mt-2 text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text)]">
                  Ver detalhes →
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 flex gap-3 rounded-xl bg-[var(--surface-2)] p-4 text-sm">
        <Info size={18} className="mt-0.5 shrink-0 text-[var(--brand)]" />
        <p className="text-[var(--text-muted)]">
          <b className="text-[var(--text)]">Como comprar: </b>
          abra o produto e toque no botão de compra. Ele mostra por onde a compra é finalizada (por exemplo, WhatsApp),
          onde você combina pagamento e entrega.
        </p>
      </div>
    </div>
  );
}
