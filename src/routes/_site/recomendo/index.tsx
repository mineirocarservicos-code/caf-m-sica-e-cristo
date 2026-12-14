import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Info, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { formatPrice, listCategories, listRows } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { pageMeta, safe } from "@/lib/ssr";
import { useAuth } from "@/lib/authContext";
import { useMyPurchases } from "@/lib/account";
import { Cover } from "@/components/site/Cover";
import { Chip, ComingSoon } from "@/components/site/ContentBits";
import { CardGridSkeleton, ErrorState } from "@/components/site/States";

const loadProducts = () => listRows("products", { orderBy: "sort_order", ascending: true, publishedOnly: true });

export const Route = createFileRoute("/_site/recomendo/")({
  loader: async () => ({ products: await safe(loadProducts()) }),
  head: () => ({
    meta: pageMeta({
      title: "Recomendo",
      description: "Livros, ebooks e produtos digitais que eu recomendo, e os meus próprios materiais com entrega na hora.",
      path: "/recomendo",
    }),
  }),
  component: Recomendo,
});

function Recomendo() {
  const initial = Route.useLoaderData();
  const products = useQuery({
    queryKey: ["public-rows", "products"],
    queryFn: loadProducts,
    initialData: initial.products ?? undefined,
  });
  const cats = useQuery({ queryKey: ["categories", "product"], queryFn: () => listCategories("product") });
  const [cat, setCat] = useState<string | null>(null);
  const { session } = useAuth();
  const mine = useMyPurchases();
  const boughtIds = new Set((mine.data ?? []).map((m) => m.id));

  if (products.isError && !products.data) {
    return (
      <div className="px-4 py-16 sm:px-8">
        <ErrorState title="Não foi possível carregar o Recomendo" onRetry={() => void products.refetch()} />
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
    return <ComingSoon icon={ShoppingBag} title="Recomendo" text="Livros, ebooks e produtos digitais que eu recomendo. Em breve." />;
  }
  const usedCats = (cats.data ?? []).filter((c) => all.some((p) => p["category_id"] === c.id));
  const shown = cat === "__meus" ? all.filter((p) => boughtIds.has(p.id)) : cat ? all.filter((p) => p["category_id"] === cat) : all;

  return (
    <div className="px-4 py-8 sm:px-8">
      <p className="kicker">Recomendo</p>
      <h1 className="page-title mt-1">Livros, ebooks e produtos digitais</h1>
      <p className="mt-2 text-[var(--text-muted)]">O que eu uso, indico e crio. Alguns eu vendo direto aqui, com download na hora; outros são indicações de parceiros.</p>

      {(usedCats.length > 0 || session) && (
        <div className="scrollbar-none mt-6 flex gap-2 overflow-x-auto" role="tablist" aria-label="Categorias">
          <Chip active={!cat} onClick={() => setCat(null)}>
            Tudo
          </Chip>
          {session && (
            <Chip active={cat === "__meus"} onClick={() => setCat("__meus")}>
              Meus comprados{boughtIds.size ? ` (${boughtIds.size})` : ""}
            </Chip>
          )}
          {usedCats.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
              {c.name}
            </Chip>
          ))}
        </div>
      )}

      {cat === "__meus" && shown.length === 0 && (
        <p className="mt-6 rounded-xl bg-[var(--surface-2)] p-4 text-sm text-[var(--text-muted)]">
          Você ainda não comprou nenhum produto por Pix. Quando comprar, ele aparece aqui para baixar de novo quando quiser.
        </p>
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
                to="/recomendo/$slug"
                params={{ slug: String(p["slug"]) }}
                className="group block rounded-xl bg-[var(--surface-2)] p-3 transition hover:bg-[var(--surface-3)]"
              >
                <div className="relative">
                  <Cover
                    src={fileUrl("covers", images[0] ?? null)}
                    alt={String(p["name"])}
                    className="aspect-square w-full rounded-lg"
                  />
                  {boughtIds.has(p.id) && (
                    <span className="absolute right-2 top-2 rounded-full bg-green-600 px-2.5 py-1 text-[11px] font-bold text-white">
                      ✓ Comprado
                    </span>
                  )}
                  {soldOut && (
                    <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">
                      Esgotado
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-2 text-[15px] font-semibold leading-snug">{String(p["name"])}</p>
                {p["sell_direct"] === true && price != null ? (
                  <p className="mt-1 font-bold text-[var(--brand)]">{formatPrice(price)} <span className="text-[11px] font-semibold text-[var(--text-muted)]">· Pix, entrega na hora</span></p>
                ) : (
                  <>
                    {price != null && <p className="mt-1 font-bold text-[var(--brand)]">{formatPrice(price)}</p>}
                    <p className="mt-1 text-[11px] font-semibold text-[var(--text-muted)]">Indicação</p>
                  </>
                )}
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
          <b className="text-[var(--text)]">Como funciona: </b>
          nos produtos com Pix, você paga dentro do site e o arquivo é liberado na hora na sua conta. Nas indicações, o botão leva ao site do parceiro. Alguns links são de afiliado: eu posso receber uma pequena comissão, sem custo a mais para você.
        </p>
      </div>
    </div>
  );
}
