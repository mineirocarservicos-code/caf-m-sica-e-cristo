// Estúdio: vídeo curto (9:16) com uma frase ou versículo em destaque, fundo vintage animado
// (disco de vinil girando com a xícara, raios, poeira, grão de filme) para TikTok e Instagram.
// Tudo é feito no celular; nada vai para servidor.
import { ArrayBufferTarget, Muxer } from "@/vendor/mp4-muxer/index.js";
import { fontsReady, wrap } from "./verseImage";
import { pickAudioCodec, pickVideoCodec, recorderMime, sliceAudio, type AudioCodec, type ClipAudio } from "./songStory";

/** Música de fundo opcional: pedaço já aberto e segundo em que ele começa na música. */
export type QuoteMusic = { audio: ClipAudio; start: number };

export const QUOTE_FPS = 24;
export const QUOTE_SECONDS = 10;
const W = 1080;
const H = 1920;
export const Q_W = 720;
export const Q_H = 1280;
const K = Q_W / W;

export type QuoteStyle = "clean" | "cafe" | "papel" | "vinho";
export const STYLE_LABEL: Record<QuoteStyle, string> = {
  clean: "Clean (claro)",
  cafe: "Café escuro",
  papel: "Papel antigo",
  vinho: "Vinho",
};

type Palette = { bg1: string; bg2: string; text: string; accent: string; rays: string; vignette: string; dust: string };
const PALETTES: Record<QuoteStyle, Palette> = {
  clean: { bg1: "#f8f2e8", bg2: "#eee2cc", text: "#2b1a0f", accent: "#a8601a", rays: "168,96,26", vignette: "150,110,60", dust: "120,80,40" },
  cafe: { bg1: "#2a1a10", bg2: "#120d0a", text: "#f4f0e8", accent: "#e3a85c", rays: "227,168,92", vignette: "10,6,3", dust: "244,226,190" },
  papel: { bg1: "#eadcc0", bg2: "#c9ad7d", text: "#3a2414", accent: "#8a4b1f", rays: "120,70,30", vignette: "70,40,15", dust: "110,70,35" },
  vinho: { bg1: "#4a1c22", bg2: "#1f0a0d", text: "#f6ece4", accent: "#e8b46a", rays: "232,180,106", vignette: "12,3,5", dust: "250,220,190" },
};

export type QuoteScene = {
  text: string;
  reference: string;
  kicker: string; // ex.: "Versículo do dia"
  style: QuoteStyle;
  footer: string; // ex.: cafemusicaecristo.com.br
  badge?: string | undefined; // ex.: "342/365" (estilo clean)
};

export type QuotePrepared = {
  scene: QuoteScene;
  pal: Palette;
  lines: string[];
  fontSize: number;
  grain: HTMLCanvasElement[];
  vignette: HTMLCanvasElement;
  rich: { t: string; b: boolean }[][];
  hero: HTMLImageElement | null;
  bg: HTMLImageElement | null;
};

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function rand(seed: number) {
  // gerador simples e repetível
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const SERIF = "Georgia, 'Times New Roman', serif";

/** Imagem da caneca (public/estudio/caneca.png). Se não existir, usa o disco desenhado. */
let heroCache: Promise<HTMLImageElement | null> | null = null;
function loadHero(): Promise<HTMLImageElement | null> {
  heroCache ??= new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = "/estudio/caneca.png";
  });
  return heroCache;
}

/** Fundo padrão do tema claro (public/estudio/fundo-claro.png, 1080 × 1920). */
let bgCache: Promise<HTMLImageElement | null> | null = null;
function loadBg(): Promise<HTMLImageElement | null> {
  bgCache ??= new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = "/estudio/fundo-claro.png";
  });
  return bgCache;
}

