import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice, getRowBySlug } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { Prose } from "@/components/site/ContentBits";

export const Route = createFileRoute("/_site/loja/$slug")({
  head: () => ({ meta: [{ title: "Loja — Café, Música e Cristo" }] }),
  component: Produto,
});

function Produto() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => getRowBySlug("products", slug),
  });
  const [photo, setPhoto] = useState(0);

  useEffect(() => {
    if (p) document.title = `${String(p["name"])} — Café, Música e Cristo`;
  }, [p]);

  if (isLoading) return <p className="py-24 text-center text-[var(--text-muted)]">Carregando…</p>;
  if (!p) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-extrabold">Produto não encontrado</h1>
        <Link to="/loja" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Voltar para a loja
        </Link>
      </div>
    );
  }

  const images = (p["image_paths"] as string[] | null) ?? [];
  const buy = p["buy_url"] as string | null;
  const stock = p["stock"] as number | null;

  return (
    <div className="px-4 py-6 sm:px-8">
      <Link to="/loja" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">
        <ArrowLeft size={16} /> Loja
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div>
          <Cover
            src={fileUrl("covers", images[photo] ?? null)}
            alt={String(p["name"])}
            className="aspect-square w-full rounded-2xl"
          />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setPhoto(i)}
                  className={`shrink-0 overflow-hidden rounded-lg ring-2 ${i === photo ? "ring-[var(--brand)]" : "ring-transparent"}`}
                >
                  <img src={fileUrl("covers", img) ?? ""} alt="" className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{String(p["name"])}</h1>
          <p className="mt-3 text-3xl font-extrabold text-[var(--brand)]">
            {formatPrice(p["price_cents"] as number | null)}
          </p>
          {stock != null && (
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {stock > 0 ? `${stock} em estoque` : "Esgotado no momento"}
            </p>
          )}
          {buy && (stock == null || stock > 0) && (
            <a
              href={buy}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-8 py-3.5 font-bold text-[var(--brand-ink)] transition hover:scale-[1.03]"
            >
              <ShoppingCart size={18} /> Comprar
            </a>
          )}
          <div className="mt-8">
            <Prose text={p["description"] as string | null} />
          </div>
        </div>
      </div>
    </div>
  );
}
