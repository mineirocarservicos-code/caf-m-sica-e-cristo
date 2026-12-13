import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { getDailyVerse, getVerseOption, verseText } from "@/lib/dailyVerse";
import { Q_H, Q_W, drawQuoteFrame, prepareQuote, type QuotePrepared, type QuoteScene } from "@/lib/quoteVideo";

// Página técnica usada pelo robô do GitHub para desenhar os quadros do vídeo automático
// com o MESMO desenho do Estúdio. Não aparece em menu nenhum.
export const Route = createFileRoute("/estudio-render")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: RenderPage,
});

declare global {
  interface Window {
    cmcReady?: boolean;
    cmcVerse?: (key: string) => Promise<{ text: string; ref: string; kicker: string }>;
    cmcRef?: (ref: string) => Promise<{ text: string; ref: string }>;
    cmcPrepare?: (scene: QuoteScene) => Promise<number>;
    cmcFrame?: (i: number) => string;
    cmcLayer?: () => string;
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
      return { text: verseText(v.verses), ref: v.verseRef, kicker: "Versículo do dia" };
    };
    // versículo escolhido pela referência (banco de posts automáticos), com a Bíblia do site
    window.cmcRef = async (ref) => {
      const v = await getVerseOption({ ref });
      return { text: verseText(v.verses), ref: v.verseRef };
    };
    window.cmcPrepare = async (scene) => {
      prepared = await prepareQuote(scene);
      return prepared.rich.length;
    };
    window.cmcFrame = (i) => {
      const ctx = cv.getContext("2d");
      if (!ctx || !prepared) throw new Error("não preparado");
      drawQuoteFrame(ctx, prepared, i / 24, i);
      return cv.toDataURL("image/jpeg", 0.92).split(",")[1] ?? "";
    };
    // só os textos, com fundo transparente (PNG), para colocar por cima de uma foto
    window.cmcLayer = () => {
      const ctx = cv.getContext("2d");
      if (!ctx || !prepared) throw new Error("não preparado");
      const p = { ...prepared, bg: null, pal: { ...prepared.pal, bgFallback: "rgba(0,0,0,0)" } } as QuotePrepared;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      drawQuoteFrame(ctx, p, 0, 0);
      return cv.toDataURL("image/png").split(",")[1] ?? "";
    };
    window.cmcReady = true;
  }, []);
  return <p style={{ fontFamily: "Inter, sans-serif" }}>Estúdio · página técnica</p>;
}