export async function prepareQuote(scene: QuoteScene): Promise<QuotePrepared> {
  await fontsReady();
  const hero = await loadHero();
  const bg = scene.style === "clean" ? await loadBg() : null;
  const pal = PALETTES[scene.style];
  // grão de filme (3 variações, trocadas a cada quadro)
  const grain: HTMLCanvasElement[] = [];
  for (let g = 0; g < 3; g++) {
    const c = canvas(180, 320);
    const x = c.getContext("2d")!;
    const img = x.createImageData(c.width, c.height);
    const r = rand(77 + g * 31);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() > 0.5 ? 255 : 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(r() * 26);
    }
    x.putImageData(img, 0, 0);
    grain.push(c);
  }
  // vinheta
  const vignette = canvas(Q_W, Q_H);
  const vx = vignette.getContext("2d")!;
  const vg = vx.createRadialGradient(Q_W / 2, Q_H / 2, Q_H * 0.25, Q_W / 2, Q_H / 2, Q_H * 0.75);
  vg.addColorStop(0, `rgba(${pal.vignette},0)`);
  vg.addColorStop(1, `rgba(${pal.vignette},${scene.style === "clean" ? 0.18 : 0.6})`);
  vx.fillStyle = vg;
  vx.fillRect(0, 0, Q_W, Q_H);

  // *palavra* = destaque; nos outros estilos os asteriscos somem
  const raw = scene.text.trim();
  const marked = [...raw.matchAll(/\*([^*]+)\*/g)].map((x) => x[1]!.toLowerCase());
  const text = raw.replace(/\*/g, "");
  const m = canvas(10, 10).getContext("2d")!;

  if (scene.style === "clean") {
    const hi = new Set(marked.length ? marked.flatMap((w) => w.split(/\s+/)) : autoHighlight(text));
    const words = text.split(/\s+/).map((w) => ({ w, b: hi.has(w.toLowerCase().replace(/[^\p{L}]/gu, "")) }));
    const AREA_W = 780;
    const AREA_H = 880;
    let size = 84;
    let rich: { t: string; b: boolean }[][] = [];
    for (; size >= 44; size -= 4) {
      const reg = `500 ${size}px Inter, sans-serif`;
      const bold = `800 ${size}px Inter, sans-serif`;
      m.font = reg;
      const space = m.measureText(" ").width;
      rich = [];
      let line: { t: string; b: boolean }[] = [];
      let wLine = 0;
      for (const { w, b } of words) {
        m.font = b ? bold : reg;
        const ww = m.measureText(w).width;
        if (line.length && wLine + space + ww > AREA_W) {
          rich.push(line);
          line = [];
          wLine = 0;
        }
        wLine += (line.length ? space : 0) + ww;
        line.push({ t: w, b });
      }
      if (line.length) rich.push(line);
      if (rich.length * size * 1.24 <= AREA_H) break;
    }
    return { scene, pal, lines: rich.map((l) => l.map((x) => x.t).join(" ")), fontSize: size, grain, vignette, rich, hero, bg };
  }

  // tamanho da letra: o maior que cabe na área do texto
  const AREA_W = 880;
  const AREA_H = 600;
  let fontSize = 96;
  let lines: string[] = [];
  for (; fontSize >= 40; fontSize -= 4) {
    m.font = `italic 700 ${fontSize}px ${SERIF}`;
    lines = wrap(m, text, AREA_W);
    if (lines.length * fontSize * 1.28 <= AREA_H) break;
  }
  return { scene, pal, lines, fontSize, grain, vignette, rich: [], hero, bg };
}

/** "342/365": dia do ano de uma data AAAA-MM-DD. */
export function dayBadge(key: string): string {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
  const total = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  return `${n}/${total}`;
}

const KEYWORDS = ["jesus", "cristo", "deus", "senhor", "amor", "graça", "paz", "fé", "esperança", "vida"];

/** Escolhe a palavra de destaque quando a frase não traz *asteriscos*. */
function autoHighlight(text: string): string[] {
  const words = text.split(/\s+/).map((w) => w.toLowerCase().replace(/[^\p{L}]/gu, ""));
  const key = KEYWORDS.find((k) => words.includes(k));
  if (key) return [key];
  const longest = [...words].sort((a, b) => b.length - a.length)[0];
  return longest && longest.length >= 6 ? [longest] : [];
}

