import { useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { Banner } from "@/lib/api";
import { useSiteSettings } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { Vinyl } from "./Decor";

/** Banner padrão (marca), usado enquanto nenhum banner for cadastrado no painel. */
function DefaultHero() {
  const settings = useSiteSettings();
  const isDefaultTitle = settings.hero_title === "Café, Música e Cristo";
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[radial-gradient(120%_120%_at_0%_0%,oklch(0.46_0.08_60)_0%,oklch(0.28_0.045_50)_48%,oklch(0.17_0.01_50)_100%)] px-6 py-8 sm:px-10 sm:py-12">
      {/* celular: disco girando no canto de cima */}
      <Vinyl spinning className="pointer-events-none absolute -right-12 -top-16 w-36 opacity-60 md:hidden" />
      <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div className="min-w-0 max-w-xl">
          <p className="kicker">Ouça. Leia. Adore.</p>
          <h1 className="mt-3 text-[clamp(1.85rem,7.2vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-[var(--text)]">
            {isDefaultTitle ? (
              <span className="whitespace-nowrap">
                Café, Música <span className="text-[var(--brand)]">e</span> Cristo
              </span>
            ) : (
              settings.hero_title
            )}
          </h1>
          <p className="mt-3 text-lg font-semibold text-[var(--text)]/90 sm:text-xl">{settings.hero_tagline}</p>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[var(--text-muted)] sm:text-base">
            {settings.hero_subtitle}
          </p>
        </div>

        {/* disco de vinil (só em telas maiores) */}
        <div className="relative mx-auto hidden h-60 w-60 md:block lg:h-64 lg:w-64">
          <div className="absolute inset-0 rounded-full bg-[var(--brand)]/20 blur-3xl" />
          <Vinyl spinning className="absolute inset-0" />
        </div>
      </div>
    </div>
  );
}

function BannerSlide({ banner }: { banner: Banner }) {
  const navigate = useNavigate();
  const image = fileUrl("covers", banner.image_path);
  const go = () => {
    if (!banner.link_url) return;
    if (banner.link_url.startsWith("http://") || banner.link_url.startsWith("https://")) window.open(banner.link_url, "_blank", "noopener");
    else void navigate({ href: banner.link_url });
  };
  const buy = () => {
    void navigate({ href: "/comprar-livro" });
  };
  return (
    <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl bg-[var(--surface-3)] sm:min-h-[340px]">
      {image && (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
      <div className="relative flex h-full min-h-[260px] max-w-xl flex-col justify-end p-6 sm:min-h-[340px] sm:p-10">
        <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          {banner.title}
        </h2>
        {banner.subtitle && <p className="mt-3 text-base text-white/85 sm:text-lg">{banner.subtitle}</p>}
        <div className="mt-6 flex w-fit flex-col items-start gap-3">
          {banner.link_url && (
            <button
              type="button"
              onClick={go}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--brand)] px-7 py-3 font-bold text-[var(--brand-ink)] transition hover:scale-[1.03] hover:bg-[var(--brand-strong)]"
            >
              {banner.button_label || "Folhear o livro"}
            </button>
          )}
          <button
            type="button"
            onClick={buy}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/80 bg-black/25 px-7 py-3 font-bold text-white transition hover:scale-[1.03] hover:bg-black/45"
          >
            Comprar o livro
          </button>
        </div>
      </div>
    </div>
  );
}

/** Banner de capa da página inicial (carrossel quando há mais de um). */
export function HeroBanner({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const total = banners.length;

  useEffect(() => {
    if (total < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % total), 7000);
    return () => clearInterval(t);
  }, [total]);

  if (total === 0) return <DefaultHero />;

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {banners.map((b) => (
            <div key={b.id} className="w-full shrink-0">
              <BannerSlide banner={b} />
            </div>
          ))}
        </div>
      </div>
      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Banner anterior"
            onClick={() => setIndex((i) => (i - 1 + total) % total)}
            className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 sm:block"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Próximo banner"
            onClick={() => setIndex((i) => (i + 1) % total)}
            className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 sm:block"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-4 right-6 flex gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Banner ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-[var(--on)]/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
