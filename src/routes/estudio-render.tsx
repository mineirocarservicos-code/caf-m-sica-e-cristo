import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { dateLabel } from "@/components/site/DailyVerseCard";
import { getDailyVerse, verseText } from "@/lib/dailyVerse";
import { Q_H, Q_W, dayBadge, drawQuoteFrame, prepareQuote, type QuotePrepared, type QuoteScene } from "@/lib/quoteVideo";

// Página técnica usada pelo robô do GitHub para desenhar os quadros do vídeo automático
// com o MESMO desenho do Estúdio. Não aparece em menu nenhum.
export const Route = createFileRoute("/estudio-render")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: RenderPage,
});

declare global {
  interface Window {
    cmcReady?: boolean;
    cmcVerse?: (key: string) => Promise<{ text: string; ref: string; kicker: string; badge: string }>;
    cmcPrepare?: (scene: QuoteScene) => Promise<number>;
    cmcFrame?: (i: number) => string;
  }
}

function RenderPage() {
  useEffect(() => {
    let prepared: QuotePrepared | null = null;
    const cv = document.createElement("canvas");
    cv.width = Q_W;
    cv.height = Q_H;
    window.cmcVerse = async (key) => {
      const v = await getDailyVerse(key);
      return { text: verseText(v.verses), ref: v.verseRef, kicker: `Versículo do dia · ${dateLabel(v.dateKey)}`, badge: dayBadge(v.dateKey) };
    };
    window.cmcPrepare = async (scene) => {
      prepared = await prepareQuote(scene);
      return prepared.lines.length;
    };
    window.cmcFrame = (i) => {
      const ctx = cv.getContext("2d");
      if (!ctx || !prepared) throw new Error("não preparado");
      drawQuoteFrame(ctx, prepared, i / 24, i);
      return cv.toDataURL("image/jpeg", 0.92).split(",")[1] ?? "";
    };
    window.cmcReady = true;
  }, []);
  return <p style={{ fontFamily: "Inter, sans-serif" }}>Estúdio · página técnica</p>;
}
