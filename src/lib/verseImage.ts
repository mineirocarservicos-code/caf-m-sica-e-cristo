// Gera a imagem do versículo do dia (1080 × 1350, formato de post) para baixar
// ou compartilhar no celular. Desenhada no próprio navegador, sem serviço externo.

export type VerseTheme = { from: string; via: string; to: string; accent: string; name: string };

export const VERSE_THEMES: VerseTheme[] = [
  { name: "café", from: "#7a4a24", via: "#3d2414", to: "#140c07", accent: "#e8b06a" },
  { name: "amanhecer", from: "#e0924a", via: "#8a3f2c", to: "#2a1210", accent: "#ffd9a0" },
  { name: "noite", from: "#2f4a6b", via: "#1a2638", to: "#0b1018", accent: "#f0c98a" },
  { name: "oliveira", from: "#5c6b3a", via: "#2f361f", to: "#12150c", accent: "#f2d38c" },
  { name: "vinho", from: "#7a2e3a", via: "#3f1620", to: "#16070b", accent: "#f4c48a" },
];

export function themeFor(dateKey: string): VerseTheme {
  const n = dateKey.split("-").reduce((a, p) => a + Number(p), 0);
  return VERSE_THEMES[n % VERSE_THEMES.length]!;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawCup(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const heart = new Path2D(
    "M10.5 2.6c-.9-.9-2.4-.8-3 .3-.5.9-.2 1.9.5 2.6L10.5 8l2.5-2.5c.7-.7 1-1.7.5-2.6-.6-1.1-2.1-1.2-3-.3Z",
  );
  ctx.fill(heart);
  ctx.stroke(new Path2D("M3.5 10.5h14v4.5a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-4.5Z"));
  ctx.stroke(new Path2D("M17.5 12h1.25a2.25 2.25 0 0 1 0 4.5H17"));
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number, theme: VerseTheme) {
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, theme.from);
  g.addColorStop(0.55, theme.via);
  g.addColorStop(1, theme.to);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // luz suave no alto
  const r = ctx.createRadialGradient(W * 0.25, H * 0.12, 10, W * 0.25, H * 0.12, W * 0.9);
  r.addColorStop(0, "rgba(255,240,210,0.28)");
  r.addColorStop(1, "rgba(255,240,210,0)");
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, W, H);

  // cruz em pincelada
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = "#ffffff";
  ctx.translate(W * 0.78, H * 0.08);
  ctx.rotate(0.03);
  ctx.fillRect(-18, 0, 36, H * 0.62);
  ctx.fillRect(-W * 0.2, H * 0.14, W * 0.4, 32);
  ctx.restore();

  // onda sonora no rodapé
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = theme.accent;
  const bars = 54;
  const bw = W / bars;
  for (let i = 0; i < bars; i++) {
    const h = 20 + 90 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
    ctx.fillRect(i * bw + bw * 0.2, H - h, bw * 0.6, h);
  }
  ctx.restore();
}

export async function renderVerseImage(opts: {
  verse: string;
  reference: string;
  dateLabel: string;
  theme: VerseTheme;
  background?: string | null;
  siteHost: string;
}): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  try {
    await document.fonts.ready;
  } catch {
    /* segue com a fonte padrão */
  }

  drawBackground(ctx, W, H, opts.theme);
  if (opts.background) {
    const img = await loadImage(opts.background);
    if (img) {
      const scale = Math.max(W / img.width, H / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, "rgba(0,0,0,0.45)");
      shade.addColorStop(1, "rgba(0,0,0,0.75)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    }
  }

  const PAD = 96;
  // cabeçalho: logo
  ctx.fillStyle = opts.theme.accent;
  ctx.beginPath();
  ctx.arc(PAD + 34, PAD + 34, 34, 0, Math.PI * 2);
  ctx.fill();
  drawCup(ctx, PAD + 12, PAD + 10, 46, "#1c120b");
  ctx.fillStyle = "#fbf6ee";
  ctx.font = "800 34px Inter, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("Café, Música e Cristo", PAD + 86, PAD + 26);
  ctx.fillStyle = "rgba(251,246,238,0.7)";
  ctx.font = "500 24px Inter, sans-serif";
  ctx.fillText(`Versículo do dia · ${opts.dateLabel}`, PAD + 86, PAD + 62);

  // versículo
  const maxW = W - PAD * 2;
  let size = 64;
  let lines: string[] = [];
  const quote = `“${opts.verse}”`;
  for (; size >= 36; size -= 2) {
    ctx.font = `700 ${size}px Inter, sans-serif`;
    lines = wrap(ctx, quote, maxW);
    if (lines.length * size * 1.3 <= H * 0.52) break;
  }
  const lineH = size * 1.3;
  const blockH = lines.length * lineH;
  let y = H * 0.5 - blockH / 2 + 20;
  ctx.fillStyle = "#fffaf2";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 18;
  for (const l of lines) {
    ctx.fillText(l, PAD, y);
    y += lineH;
  }
  ctx.shadowBlur = 0;

  // referência
  ctx.fillStyle = opts.theme.accent;
  ctx.fillRect(PAD, y + 28, 64, 6);
  ctx.font = "700 40px Inter, sans-serif";
  ctx.fillText(opts.reference, PAD, y + 54);

  // rodapé
  ctx.fillStyle = "rgba(251,246,238,0.75)";
  ctx.font = "500 26px Inter, sans-serif";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(opts.siteHost, PAD, H - PAD - 60);
  ctx.font = "400 30px 'Gochi Hand', cursive";
  ctx.fillText("Para ler, ouvir e se apaixonar... por Jesus.", PAD, H - PAD - 18);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao gerar imagem"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

/** Compartilha a imagem (WhatsApp, Instagram…). Sem suporte, baixa o arquivo. */
export async function shareImage(blob: Blob, filename: string, text: string, url: string) {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text: `${text}\n${url}` });
      return "shared" as const;
    } catch {
      return "cancelled" as const;
    }
  }
  downloadBlob(blob, filename);
  return "downloaded" as const;
}
