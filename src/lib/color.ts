import { useEffect, useState } from "react";

/** Cor padrão dos cabeçalhos (marrom café). */
export const DEFAULT_TINT = "rgb(110, 72, 40)";

const cache = new Map<string, string>();

/**
 * Pega a cor predominante da capa (como o Spotify faz no topo das páginas).
 * Se a imagem não permitir a leitura, usa o marrom café.
 */
export function useDominantColor(src: string | null | undefined): string {
  const [color, setColor] = useState<string>(() => (src && cache.get(src)) || DEFAULT_TINT);

  useEffect(() => {
    if (!src) {
      setColor(DEFAULT_TINT);
      return;
    }
    const cached = cache.get(src);
    if (cached) {
      setColor(cached);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let i = 0; i < data.length; i += 4) {
          const pr = data[i] ?? 0;
          const pg = data[i + 1] ?? 0;
          const pb = data[i + 2] ?? 0;
          const max = Math.max(pr, pg, pb);
          const min = Math.min(pr, pg, pb);
          // ignora pixels quase brancos/pretos e muito cinzentos
          if (max < 30 || min > 225) continue;
          const weight = 1 + (max - min) / 64;
          r += pr * weight;
          g += pg * weight;
          b += pb * weight;
          n += weight;
        }
        if (n === 0) return;
        // escurece um pouco para o texto claro continuar legível
        const k = 0.72;
        const result = `rgb(${Math.round((r / n) * k)}, ${Math.round((g / n) * k)}, ${Math.round((b / n) * k)})`;
        cache.set(src, result);
        if (!cancelled) setColor(result);
      } catch {
        /* imagem sem permissão de leitura: mantém a cor padrão */
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return color;
}