const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

const CUP_BODY = "M18 46h76c0 28-14 52-38 52S18 74 18 46Z";
const CUP_HANDLE = "M92 56c14-4 22 4 18 14-4 10-16 12-24 8";

function drawHero(ctx: CanvasRenderingContext2D, img: HTMLImageElement, t: number, cx: number, cy: number, R: number) {
  const h = R * 2.5;
  const w = h * (img.naturalWidth / img.naturalHeight);
  const bob = Math.sin(t * 1.6) * 8;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.46, w * 0.34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(cx, cy + bob);
  ctx.rotate(Math.sin(t * 0.9) * 0.025);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawVinyl(ctx: CanvasRenderingContext2D, p: QuotePrepared, t: number, cx = 540, cy = 520, R = 250) {
  if (p.hero) {
    drawHero(ctx, p.hero, t, cx, cy, R);
    return;
  }
  const k = R / 250;
  const rot = t * ((Math.PI * 2 * 33.3) / 60) * 3; // um pouco mais rápido que o real, para ver o giro
  ctx.save();
  ctx.translate(cx, cy);
  // sombra
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, R + 30 * k, R * 0.9, 26 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(rot);
  ctx.fillStyle = "#15100c";
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.07)";
  ctx.lineWidth = 2;
  for (let r = 90; r < R - 8; r += 14) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // reflexo que gira
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  for (const a of [0.4, Math.PI + 0.4]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R - 4, a, a + 0.5);
    ctx.closePath();
    ctx.fill();
  }
  // selo
  ctx.fillStyle = p.pal.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // xícara girando sobre o disco (volta de moeda)
  const spin = Math.cos(t * 1.5);
  const sx = Math.sign(spin || 1) * Math.max(0.18, Math.abs(spin));
  const w = 210 * k;
  const s = w / 120;
  const bob = Math.sin(t * 2) * 6;
  ctx.save();
  ctx.translate(cx, cy - 20 * k + bob * k);
  ctx.scale(sx, 1);
  ctx.translate(-60 * s, -55 * s);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = "#e9e2d6";
  ctx.beginPath();
  ctx.ellipse(58, 99, 58, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4f0e8";
  ctx.fill(new Path2D(CUP_BODY));
  ctx.strokeStyle = "#4e2f18";
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D(CUP_BODY));
  ctx.fillStyle = "#4e2f18";
  ctx.beginPath();
  ctx.ellipse(56, 46, 38, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f4f0e8";
  ctx.lineWidth = 6;
  ctx.stroke(new Path2D(CUP_HANDLE));
  ctx.restore();

  // fumaça (sempre de frente)
  ctx.save();
  ctx.strokeStyle = p.scene.style === "clean" ? "#8a6a4a" : p.pal.text;
  ctx.lineWidth = 7 * k;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const ph = t * 1.8 + i * 1.7;
    const x = cx + (-40 + i * 40) * k;
    const rise = (ph % 3) / 3;
    ctx.globalAlpha = 0.5 * Math.sin(rise * Math.PI);
    ctx.beginPath();
    const y0 = cy - (130 + rise * 90) * k;
    ctx.moveTo(x, y0 + 40 * k);
    ctx.bezierCurveTo(x + (-18 + Math.sin(ph) * 10) * k, y0 + 20 * k, x + 18 * k, y0 + 10 * k, x + Math.sin(ph * 1.3) * 12 * k, y0 - 30 * k);
    ctx.stroke();
  }
  ctx.restore();
}

