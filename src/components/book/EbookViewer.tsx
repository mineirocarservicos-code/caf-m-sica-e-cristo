import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type ReaderCtl = {
  canPrev: boolean;
  canNext: boolean;
  prev: () => void;
  next: () => void;
  first: () => void;
  last: () => void;
  label: string;
};

// Página em branco = fundo claro e quase nada desenhado. Analisa uma miniatura da própria imagem da página.
const blankCache = new Map<string, Promise<boolean>>();

export function isBlankPage(url: string): Promise<boolean> {
  let p = blankCache.get(url);
  if (!p) {
    p = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return true;
        const w = 48;
        const h = 64;
        const bmp = await createImageBitmap(await res.blob(), { resizeWidth: w, resizeHeight: h, resizeQuality: "low" });
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return true;
        ctx.drawImage(bmp, 0, 0, w, h);
        bmp.close();
        const d = ctx.getImageData(0, 0, w, h).data;
        const lum: number[] = [];
        for (let i = 0; i < d.length; i += 4) lum.push(0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!);
        const sorted = [...lum].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
        if (median < 205) return false; // fundo escuro ou colorido: é uma página de verdade
        const marks = lum.filter((v) => Math.abs(v - median) > 40).length;
        return marks <= 30; // sobra só número de página ou um fio
      } catch {
        return true; // só é analisada quando o texto da página já está vazio
      }
    })();
    blankCache.set(url, p);
  }
  return p;
}

/**
 * Leitura como e-book: a página ocupa a tela toda, sem folhear e sem páginas em branco.
 * Toque nas laterais ou arraste para o lado para virar a página.
 */
export function EbookViewer({
  urls,
  skip,
  page,
  onPage,
  onLockedTap,
  onEnd,
  footer,
}: {
  urls: string[];
  /** true = página sem texto: só é pulada se a imagem também estiver em branco */
  skip: boolean[];
  page: number;
  onPage: (p: number) => void;
  onLockedTap?: (() => void) | undefined;
  onEnd?: (() => void) | undefined;
  footer: (ctl: ReaderCtl) => ReactNode;
}) {
  const total = urls.length;
  const [busy, setBusy] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // pré-carrega só a próxima página e já confere se as seguintes estão em branco (a virada fica instantânea)
  useEffect(() => {
    const nxt = urls[page + 1];
    if (nxt) {
      const img = new Image();
      img.src = nxt;
    }
    for (let d = 1; d <= 3; d++) {
      const u = urls[page + d];
      if (u && skip[page + d]) void isBlankPage(u);
    }
  }, [page, urls, skip]);
  const blank = useCallback((i: number) => (skip[i] ? isBlankPage(urls[i]!) : Promise.resolve(false)), [skip, urls]);

  const step = useCallback(
    async (dir: 1 | -1) => {
      if (onLockedTap) return onLockedTap();
      if (busy || !total) return;
      setBusy(true);
      try {
        let i = page + dir;
        while (i >= 0 && i < total && (await blank(i))) i += dir;
        if (i >= total) {
          if (dir === 1 && onEnd) onEnd();
          return;
        }
        if (i < 0) return;
        onPage(i);
      } finally {
        setBusy(false);
      }
    },
    [blank, busy, onEnd, onLockedTap, onPage, page, total],
  );

  const canPrev = page > 0;
  const canNext = page < total - 1;
  const url = urls[Math.min(page, total - 1)];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className="relative min-h-0 flex-1 bg-white"
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) touch.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0];
          const s = touch.current;
          touch.current = null;
          if (!t || !s) return;
          const dx = t.clientX - s.x;
          const dy = t.clientY - s.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) void step(dx < 0 ? 1 : -1);
        }}
      >
        {url && <img src={url} alt={`Página ${page + 1}`} draggable={false} className="absolute inset-0 h-full w-full select-none object-contain" />}
        <button type="button" aria-label="Página anterior" onClick={() => void step(-1)} className="absolute inset-y-0 left-0 w-[22%]" />
        <button type="button" aria-label="Próxima página" onClick={() => void step(1)} className="absolute inset-y-0 right-0 w-[22%]" />
        {busy && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/40">
            <Loader2 className="animate-spin text-[var(--brand)]" size={30} />
          </div>
        )}
      </div>
      {footer({
        canPrev,
        canNext,
        prev: () => void step(-1),
        next: () => void step(1),
        first: () => onPage(0),
        last: () => onPage(total - 1),
        label: `Página ${Math.min(page, total - 1) + 1} de ${total}`,
      })}
    </div>
  );
}
