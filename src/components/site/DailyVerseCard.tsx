import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Download, Headphones, Loader2, Music2 } from "lucide-react";
import { useEffect, useState } from "react";
import { getDailyVerse, todayKey, verseText, type DailyVerse } from "@/lib/dailyVerse";
import { useSiteSettings } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { downloadBlob, renderVerseImage } from "@/lib/verseImage";
import { CoffeeCup } from "./Decor";
import { ShareButton, type SharePayload } from "./ShareSheet";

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

/** Dados para compartilhar/baixar a imagem do versículo. */
export function useVerseShare(data: DailyVerse | undefined): SharePayload | null {
  const settings = useSiteSettings();
  if (!data) return null;
  const origin = settings.site_url || (typeof window !== "undefined" ? window.location.origin : "");
  const text = verseText(data.verses);
  return {
    title: `Versículo do dia — ${data.verseRef}`,
    text: `“${text}” — ${data.verseRef}\n\n☕ Versículo do dia · Café, Música e Cristo`,
    url: `${origin.replace(/\/$/, "")}/versiculo-do-dia`,
    imageName: `versiculo-do-dia-${data.dateKey}.png`,
    getImage: () =>
      renderVerseImage({
        verse: text,
        reference: data.verseRef,
        dateLabel: dateLabel(data.dateKey),
        background: fileUrl("covers", data.coverPath),
        siteUrl: settings.site_url || null,
      }),
  };
}

/** Botões grandes de compartilhar e baixar (página do versículo). */
export function VerseImageActions({ data }: { data: DailyVerse }) {
  const payload = useVerseShare(data);
  const [busy, setBusy] = useState(false);
  if (!payload) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ShareButton
        payload={payload}
        label="Compartilhar"
        className="inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-5 py-3 font-bold text-[var(--brand-ink)] transition hover:scale-[1.03]"
      />
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            downloadBlob(await payload.getImage!(), payload.imageName!);
          } finally {
            setBusy(false);
          }
        }}
        className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 font-bold text-[var(--text)] transition hover:border-white"
      >
        {busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} Baixar imagem
      </button>
    </div>
  );
}

/** Logo do site (fone + notinha) no tamanho do card. */
function MiniLogo() {
  return (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
      <Headphones size={22} strokeWidth={2.4} />
      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)]">
        <Music2 size={10} strokeWidth={3} />
      </span>
    </span>
  );
}

/** Card do versículo do dia (página inicial e topo da página do versículo). */
export function DailyVerseCard({ linkToPage = true }: { linkToPage?: boolean }) {
  const { data, isLoading } = useDailyVerse();
  const payload = useVerseShare(data);
  const navigate = useNavigate();

  if (isLoading || !data || !payload) {
    return <div className="h-72 animate-pulse rounded-2xl bg-[var(--surface-2)]" />;
  }
  const bg = fileUrl("covers", data.coverPath);
  const text = verseText(data.verses);
  const open = () => linkToPage && void navigate({ to: "/versiculo-do-dia" });

  return (
    <article
      onClick={open}
      className={`relative overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#2a1a10_0%,#120d0a_70%)] p-6 text-[var(--text)] shadow-xl ring-1 ring-white/5 sm:p-8 ${linkToPage ? "cursor-pointer" : ""}`}
    >
      {bg && (
        <>
          <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#120d0a]/50 to-[#120d0a]/90" />
        </>
      )}
      <div className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(227,168,92,0.32),transparent_70%)]" />
      <CoffeeCup className="pointer-events-none absolute -bottom-3 right-4 h-28 w-28 text-[var(--brand)] opacity-90 sm:right-8 sm:h-36 sm:w-36" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <MiniLogo />
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[15px] font-extrabold tracking-tight">
                Café, Música <span className="text-[var(--brand)]">e</span> Cristo
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand)]">
                Versículo do dia · {dateLabel(data.dateKey)}
              </p>
            </div>
          </div>
          <ShareButton
            payload={payload}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[var(--text)] transition hover:bg-white/20"
          />
        </div>

        <p className="mt-6 font-extrabold leading-none text-[var(--brand)] text-6xl" aria-hidden="true">
          “
        </p>
        <p className="-mt-6 line-clamp-6 max-w-2xl pr-2 text-xl font-bold leading-snug sm:text-2xl">{text}</p>
        <div className="mt-4 flex items-center gap-3">
          <span className="h-1 w-10 rounded bg-[var(--brand)]" />
          <p className="font-extrabold text-[var(--brand)]">{data.verseRef}</p>
        </div>
        {data.message && (
          <p className="mt-4 line-clamp-3 max-w-xl pr-24 text-[var(--text)]/80 sm:pr-40">{data.message}</p>
        )}

        {linkToPage && (
          <Link
            to="/versiculo-do-dia"
            onClick={(e) => e.stopPropagation()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[var(--brand-ink)] transition hover:scale-[1.03]"
          >
            Ler a mensagem completa <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </article>
  );
}
