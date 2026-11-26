import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Info, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { Banner } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { BrushCross, CoffeeCup, MusicNote } from "./Decor";

/** Banner padrão, usado enquanto nenhum banner for cadastrado no painel. */
function DefaultHero({ onListen }: { onListen: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[radial-gradient(120%_120%_at_0%_0%,oklch(0.5_0.09_60)_0%,oklch(0.3_0.05_50)_45%,oklch(0.17_0.01_50)_100%)] px-6 py-10 sm:px-10 sm:py-14">
      <BrushCross className="pointer-events-none absolute -right-6 -top-6 h-[130%] text-white/[0.07] sm:right-10" />
      <MusicNote className="pointer-events-none absolute right-[38%] top-6 h-10 text-white/15" />
      <MusicNote className="pointer-events-none absolute bottom-8 right-[22%] h-14 text-white/10" />
      <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
            Livro · Músicas · Histórias
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-[var(--text)] sm:text-6xl">
            Café, Música
            <br />e Cristo
          </h1>
          <p className="mt-4 text-lg text-[var(--text)]/90 sm:text-xl">
            Para ler, ouvir e se apaixonar... <span className="font-hand text-2xl text-[var(--brand)] sm:text-3xl">por Jesus.</span>
          </p>
          <p className="mt-2 max-w-md text-[var(--text-muted)]">
            Pegue seu café, faça uma pausa e tenha um momento a sós com Deus.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onListen}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-7 py-3.5 font-bold text-[var(--brand-ink)] shadow-lg transition hover:scale-[1.03] hover:bg-[var(--brand-strong)] active:scale-95"
            >
              <Play size={18} fill="currentColor" /> Ouvir agora
            </button>
            <Link
              to="/sobre"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-bold text-[var(--text)] transition hover:border-white hover:bg-white/5"
            >
              <Info size={18} /> Conheça o projeto
            </Link>
          </div>
        </div>
        <div className="relative hidden h-56 w-56 items-center justify-center md:flex">
          <div className="absolute inset-0 rounded-full bg-[var(--brand)]/20 blur-3xl" />
          <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-[var(--text)] text-[var(--coffee)] shadow-2xl">
            <CoffeeCup className="h-28 w-28" />
          </div>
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
    if (/^https?:\/\//.test(banner.link_url)) window.open(banner.link_url, "_blank", "noopener");
    else void navigate({ href: banner.link_url });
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
        {banner.link_url && (
          <button
            type="button"
            onClick={go}
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--brand)] px-7 py-3 font-bold text-[var(--brand-ink)] transition hover:scale-[1.03] hover:bg-[var(--brand-strong)]"
          >
            {banner.button_label || "Saiba mais"}
          </button>
        )}
      </div>
    </div>
  );
}

/** Banner de capa da página inicial (carrossel quando há mais de um). */
export function HeroBanner({ banners, onListen }: { banners: Banner[]; onListen: () => void }) {
  const [index, setIndex] = useState(0);
  const total = banners.length;

  useEffect(() => {
    if (total < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % total), 7000);
    return () => clearInterval(t);
  }, [total]);

  if (total === 0) return <DefaultHero onListen={onListen} />;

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
                className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