function finishFilm(ctx: CanvasRenderingContext2D, p: QuotePrepared, frame: number) {
  const { pal } = p;
  const light = p.scene.style === "clean";
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (light) return; // fundo liso e limpo, sem grão
  const gr = p.grain[frame % 3]!;
  const ox = (frame * 37) % 90;
  const oy = (frame * 53) % 160;
  ctx.globalAlpha = light ? 0.25 : pal === PALETTES.papel ? 0.55 : 0.8;
  ctx.drawImage(gr, -ox, -oy, Q_W + 180, Q_H + 320);
  ctx.globalAlpha = 1;
  ctx.drawImage(p.vignette, 0, 0);
  if (!light && frame % 29 < 2) {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(((frame * 97) % Q_W) | 0, 0, 1.5, Q_H);
  }
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Estilo clean: fundo padrão (imagem), selo, frase com palavra em destaque e referência. */
function drawClean(ctx: CanvasRenderingContext2D, p: QuotePrepared, t: number) {
  const { pal, scene } = p;
  // fundo padrão do tema claro (a logo já vem na imagem)
  if (p.bg) {
    ctx.drawImage(p.bg, 0, 0, W, H);
  } else {
    ctx.fillStyle = "#e8e4de";
    ctx.fillRect(0, 0, W, H);
    rr(ctx, 70, 77, 930, 1760, 90);
    ctx.fillStyle = "#e6dac8";
    ctx.fill();
  }
  const X = 150;

  // selo com o título
  const label = scene.kicker.toUpperCase();
  ctx.font = "800 36px Inter, sans-serif";
  const bw = ctx.measureText(label).width + 64;
  ctx.globalAlpha = ease(t / 0.6);
  rr(ctx, X, 470, bw, 76, 22);
  ctx.fillStyle = "#4e2f18";
  ctx.fill();
  ctx.fillStyle = "#f4f0e8";
  ctx.textAlign = "left";
  ctx.fillText(label, X + 32, 521);
  ctx.globalAlpha = 1;

  // texto à esquerda, linha por linha, com destaque
  const lh = p.fontSize * 1.24;
  const top = 620;
  p.rich.forEach((line, i) => {
    const a = ease((t - 0.6 - i * 0.5) / 0.7);
    if (a <= 0) return;
    ctx.globalAlpha = a;
    let x = X;
    const y = top + i * lh + p.fontSize + (1 - a) * 30;
    ctx.font = `500 ${p.fontSize}px Inter, sans-serif`;
    const space = ctx.measureText(" ").width;
    for (const w of line) {
      ctx.font = `${w.b ? 800 : 500} ${p.fontSize}px Inter, sans-serif`;
      ctx.fillStyle = w.b ? pal.accent : pal.text;
      ctx.fillText(w.t, x, y);
      x += ctx.measureText(w.t).width + space;
    }
  });
  ctx.globalAlpha = 1;

  // referência em caixinha
  const endY = top + p.rich.length * lh;
  const ra = ease((t - 0.9 - p.rich.length * 0.5) / 0.7);
  if (ra > 0 && scene.reference) {
    ctx.globalAlpha = ra;
    ctx.font = "700 38px Inter, sans-serif";
    const rw = ctx.measureText(scene.reference).width + 56;
    const ry = Math.min(1560, endY + 50);
    rr(ctx, X, ry, rw, 70, 20);
    ctx.strokeStyle = "rgba(78,47,24,0.45)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#4e2f18";
    ctx.fillText(scene.reference, X + 28, ry + 49);
    ctx.globalAlpha = 1;
  }

  // rodapé (ao lado da xícara do fundo)
  ctx.textAlign = "left";
  ctx.font = "600 32px Inter, sans-serif";
  ctx.fillStyle = "rgba(78,47,24,0.6)";
  ctx.fillText(scene.footer, 360, 1775);
}


function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** Um fundo diferente para cada estilo. */
function drawBackdrop(ctx: CanvasRenderingContext2D, p: QuotePrepared, t: number) {
  const { pal, scene } = p;
  const r = rand(scene.style === "cafe" ? 11 : scene.style === "papel" ? 23 : 5);

  if (scene.style === "cafe") {
    // luz quente de cima e bolhas de luz (bokeh) subindo devagar, como um café à noite
    const top = ctx.createRadialGradient(540, 0, 0, 540, 0, 1300);
    top.addColorStop(0, "rgba(227,168,92,0.30)");
    top.addColorStop(1, "rgba(227,168,92,0)");
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) {
      const x = r() * W;
      const rad = 50 + r() * 110;
      const sp = 14 + r() * 24;
      const y = H + rad - ((r() * (H + 2 * rad) + t * sp) % (H + 2 * rad));
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(240,184,100,${0.16 + r() * 0.14})`);
      g.addColorStop(0.7, "rgba(240,184,100,0.05)");
      g.addColorStop(1, "rgba(240,184,100,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // vapor de café subindo
    ctx.strokeStyle = "rgba(244,226,190,0.07)";
    ctx.lineWidth = 36;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const x = 200 + i * 230;
      const ph = t * 0.5 + i * 1.3;
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.bezierCurveTo(x + Math.sin(ph) * 90, H * 0.7, x - Math.sin(ph + 1) * 90, H * 0.4, x + Math.sin(ph + 2) * 60, 0);
      ctx.stroke();
    }
    // filete fino no topo e embaixo
    ctx.strokeStyle = "rgba(227,168,92,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(140, 220);
    ctx.lineTo(940, 220);
    ctx.moveTo(140, 1740);
    ctx.lineTo(940, 1740);
    ctx.stroke();
    return;
  }

  if (scene.style === "papel") {
    // manchas de tempo
    for (let i = 0; i < 9; i++) {
      const x = r() * W;
      const y = r() * H;
      const rad = 140 + r() * 260;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(120,70,30,${0.07 + r() * 0.08})`);
      g.addColorStop(1, "rgba(120,70,30,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // fibras do papel
    ctx.strokeStyle = "rgba(90,55,25,0.10)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 160; i++) {
      const x = r() * W;
      const y = r() * H;
      const a = r() * Math.PI;
      const l = 14 + r() * 36;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    // pauta de partitura (cinco linhas) no topo e embaixo
    ctx.strokeStyle = "rgba(90,50,20,0.35)";
    ctx.lineWidth = 2.5;
    for (const y0 of [195, 1700]) {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(110, y0 + i * 16);
        ctx.lineTo(970, y0 + i * 16);
        ctx.stroke();
      }
    }
    // moldura de livro antigo com cantos
    ctx.strokeStyle = "rgba(90,50,20,0.7)";
    ctx.lineWidth = 5;
    ctx.strokeRect(50, 50, W - 100, H - 100);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(68, 68, W - 136, H - 136);
    ctx.fillStyle = "rgba(90,50,20,0.7)";
    for (const [x, y] of [[50, 50], [W - 50, 50], [50, H - 50], [W - 50, H - 50]] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-14, -14, 28, 28);
      ctx.restore();
    }
    return;
  }

  // vinho: cortina de veludo, raios dourados e brilhos que piscam
  for (let i = 0; i < 9; i++) {
    const x = (i / 9) * W;
    const g = ctx.createLinearGradient(x, 0, x + W / 9, 0);
    g.addColorStop(0, "rgba(0,0,0,0.22)");
    g.addColorStop(0.5, "rgba(255,160,170,0.07)");
    g.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, W / 9 + 1, H);
  }
  ctx.save();
  ctx.translate(540, 520);
  ctx.rotate(t * 0.1);
  for (let i = 0; i < 14; i++) {
    ctx.rotate((Math.PI * 2) / 14);
    ctx.fillStyle = `rgba(${pal.rays},0.08)`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1500, -90);
    ctx.lineTo(1500, 90);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = `rgba(${pal.dust},0.9)`;
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    const y = r() * H;
    const tw = Math.max(0, Math.sin(t * 2 + i * 1.7));
    ctx.globalAlpha = tw * 0.9;
    sparkle(ctx, x, y, 8 + r() * 14);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = `rgba(${pal.rays},0.6)`;
  ctx.lineWidth = 3;
  rr(ctx, 54, 54, W - 108, H - 108, 40);
  ctx.stroke();
}

