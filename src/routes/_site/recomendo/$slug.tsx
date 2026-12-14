import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Info, PackageX, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { formatPrice, getRowBySlug } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { buyChannel } from "@/lib/shop";
import { pageMeta, safe } from "@/lib/ssr";
import { Cover } from "@/components/site/Cover";
import { Prose } from "@/components/site/ContentBits";
import { ProdutoPix } from "@/components/site/ProdutoPix";
import { ShareButton } from "@/components/site/ShareSheet";
import { ErrorState, PageLoading } from "@/components/site/States";

export const Route = createFileRoute("/_site/recomendo/$slug")({
  loader: async ({ params }) => ({ product: await safe(getRowBySlug("products", params.slug)) }),
  head: ({ loaderData, params }) => {
    const p = loaderData?.product;
    const images = ((p?.["image_paths"] as string[] | null) ?? []) as string[];
    return {
      meta: pageMeta({
        title: p ? String(p["name"]) : "Recomendo",
        description: p
          ? String(p["description"] ?? `${String(p["name"])} — Recomendo, Café, Música e Cristo.`)
          : "Recomendo, Café, Música e Cristo.",
        image: images[0] ? fileUrl("covers", images[0]) : null,
        path: `/recomendo/${params.slug}`,
      }),
    };
  },
  component: Produto,
});

function Produto() {
  const { slug } = Route.useParams();
  const initial = Route.useLoaderData();
  const { data: p, isLoading, isError, refetch } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => getRowBySlug("products", slug),
    initialData: initial.product ?? undefined,
  });
  const [photo, setPhoto] = useState(0);

  if (isError && !p) {
    return (
      <div className="px-4 py-16 sm:px-8">
        <ErrorState title="Não foi possível abrir este produto" onRetry={() => void refetch()} />
      </div>
    );
  }
  if (isLoading) return <PageLoading />;
  if (!p) {
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Produto não encontrado</h1>
        <p className="mt-2 text-[var(--text-muted)]">Ele pode ter saído do Recomendo.</p>
        <Link to="/recomendo" className="btn btn-outline btn-sm mt-6">
          Ver os produtos
        </Link>
      </div>
    );
  }

  const name = String(p["name"]);
  const images = (p["image_paths"] as string[] | null) ?? [];
  const price = p["price_cents"] as number | null;
  const stock = p["stock"] as number | null;
  const soldOut = stock != null && stock <= 0;
  const buy = p["buy_url"] as string | null;
  const channel = buyChannel(buy);
  const direct = p["sell_direct"] === true && p["file_path"] != null && price != null && price >= 100;

  return (
    <div className="px-4 py-6 sm:px-8">
      <Link to="/recomendo" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">
        <ArrowLeft size={16} /> Recomendo
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div>
          <Cover src={fileUrl("covers", images[photo] ?? null)} alt={name} className="aspect-square w-full rounded-2xl" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto" role="list" aria-label="Fotos do produto">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`Foto ${i + 1}`}
                  aria-current={i === photo}
                  className={`shrink-0 overflow-hidden rounded-lg ring-2 ${i === photo ? "ring-[var(--brand)]" : "ring-transparent"}`}
                >
                  <img src={fileUrl("covers", img) ?? ""} alt="" className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="page-title">{name}</h1>
          {price != null && <p className="mt-3 text-2xl font-extrabold text-[var(--brand)]">{formatPrice(price)}</p>}
          {stock != null && (
            <p className={`mt-1 text-sm ${soldOut ? "text-red-300" : "text-[var(--text-muted)]"}`}>
              {soldOut ? "Esgotado no momento" : `${stock} ${stock === 1 ? "unidade disponível" : "unidades disponíveis"}`}
            </p>
          )}

          {direct && (
            <div className="mt-6">
              <ProdutoPix productId={p.id} priceCents={price ?? 0} />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {!direct && buy && !soldOut && channel ? (
              <a href={buy} target="_blank" rel="noreferrer" className="btn btn-primary">
                <ShoppingCart size={17} /> {channel.label}
              </a>
            ) : !direct && soldOut ? (
              <span className="btn btn-outline cursor-not-allowed opacity-60">
                <PackageX size={17} /> Esgotado
              </span>
            ) : null}
            <ShareButton
              payload={{
                title: name,
                text: `☕ ${name} — Recomendo, Café, Música e Cristo`,
                url: typeof window !== "undefined" ? window.location.href : `/recomendo/${slug}`,
              }}
              size={17}
              className="icon-btn"
            />
          </div>

          {/* como comprar */}
          <div className="mt-6 flex gap-3 rounded-xl bg-[var(--surface-2)] p-4 text-sm">
            <Info size={18} className="mt-0.5 shrink-0 text-[var(--brand)]" />
            <div>
              <p className="font-bold text-[var(--text)]">Como comprar</p>
              <p className="mt-1 text-[var(--text-muted)]">
                {direct
                  ? "Pague por Pix aqui mesmo. Quando o pagamento for confirmado, o botão de baixar aparece nesta página e o arquivo fica salvo na sua conta."
                  : buy && channel
                    ? `${channel.hint} O pagamento e a entrega são feitos no site do parceiro. Pode ser um link de afiliado: eu posso receber uma comissão, sem custo a mais para você.`
                    : "A forma de compra deste produto ainda não foi informada."}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <Prose text={p["description"] as string | null} />
          </div>
        </div>
      </div>
    </div>
  );
}
