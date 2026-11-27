// Gera a imagem do versículo do dia (1080 × 1350, formato de post) para baixar
// ou compartilhar no celular, com a identidade visual do Café, Música e Cristo:
// fundo café escuro, caramelo, creme, fonte Inter, logo do fone e a xícara.

const COLORS = {
  bg: "#120d0a",
  bg2: "#2a1a10",
  brand: "#e3a85c", // caramelo
  brandInk: "#24160c",
  cream: "#f4f0e8",
  muted: "rgba(244,240,232,0.62)",
  coffee: "#4e2f18",
};

// Ícones (mesmos desenhos do site)
const CUP_STEAM = "M58 8c-6 8 6 12 0 22M70 4c-7 10 7 14 0 26M46 14c-4 6 4 9 0 16";
const CUP_BODY = "M18 46h76c0 28-14 52-38 52S18 74 18 46Z";
const CUP_HANDLE = "M92 56c14-4 22 4 18 14-4 10-16 12-24 8";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load("800 48px Inter"),
      document.fonts.load("700 48px Inter"),
      document.fonts.load("500 24px Inter"),
      document.fonts.load("400 40px 'Gochi Hand'"),
    ]);
    await document.fonts.ready;
  } catch {
    /* segue com a fonte padrão */
  }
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

/** Logo do site: círculo caramelo com a xícara de café ouvindo música (fone). */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, d: number) {
  const r = d / 2;
  ctx.save();
  ctx.fillStyle = COLORS.brand;
  ctx.beginPath();
  ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
  ctx.fill();
  const s = (d * 0.86) / 120;
  ctx.translate(x + r - 60 * s, y + r - 60 * s);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // fumacinha
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 3.2;
  ctx.stroke(new Path2D("M54 36c-4 5 4 8 0 14M64 33c-4 6 4 9 0 16"));
  ctx.globalAlpha = 1;
  // arco do fone
  ctx.strokeStyle = COLORS.brandInk;
  ctx.lineWidth = 7;
  ctx.stroke(new Path2D("M20 70V58a40 40 0 0 1 80 0v12"));
  // xícara + café
  ctx.fillStyle = COLORS.cream;
  ctx.fill(new Path2D("M26 58h62c0 24-12 42-31 42S26 82 26 58Z"));
  ctx.fillStyle = COLORS.coffee;
  ctx.beginPath();
  ctx.ellipse(57, 58, 31, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 5;
  ctx.stroke(new Path2D("M86 66c11-3 17 3 14 11-3 8-12 9-18 6"));
  // conchas do fone
  ctx.fillStyle = COLORS.brandInk;
  ctx.fill(new Path2D("M18 62h3a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7V69a7 7 0 0 1 7-7Z"));
  ctx.fill(new Path2D("M99 62h3a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7V69a7 7 0 0 1 7-7Z"));
  // coraçãozinho
  ctx.fillStyle = COLORS.brand;
  ctx.fill(new Path2D("M57 88c-1.2-1.6-6.5-4.4-6.5-8a3.4 3.4 0 0 1 6.5-1.6A3.4 3.4 0 0 1 63.5 80c0 3.6-5.3 6.4-6.5 8Z"));
  ctx.restore();
}

/** Nome "Café, Música e Cristo" com o "e" em caramelo. */
function drawWordmark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.font = `800 ${size}px Inter, sans-serif`;
  ctx.textBaseline = "middle";
  const a = "Café, Música ";
  const b = "e";
  const c = " Cristo";
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(a, x, y);
  let cx = x + ctx.measureText(a).width;
  ctx.fillStyle = COLORS.brand;
  ctx.fillText(b, cx, y);
  cx += ctx.measureText(b).width;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(c, cx, y);
  ctx.restore();
}