/** Desenha um quadro (canvas de 720 × 1280). `t` = segundos desde o início. */
export function drawQuoteFrame(ctx: CanvasRenderingContext2D, p: QuotePrepared, t: number, frame = 0) {
  const { pal, scene } = p;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // fundo
  const g = ctx.createLinearGradient(0, 0, 0, Q_H);
  g.addColorStop(0, pal.bg1);
  g.addColorStop(1, pal.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, Q_W, Q_H);
  ctx.setTransform(K, 0, 0, K, 0, 0);
  if (scene.style === "clean") {
    drawClean(ctx, p, t);
    finishFilm(ctx, p, frame);
    return;
  }

  drawBackdrop(ctx, p, t);

  // topo
  const a0 = ease(t / 0.8);
  ctx.globalAlpha = a0;
  ctx.fillStyle = pal.accent;
  ctx.font = `700 40px Inter, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(`☕  ${scene.kicker.toUpperCase()}`, 540, 150);
  ctx.globalAlpha = 1;

  drawVinyl(ctx, p, t);

  // aspas decorativas
  ctx.globalAlpha = 0.18 * ease((t - 0.3) / 1);
  ctx.fillStyle = pal.accent;
  ctx.font = `700 300px ${SERIF}`;
  ctx.textAlign = "left";
  ctx.fillText("“", 90, 1010);
  ctx.globalAlpha = 1;

  // texto, linha por linha
  const lh = p.fontSize * 1.28;
  const total = p.lines.length * lh;
  const top = 1000 + (600 - total) / 2;
  ctx.textAlign = "center";
  ctx.font = `italic 700 ${p.fontSize}px ${SERIF}`;
  p.lines.forEach((line, i) => {
    const a = ease((t - 0.9 - i * 0.55) / 0.7);
    if (a <= 0) return;
    ctx.globalAlpha = a;
    ctx.fillStyle = pal.text;
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 12;
    ctx.fillText(line, 540, top + i * lh + p.fontSize + (1 - a) * 36);
    ctx.shadowBlur = 0;
  });
  ctx.globalAlpha = 1;

  // referência
  const ra = ease((t - 1.2 - p.lines.length * 0.55) / 0.7);
  if (ra > 0 && scene.reference) {
    ctx.globalAlpha = ra;
    ctx.fillStyle = pal.accent;
    ctx.font = `700 54px Inter, sans-serif`;
    ctx.fillText(`— ${scene.reference}`, 540, Math.min(1660, top + total + 70));
    ctx.globalAlpha = 1;
  }

  // rodapé
  ctx.fillStyle = pal.text;
  ctx.globalAlpha = 0.7;
  ctx.font = `600 34px Inter, sans-serif`;
  ctx.fillText(scene.footer, 540, 1800);
  ctx.globalAlpha = 1;

  finishFilm(ctx, p, frame);
}

// ---------------------------------------------------------------- vídeo

const abortErr = () => new DOMException("Cancelado", "AbortError");

async function encodeFast(
  p: QuotePrepared,
  vcodec: string,
  music: QuoteMusic | null,
  acodec: AudioCodec | null,
  onProgress?: (n: number) => void,
  signal?: AbortSignal,
) {
  const sr = music?.audio.buffer.sampleRate ?? 48000;
  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: "avc", width: Q_W, height: Q_H, frameRate: QUOTE_FPS },
    ...(music && acodec ? { audio: { codec: acodec.mux, numberOfChannels: 2, sampleRate: sr } } : {}),
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });
  let failure: unknown = null;
  const venc = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => {
      failure = e;
    },
  });
  venc.configure({ codec: vcodec, width: Q_W, height: Q_H, bitrate: 3_000_000, framerate: QUOTE_FPS, avc: { format: "avc" } });
  const aenc =
    music && acodec
      ? new AudioEncoder({
          output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
          error: (e) => {
            failure = e;
          },
        })
      : null;
  aenc?.configure({ codec: acodec?.codec ?? "mp4a.40.2", sampleRate: sr, numberOfChannels: 2, bitrate: 128_000 });
  try {
    if (music && aenc) {
      const a = sliceAudio(music.audio.buffer, Math.max(0, music.start - music.audio.from), QUOTE_SECONDS);
      const left = a.channels[0] ?? new Float32Array(0);
      const right = a.channels[1] ?? left;
      const CH = 4096;
      for (let off = 0; off < a.length; off += CH) {
        const n = Math.min(CH, a.length - off);
        const planar = new Float32Array(n * 2);
        planar.set(left.subarray(off, off + n), 0);
        planar.set(right.subarray(off, off + n), n);
        const ad = new AudioData({
          format: "f32-planar",
          sampleRate: sr,
          numberOfFrames: n,
          numberOfChannels: 2,
          timestamp: Math.round((off / sr) * 1e6),
          data: planar,
        });
        aenc.encode(ad);
        ad.close();
      }
    }
    const cv = canvas(Q_W, Q_H);
    const ctx = cv.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não conseguiu desenhar o vídeo.");
    const frames = QUOTE_SECONDS * QUOTE_FPS;
    for (let i = 0; i < frames; i++) {
      if (signal?.aborted) throw abortErr();
      if (failure) throw failure;
      drawQuoteFrame(ctx, p, i / QUOTE_FPS, i);
      const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / QUOTE_FPS), duration: Math.round(1e6 / QUOTE_FPS) });
      venc.encode(f, { keyFrame: i % (QUOTE_FPS * 2) === 0 });
      f.close();
      if (i % 6 === 0) onProgress?.(i / frames);
      while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
      if (i % 10 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    await Promise.all([venc.flush(), aenc?.flush()]);
    if (failure) throw failure;
    muxer.finalize();
    onProgress?.(1);
    return new Blob([muxer.target.buffer], { type: "video/mp4" });
  } finally {
    try {
      if (venc.state !== "closed") venc.close();
      if (aenc && aenc.state !== "closed") aenc.close();
    } catch {
      /* já fechado */
    }
  }
}

async function recordRealtime(p: QuotePrepared, onProgress?: (n: number) => void, signal?: AbortSignal) {
  const mime = recorderMime();
  if (!mime) throw new Error("Este celular não consegue gerar vídeo.");
  const cv = canvas(Q_W, Q_H);
  const ctx = cv.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu desenhar o vídeo.");
  drawQuoteFrame(ctx, p, 0, 0);
  const stream = (cv as HTMLCanvasElement & { captureStream: (fps: number) => MediaStream }).captureStream(QUOTE_FPS);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  const done = new Promise<Blob>((resolve) => {
    rec.onstop = () => resolve(new Blob(chunks, { type: "video/mp4" }));
  });
  rec.start(500);
  const t0 = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      drawQuoteFrame(ctx, p, Math.min(t, QUOTE_SECONDS), Math.floor(t * QUOTE_FPS));
      onProgress?.(Math.min(1, t / QUOTE_SECONDS));
      if (t >= QUOTE_SECONDS || signal?.aborted) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  stream.getTracks().forEach((t) => t.stop());
  if (signal?.aborted) throw abortErr();
  return done;
}

/** Monta o MP4 (rápido com WebCodecs; senão grava em tempo real). */
export async function makeQuoteVideo(
  p: QuotePrepared,
  onProgress?: (n: number) => void,
  signal?: AbortSignal,
  music: QuoteMusic | null = null,
): Promise<Blob> {
  const vcodec = await pickVideoCodec();
  if (vcodec) {
    try {
      const acodec = music ? await pickAudioCodec(music.audio.buffer.sampleRate) : null;
      return await encodeFast(p, vcodec, acodec ? music : null, acodec, onProgress, signal);
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      /* cai para o plano B */
    }
  }
  return recordRealtime(p, onProgress, signal);
}

/** Um quadro em PNG (para celulares que não fazem vídeo). */
export function quoteImage(p: QuotePrepared): Promise<Blob> {
  const cv = canvas(Q_W, Q_H);
  const ctx = cv.getContext("2d")!;
  drawQuoteFrame(ctx, p, QUOTE_SECONDS - 0.5, 60);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao gerar a imagem"))), "image/png"));
}
