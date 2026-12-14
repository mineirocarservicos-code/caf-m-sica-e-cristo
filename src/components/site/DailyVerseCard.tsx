import { devotionalShareText, verseShareText } from "@/lib/shareText";
import { makeDevotionalCard } from "@/lib/gameCard";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Headphones, Music2 } from "lucide-react";
import { useEffect, useState } from "react";
import { getDailyVerse, getVerseOfDay, getVerseStudy, todayKey, verseText, type DailyVerse } from "@/lib/dailyVerse";
import { useSiteSettings } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { renderVerseImage } from "@/lib/verseImage";
import { ShareButton, type SharePayload } from "./ShareSheet";

export function dateLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
}

/** Versículo do dia; com `ref` (link compartilhado) abre o estudo daquele versículo. */
export function useDailyVerse(ref?: string) {
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => setKey(todayKey()), []);
  return useQuery({
    queryKey: ["daily-verse", key, ref ?? null],
    queryFn: () => (ref ? getVerseStudy(ref) : getDailyVerse(key!)),
    enabled: !!key,
    staleTime: 1000 * 60 * 30,
  });
}

/** Versículo do dia: uma palavra forte para compartilhar (outra lista, diferente do devocional). */
export function useVerseOfDay(ref?: string) {
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => setKey(todayKey()), []);
  return useQuery({
    queryKey: ["verse-of-day", key, ref ?? null],
    queryFn: () => (ref ? getVerseStudy(ref) : getVerseOfDay(key!)),
    enabled: !!key,
    staleTime: 1000 * 60 * 30,
  });
}

/** Dados para compartilhar/baixar a imagem do versículo. */
export function useVerseShare(data: DailyVerse | undefined, ref?: string): SharePayload | null {
  const settings = useSiteSettings();
  if (!data) return null;
  const origin = settings.site_url || (typeof window !== "undefined" ? window.location.origin : "");
  const text = verseText(data.verses);
  return {
    title: `Versículo do dia — ${data.verseRef}`,
    // a imagem já traz o versículo; na mensagem vai o carinho, o nome e o link
    text: verseShareText(),
    url: `${origin.replace(/\/$/, "")}/versiculo-do-dia${ref ? `?v=${encodeURIComponent(ref)}` : ""}`,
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

/** Dados para compartilhar o devocional do dia: arte convidando a estudar e fazer o quiz. */
export function useDevotionalShare(data: DailyVerse | undefined): SharePayload | null {
  const settings = useSiteSettings();
  if (!data) return null;
  const origin = (settings.site_url || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "");
  const url = `${origin}/devocional-do-dia?quiz=1`;
  return {
    title: `Devocional do dia — ${data.title}`,
    text: devotionalShareText(),
    url,
    imageName: `devocional-do-dia-${data.dateKey}.png`,
    getImage: () => makeDevotionalCard({ title: data.title, verse: verseText(data.verses), reference: data.verseRef, dateLabel: dateLabel(data.dateKey), url }),
  };
}

/** Logo do site (fone + notinha). */
export function MiniLogo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]"
      style={{ width: size, height: size }}
    >
      <Headphones size={size * 0.5} strokeWidth={2.4} />
      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)]">
        <Music2 size={10} strokeWidth={3} />
      </span>
    </span>
  );
}

/** Card do versículo do dia na página inicial. */
export function DailyVerseCard() {
  const { data, isLoading } = useVerseOfDay();
  const payload = useVerseShare(data);
  const navigate = useNavigate();

  if (isLoading || !data || !payload) {
    return <div className="h-60 animate-pulse rounded-2xl bg-[var(--surface-2)]" />;
  }
  const bg = fileUrl("covers", data.coverPath);

  return (
    <article
      onClick={() => void navigate({ to: "/versiculo-do-dia" })}
      className="theme-dark relative cursor-pointer overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#3a2414_0%,#1a110b_60%,#120d0a_100%)] text-[var(--text)] ring-1 ring-[var(--on)]/5 transition hover:ring-[var(--on)]/15"
    >
      {bg && (
        <>
          <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#120d0a]/50 to-[#120d0a]/90" />
        </>
      )}
      <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(227,168,92,0.28),transparent_70%)]" />

      <div className="relative p-5 sm:p-7">
        {/* topo: selo + compartilhar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <MiniLogo size={36} />
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">Versículo do dia</p>
              <p className="text-xs text-[var(--text-muted)]">{dateLabel(data.dateKey)}</p>
            </div>
          </div>
          <ShareButton payload={payload} size={18} className="icon-btn shrink-0" />
        </div>

        {/* título + versículo */}
        <h3 className="mt-5 text-lg font-extrabold leading-snug sm:text-xl">{data.title}</h3>
        <blockquote className="mt-3 border-l-2 border-[var(--brand)] pl-4">
          <p className="line-clamp-4 text-[15px] leading-relaxed text-[var(--text)]/90 sm:text-base">
            “{verseText(data.verses)}”
          </p>
          <footer className="mt-2 text-sm font-bold text-[var(--brand)]">{data.verseRef}</footer>
        </blockquote>

        {/* ação */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--on)]/10 pt-4">
          <span className="text-sm text-[var(--text-muted)]">Uma palavra para levar no coração</span>
          <Link
            to="/versiculo-do-dia"
            onClick={(e) => e.stopPropagation()}
            className="btn btn-primary btn-sm shrink-0"
          >
            Ler <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