/** A xícara de café do livro (com fumacinha). */
function drawCup(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  const s = width / 120;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = COLORS.cream;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 3;
  ctx.stroke(new Path2D(CUP_STEAM));
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.cream;
  ctx.fill(new Path2D(CUP_BODY));
  ctx.strokeStyle = COLORS.brand;
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D(CUP_BODY));
  ctx.fillStyle = COLORS.coffee;
  ctx.beginPath();
  ctx.ellipse(56, 46, 38, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 6;
  ctx.stroke(new Path2D(CUP_HANDLE));
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, COLORS.bg2);
  g.addColorStop(0.55, COLORS.bg);
  g.addColorStop(1, COLORS.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // brilho caramelo no alto
  const r = ctx.createRadialGradient(W * 0.15, H * 0.05, 10, W * 0.15, H * 0.05, W * 0.95);
  r.addColorStop(0, "rgba(227,168,92,0.30)");
  r.addColorStop(1, "rgba(227,168,92,0)");
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, W, H);

  // cruz suave
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = COLORS.cream;
  ctx.fillRect(W * 0.82 - 14, H * 0.1, 28, H * 0.5);
  ctx.fillRect(W * 0.82 - 120, H * 0.22, 240, 26);
  ctx.restore();
}

export async function renderVerseImage(opts: {
  verse: string;
  reference: string;
  dateLabel: string;
  background?: string | null;
  /** Endereço oficial (só aparece se houver domínio próprio configurado). */
  siteUrl?: string | null;
}): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();

  drawBackground(ctx, W, H);
  if (opts.background) {
    const img = await loadImage(opts.background);
    if (img) {
      const scale = Math.max(W / img.width, H / img.height);
      ctx.globalAlpha = 0.35;
      ctx.drawImage(img, (W - img.width * scale) / 2, (H - img.height * scale) / 2, img.width * scale, img.height * scale);
      ctx.globalAlpha = 1;
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, "rgba(18,13,10,0.55)");
      shade.addColorStop(1, "rgba(18,13,10,0.92)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    }
  }

  const PAD = 96;

  // Cabeçalho: logo + nome + selo
  drawLogo(ctx, PAD, PAD, 84);
  drawWordmark(ctx, PAD + 108, PAD + 30, 40);
  ctx.fillStyle = COLORS.brand;
  ctx.font = "700 22px Inter, sans-serif";
  ctx.textBaseline = "middle";
  const label = `VERSÍCULO DO DIA  ·  ${opts.dateLabel.toUpperCase()}`;
  let lx = PAD + 108;
  for (const ch of label) {
    ctx.fillText(ch, lx, PAD + 68);
    lx += ctx.measureText(ch).width + 2.2; // espaçamento entre letras
  }

  // Aspas grandes
  ctx.fillStyle = COLORS.brand;
  ctx.font = "800 220px Inter, sans-serif";
  ctx.textBaseline = "alphabetic";
  ctx.globalAlpha = 0.9;
  ctx.fillText("“", PAD - 12, 430);
  ctx.globalAlpha = 1;

  // Versículo (tamanho automático)
  const maxW = W - PAD * 2;
  const top = 400;
  const maxH = 520;
  let size = 66;
  let lines: string[] = [];
  for (; size >= 34; size -= 2) {
    ctx.font = `700 ${size}px Inter, sans-serif`;
    lines = wrap(ctx, opts.verse, maxW);
    if (lines.length * size * 1.28 <= maxH) break;
  }
  const lineH = size * 1.28;
  ctx.fillStyle = COLORS.cream;
  ctx.textBaseline = "top";
  let y = top;
  for (const l of lines) {
    ctx.fillText(l, PAD, y);
    y += lineH;
  }

  // Referência
  y += 30;
  ctx.fillStyle = COLORS.brand;
  ctx.fillRect(PAD, y, 72, 6);
  ctx.font = "800 42px Inter, sans-serif";
  ctx.fillText(opts.reference, PAD, y + 26);

  // Rodapé: xícara + lema
  const cupW = 150;
  drawCup(ctx, W - PAD - cupW + 10, H - PAD - 140, cupW);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "400 40px 'Gochi Hand', cursive";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Para ler, ouvir e se", PAD, H - PAD - 62);
  ctx.fillText("apaixonar... por Jesus.", PAD, H - PAD - 16);
  if (opts.siteUrl) {
    ctx.fillStyle = COLORS.muted;
    ctx.font = "600 24px Inter, sans-serif";
    ctx.fillText(opts.siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""), PAD, H - PAD - 130);
  }

  // linha fina caramelo no topo do rodapé
  ctx.fillStyle = "rgba(227,168,92,0.25)";
  ctx.fillRect(PAD, H - PAD - 180, W - PAD * 2 - cupW - 20, 2);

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
