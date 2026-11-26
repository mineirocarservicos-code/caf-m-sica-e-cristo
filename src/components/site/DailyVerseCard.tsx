import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Download, Loader2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { getDailyVerse, todayKey, verseText, type DailyVerse } from "@/lib/dailyVerse";
import { fileUrl } from "@/lib/db";
import { downloadBlob, renderVerseImage, shareImage, themeFor } from "@/lib/verseImage";
import { CoffeeHeart } from "./Decor";

export function dateLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
}

export function useDailyVerse() {
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => setKey(todayKey()), []);
  return useQuery({
    queryKey: ["daily-verse", key],
    queryFn: () => getDailyVerse(key!),
    enabled: !!key,
    staleTime: 1000 * 60 * 30,
  });
}

/** Botões de baixar e compartilhar a imagem do versículo. */
export function VerseImageActions({ data, compact = false }: { data: DailyVerse; compact?: boolean }) {
  const [busy, setBusy] = useState<"share" | "download" | null>(null);
  const make = () =>
    renderVerseImage({
      verse: verseText(data.verses),
      reference: data.verseRef,
      dateLabel: dateLabel(data.dateKey),
      theme: themeFor(data.dateKey),
      background: fileUrl("covers", data.coverPath),
      siteHost: window.location.host,
    });
  const filename = `versiculo-${data.dateKey}.png`;
  const url = `${window.location.origin}/versiculo-do-dia`;

  const btn = compact
    ? "flex h-10 w-10 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur transition hover:bg-black/40"
    : "inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold transition hover:scale-[1.03]";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Compartilhar imagem"
        title="Compartilhar imagem"
        disabled={!!busy}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          setBusy("share");
          try {
            await shareImage(await make(), filename, `${verseText(data.verses)} — ${data.verseRef}`, url);
          } finally {
            setBusy(null);
          }
        }}
        className={compact ? btn : `${btn} bg-[var(--brand)] text-[var(--brand-ink)]`}
      >
        {busy === "share" ? <Loader2 size={18} className="animate-spin" /> : <Share2 size={18} />}
        {!compact && "Compartilhar"}
      </button>
      <button
        type="button"
        aria-label="Baixar imagem"
        title="Baixar imagem"
        disabled={!!busy}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          setBusy("download");
          try {
            downloadBlob(await make(), filename);
          } finally {
            setBusy(null);
          }
        }}
        className={compact ? btn : `${btn} border border-white/30 text-[var(--text)] hover:border-white`}
      >
        {busy === "download" ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
        {!compact && "Baixar imagem"}
      </button>
    </div>
  );
}

/** Card do versículo do dia na página inicial. */
export function DailyVerseCard() {
  const { data, isLoading } = useDailyVerse();
  if (isLoading || !data) {
    return <div className="h-64 animate-pulse rounded-2xl bg-[var(--surface-2)]" />;
  }
  const theme = themeFor(data.dateKey);
  const bg = fileUrl("covers", data.coverPath);
  const text = verseText(data.verses);

  return (
    <Link
      to="/versiculo-do-dia"
      className="group relative block overflow-hidden rounded-2xl p-6 text-white shadow-xl sm:p-8"
      style={{ background: `linear-gradient(160deg, ${theme.from} 0%, ${theme.via} 55%, ${theme.to} 100%)` }}
    >
      {bg && (
        <>
          <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 to-black/75" />
        </>
      )}
      {/* luz e cruz */}
      <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,240,210,0.35),transparent_70%)]" />
      <div className="pointer-events-none absolute right-10 top-4 h-[85%] w-6 rotate-2 rounded bg-white/[0.07]" />
      <div className="pointer-events-none absolute right-0 top-[22%] h-5 w-36 rotate-2 rounded bg-white/[0.07]" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#1c120b]"
              style={{ backgroundColor: theme.accent }}
            >
              <CoffeeHeart size={22} filled />
            </span>
            <div>
              <p className="text-sm font-extrabold">Café, Música e Cristo</p>
              <p className="text-xs uppercase tracking-widest text-white/70">
                Versículo do dia · {dateLabel(data.dateKey)}
              </p>
            </div>
          </div>
          <VerseImageActions data={data} compact />
        </div>

        <p className="mt-6 line-clamp-6 text-xl font-bold leading-snug sm:text-2xl">“{text}”</p>
        <p className="mt-3 font-bold" style={{ color: theme.accent }}>
          {data.verseRef}
        </p>
        {data.message && <p className="mt-4 line-clamp-3 max-w-2xl text-white/85">{data.message}</p>}

        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur transition group-hover:bg-white/25">
          <BookOpen size={16} /> Ler a passagem completa <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
