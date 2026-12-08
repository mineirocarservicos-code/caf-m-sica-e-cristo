// Vídeo de Status da música (9:16), no estilo Instagram: a pessoa escolhe o
// trecho e a frase da letra, e o app monta um MP4 curto com a capa no fundo,
// o disco girando, a letra passando, a música tocando e o link.
// Tudo acontece no próprio celular: nada é enviado para servidor.
//
// Caminho rápido: WebCodecs (codifica o vídeo em poucos segundos, mais rápido
// que o tempo real). Celulares sem WebCodecs: grava em tempo real (MediaRecorder).

import { ArrayBufferTarget, Muxer } from "@/vendor/mp4-muxer/index.js";
import { COLORS, drawLogo, drawWordmark, fontsReady, loadImage } from "./verseImage";

export type SongStoryData = {
  title: string;
  artist?: string | undefined;
  coverUrl: string | null;
  audioUrl?: string | undefined;
  /** Link completo da música (ex.: https://cafemusicaecristo.com.br/m/slug). */
  url: string;
  /** Endereço curto da música, para buscar a letra. */
  slug?: string | undefined;
  /** Duração total da música em segundos (se souber). */
  duration?: number | null | undefined;
};

/** Frase da letra com o segundo em que é cantada. */
export type Cue = { t: number; text: string };

export type ClipOptions = {
  /** Início do trecho (segundos da música). */
  start: number;
  /** Tamanho do trecho (segundos). */
  seconds: number;
  /** Letra sincronizada da música inteira (vazia = sem letra no vídeo). */
  cues: Cue[];
};

export const CLIP_SECONDS = 15;
const FPS = 24;

const W = 1080;
const H = 1920;
const OUT_W = 720;
const OUT_H = 1280;
const K = OUT_W / W;
const VINYL = { x: 540, y: 585, r: 295 };
const LYRICS_Y = 1285;
const LINE_GAP = 82;

export type Prepared = {
  base: HTMLCanvasElement; // fundo + textos fixos (já no tamanho do vídeo)
  disc: HTMLCanvasElement; // disco sem o selo
  cover: HTMLImageElement | null;
};

// ---------------------------------------------------------------- letra

const SECTION =
  /^[[(]?\s*(verso|refr[aã]o|pr[eé][- ]?refr[aã]o|ponte|fala|intro|introdu[cç][aã]o|final|coro|solo|outro|ministra[cç][aã]o)\b[^\])]*[\])]?\s*:?\s*$/i;

/** Separa a letra em frases, sem títulos como "Verso 1" ou "[Refrão]". */
export function lyricLines(lyrics: string | null | undefined): string[] {
  if (!lyrics) return [];
  return lyrics
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !SECTION.test(l) && !/^\[.*\]$/.test(l));
}

/** Índice da frase que está sendo cantada no segundo `time` (-1 = antes da primeira). */
export function cueAt(cues: Cue[], time: number): number {
  let lo = 0;
  let hi = cues.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((cues[mid]?.t ?? 0) <= time) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
}

/** Arruma a lista vinda do banco (ordem de tempo, sem itens quebrados). */
export function cleanCues(raw: unknown): Cue[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c): c is Cue => !!c && typeof c.t === "number" && typeof c.text === "string" && !!c.text.trim())
    .map((c) => ({ t: c.t, text: c.text.trim() }))
    .sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- desenho

function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function prettyUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, max: number, min: number, width: number) {
  let size = max;
  ctx.font = `${weight} ${size}px Inter, sans-serif`;
  while (ctx.measureText(text).width > width && size > min) {
    size -= 2;
    ctx.font = `${weight} ${size}px Inter, sans-serif`;
  }
  return size;
}

function ellipsis(ctx: CanvasRenderingContext2D, text: string, width: number) {
  if (ctx.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

/** Fundo com a capa desfocada (funciona em qualquer celular, sem filtro de blur). */
function drawBackdrop(ctx: CanvasRenderingContext2D, cover: HTMLImageElement | null) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  if (cover) {
    const small = document.createElement("canvas");
    small.width = 18;
    small.height = 32;
    const s = small.getContext("2d");
    if (s) {
      const ratio = Math.max(small.width / cover.width, small.height / cover.height);
      const cw = cover.width * ratio;
      const ch = cover.height * ratio;
      s.drawImage(cover, (small.width - cw) / 2, (small.height - ch) / 2, cw, ch);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.globalAlpha = 0.85;
      ctx.drawImage(small, -60, -60, W + 120, H + 120);
      ctx.restore();
    }
  } else {
    const r = ctx.createRadialGradient(W * 0.3, H * 0.2, 10, W * 0.3, H * 0.2, W * 1.2);
    r.addColorStop(0, COLORS.bg2);
    r.addColorStop(1, COLORS.bg);
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, W, H);
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(18,13,10,0.55)");
  g.addColorStop(0.4, "rgba(18,13,10,0.45)");
  g.addColorStop(0.55, "rgba(18,13,10,0.8)");
  g.addColorStop(1, "rgba(18,13,10,0.96)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(VINYL.x, VINYL.y, VINYL.r * 0.6, VINYL.x, VINYL.y, VINYL.r * 1.5);
  glow.addColorStop(0, "rgba(227,168,92,0.35)");
  glow.addColorStop(1, "rgba(227,168,92,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

// Xícara de café ao lado do disco (o desenho da xícara do livro, com pires)
const CUP = { x: 120, y: 740, w: 200 };
const CUP_BODY = "M18 46h76c0 28-14 52-38 52S18 74 18 46Z";
const CUP_HANDLE = "M92 56c14-4 22 4 18 14-4 10-16 12-24 8";

function drawCupBody(ctx: CanvasRenderingContext2D) {
  const s = CUP.w / 120;
  ctx.save();
  ctx.translate(CUP.x, CUP.y);
  ctx.scale(s, s);
  // sombra e pires
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(58, 104, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9e2d6";
  ctx.beginPath();
  ctx.ellipse(58, 99, 58, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.brand;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // xícara
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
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
  ctx.lineWidth = 7;
  ctx.stroke(new Path2D(CUP_HANDLE));
  // faixinha caramelo
  ctx.strokeStyle = COLORS.brand;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 62);
  ctx.quadraticCurveTo(56, 70, 89, 62);
  ctx.stroke();
  ctx.restore();
}

/** Fumacinha subindo da xícara (anima com o tempo). */
function drawSteam(ctx: CanvasRenderingContext2D, time: number) {
  const s = CUP.w / 120;
  ctx.save();
  ctx.translate(CUP.x, CUP.y);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 4;
  const wisps = [
    { x: 44, phase: 0, h: 40 },
    { x: 58, phase: 1.3, h: 52 },
    { x: 72, phase: 2.6, h: 42 },
  ];
  for (const w of wisps) {
    const rise = ((time * 0.55 + w.phase / 3) % 1) * 10; // sobe devagar
    ctx.beginPath();
    for (let k = 0; k <= 16; k++) {
      const f = k / 16;
      const y = 38 - rise - f * w.h;
      const x = w.x + Math.sin(f * 5 + time * 2.4 + w.phase) * (2 + f * 5);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const g = ctx.createLinearGradient(0, 38 - rise, 0, 38 - rise - w.h);
    g.addColorStop(0, "rgba(244,240,232,0)");
    g.addColorStop(0.25, "rgba(244,240,232,0.9)");
    g.addColorStop(1, "rgba(244,240,232,0)");
    ctx.strokeStyle = g;
    ctx.stroke();
  }
  ctx.restore();
}

function drawStatic(ctx: CanvasRenderingContext2D, data: SongStoryData, cover: HTMLImageElement | null) {
  drawBackdrop(ctx, cover);

  drawLogo(ctx, 80, 110, 84);
  drawWordmark(ctx, 184, 152, 40);
  ctx.save();
  ctx.font = "600 26px Inter, sans-serif";
  ctx.fillStyle = COLORS.brand;
  ctx.textBaseline = "middle";
  ctx.fillText("TOCANDO AGORA", 186, 202);
  ctx.restore();

  // título e cantor
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.cream;
  fitFont(ctx, data.title, 800, 72, 46, 940);
  ctx.fillText(ellipsis(ctx, data.title, 960), W / 2, 1010);
  if (data.artist) {
    ctx.font = "500 38px Inter, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(ellipsis(ctx, data.artist, 900), W / 2, 1068);
  }
  ctx.restore();

  // controles
  const cy = 1600;
  ctx.save();
  ctx.fillStyle = COLORS.cream;
  const tri = (x: number, dir: 1 | -1) => {
    ctx.beginPath();
    ctx.moveTo(x - 20 * dir, cy - 24);
    ctx.lineTo(x + 20 * dir, cy);
    ctx.lineTo(x - 20 * dir, cy + 24);
    ctx.closePath();
    ctx.fill();
  };
  tri(330, -1);
  ctx.fillRect(296, cy - 24, 8, 48);
  tri(750, 1);
  ctx.fillRect(776, cy - 24, 8, 48);
  ctx.fillStyle = COLORS.brand;
  ctx.beginPath();
  ctx.arc(W / 2, cy, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brandInk;
  ctx.fillRect(W / 2 - 21, cy - 25, 14, 50);
  ctx.fillRect(W / 2 + 7, cy - 25, 14, 50);
  ctx.restore();

  // link
  const link = prettyUrl(data.url);
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "600 30px Inter, sans-serif";
  ctx.fillStyle = COLORS.cream;
  ctx.fillText("Ouça a música completa em", W / 2, 1718);
  fitFont(ctx, link, 800, 38, 24, 860);
  const lw = Math.min(980, ctx.measureText(link).width + 80);
  ctx.fillStyle = COLORS.brand;
  roundRect(ctx, (W - lw) / 2, 1745, lw, 80, 40);
  ctx.fill();
  ctx.fillStyle = COLORS.brandInk;
  ctx.textBaseline = "middle";
  ctx.fillText(link, W / 2, 1786);
  ctx.restore();
}

function drawDisc(ctx: CanvasRenderingContext2D) {
  const { x, y, r } = VINYL;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = "#0a0807";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.lineWidth = 2;
  for (let rr = r * 0.42; rr < r * 0.97; rr += 8) {
    ctx.strokeStyle = `rgba(255,255,255,${0.035 + (Math.round(rr / 8) % 3) * 0.012})`;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLabelAndArm(ctx: CanvasRenderingContext2D, cover: HTMLImageElement | null, angle: number) {
  const { x, y, r } = VINYL;
  const lr = r * 0.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, lr, 0, Math.PI * 2);
  ctx.clip();
  if (cover) {
    const ratio = Math.max((lr * 2) / cover.width, (lr * 2) / cover.height);
    const cw = cover.width * ratio;
    const ch = cover.height * ratio;
    ctx.drawImage(cover, -cw / 2, -ch / 2, cw, ch);
  } else {
    ctx.fillStyle = COLORS.brand;
    ctx.fillRect(-lr, -lr, lr * 2, lr * 2);
    ctx.fillStyle = COLORS.brandInk;
    ctx.font = "800 28px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Café, Música", 0, -18);
    ctx.fillText("e Cristo", 0, 20);
  }
  ctx.restore();

  ctx.fillStyle = "#0a0807";
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();

  // reflexo fixo
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const sh = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  sh.addColorStop(0.25, "rgba(255,255,255,0)");
  sh.addColorStop(0.42, "rgba(255,255,255,0.09)");
  sh.addColorStop(0.5, "rgba(255,255,255,0)");
  sh.addColorStop(0.68, "rgba(255,255,255,0.06)");
  sh.addColorStop(0.8, "rgba(255,255,255,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  // braço da agulha
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#cfc6b8";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(905, 300);
  ctx.lineTo(872, 545);
  ctx.lineTo(808, 650);
  ctx.stroke();
  ctx.fillStyle = "#e9e2d6";
  ctx.beginPath();
  ctx.arc(905, 300, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brand;
  ctx.beginPath();
  ctx.arc(905, 300, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(808, 650);
  ctx.rotate(-0.55);
  ctx.fillStyle = "#e9e2d6";
  roundRect(ctx, -20, -12, 46, 36, 7);
  ctx.fill();
  ctx.restore();
}

function drawProgress(ctx: CanvasRenderingContext2D, pos: number, total: number) {
  const x0 = 140;
  const x1 = 940;
  const y = 1468;
  const p = total > 0 ? Math.min(1, Math.max(0, pos / total)) : 0.35;
  ctx.save();
  ctx.fillStyle = "rgba(244,240,232,0.22)";
  roundRect(ctx, x0, y - 5, x1 - x0, 10, 5);
  ctx.fill();
  ctx.fillStyle = COLORS.brand;
  roundRect(ctx, x0, y - 5, Math.max(10, (x1 - x0) * p), 10, 5);
  ctx.fill();
  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.arc(x0 + (x1 - x0) * p, y, 15, 0, Math.PI * 2);
  ctx.fill();
  if (total > 0) {
    ctx.font = "500 28px Inter, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillText(fmt(pos), x0, y + 50);
    ctx.textAlign = "right";
    ctx.fillText(fmt(total), x1, y + 50);
  }
  ctx.restore();
}

const ease = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);

/** Letra passando (karaokê): frase cantada em destaque, a anterior e a próxima apagadinhas. */
function drawLyrics(ctx: CanvasRenderingContext2D, cues: Cue[], time: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, LYRICS_Y - 150, W, 300);
  ctx.clip();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!cues.length) {
    ctx.font = "italic 500 36px Inter, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.fillText("Coloque o fone, pegue seu café", W / 2, LYRICS_Y - 26);
    ctx.fillText("e tenha um momento a sós com Deus.", W / 2, LYRICS_Y + 26);
    ctx.restore();
    return;
  }

  const idx = cueAt(cues, time);
  const since = idx >= 0 ? time - (cues[idx]?.t ?? 0) : 0;
  const u = idx <= 0 ? (idx === 0 ? since / 0.45 : 1) : since / 0.45;
  const shift = idx < 0 ? 0 : (1 - ease(u)) * LINE_GAP;

  for (let k = -1; k <= 2; k++) {
    const i = idx + k;
    const text = cues[i]?.text;
    if (!text) continue;
    const y = LYRICS_Y + k * LINE_GAP + shift;
    // o destaque passa da frase anterior para a cantada agora durante a rolagem
    const focus = idx < 0 ? 0 : k === 0 ? ease(u) : k === -1 ? 1 - ease(u) : 0;
    const weight = focus > 0.5 ? 800 : 600;
    fitFont(ctx, text, weight, Math.round(34 + 16 * focus), 28, 960);
    ctx.globalAlpha = 0.38 + 0.62 * focus;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(ellipsis(ctx, text, 990), W / 2, y);
  }
  ctx.restore();
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Prepara as partes fixas (uma vez por música). */
export async function prepareStory(data: SongStoryData): Promise<Prepared> {
  await fontsReady();
  const cover = data.coverUrl ? await loadImage(data.coverUrl) : null;
  const base = makeCanvas(OUT_W, OUT_H);
  const bctx = base.getContext("2d");
  const disc = makeCanvas(OUT_W, OUT_H);
  const dctx = disc.getContext("2d");
  if (!bctx || !dctx) throw new Error("Seu navegador não conseguiu desenhar a imagem.");
  bctx.scale(K, K);
  drawStatic(bctx, data, cover);
  dctx.scale(K, K);
  drawDisc(dctx);
  drawCupBody(dctx); // por cima da sombra do disco
  return { base, disc, cover };
}

/** Desenha um quadro do vídeo (canvas de 720 × 1280). `t` = segundos dentro do trecho. */
export function drawStoryFrame(
  ctx: CanvasRenderingContext2D,
  p: Prepared,
  clip: ClipOptions,
  t: number,
  total: number,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(p.base, 0, 0);
  ctx.drawImage(p.disc, 0, 0);
  ctx.setTransform(K, 0, 0, K, 0, 0);
  // 33⅓ rotações por minuto
  drawLabelAndArm(ctx, p.cover, (clip.start + t) * ((Math.PI * 2 * 33.3) / 60));
  drawSteam(ctx, clip.start + t);
  drawLyrics(ctx, clip.cues, clip.start + t);
  drawProgress(ctx, clip.start + t, total);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function newStoryCanvas() {
  return makeCanvas(OUT_W, OUT_H);
}

// ---------------------------------------------------------------- áudio

/** Pedaço da música já aberto: `from` = segundo da música em que o pedaço começa. */
export type ClipAudio = { buffer: AudioBuffer; from: number };

async function decode(bytes: ArrayBuffer): Promise<AudioBuffer> {
  try {
    const off = new OfflineAudioContext(2, 48000, 48000);
    return await off.decodeAudioData(bytes.slice(0));
  } catch {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new AC();
    try {
      return await ac.decodeAudioData(bytes);
    } finally {
      void ac.close();
    }
  }
}

async function getRange(url: string, from: number, to: number): Promise<{ bytes: ArrayBuffer; partial: boolean }> {
  const res = await fetch(url, { headers: { Range: `bytes=${from}-${to}` } });
  if (!res.ok) throw new Error("Não foi possível carregar a música.");
  return { bytes: await res.arrayBuffer(), partial: res.status === 206 };
}

type Mp3Info = { dataStart: number; bytesPerSec: number };
const infoCache = new Map<string, Promise<Mp3Info | null>>();
const fullCache = new Map<string, Promise<AudioBuffer>>();

const BITRATES_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const BITRATES_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const RATES: Record<number, number[]> = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

/** Lê o começo do MP3 para saber onde está cada segundo (sem baixar o arquivo todo). */
async function mp3Info(url: string, duration: number): Promise<Mp3Info | null> {
  let head = await getRange(url, 0, 65535);
  if (!head.partial) return null;
  let b = new Uint8Array(head.bytes);
  let id3 = 0;
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    id3 = (((b[6]! & 0x7f) << 21) | ((b[7]! & 0x7f) << 14) | ((b[8]! & 0x7f) << 7) | (b[9]! & 0x7f)) + 10;
    if (b[5]! & 0x10) id3 += 10;
  }
  let base = 0;
  if (id3 + 4096 > b.length) {
    // capa embutida no MP3: o áudio começa mais adiante
    head = await getRange(url, id3, id3 + 8191);
    b = new Uint8Array(head.bytes);
    base = id3;
  }
  let i = id3 - base;
  const limit = Math.min(b.length - 4, i + 8192);
  while (i < limit && !(b[i] === 0xff && (b[i + 1]! & 0xe0) === 0xe0)) i++;
  if (i >= limit) return null;
  const version = (b[i + 1]! >> 3) & 3; // 3 = MPEG1
  const layer = (b[i + 1]! >> 1) & 3; // 1 = layer III
  if (layer !== 1 || version === 1) return null;
  const brIdx = b[i + 2]! >> 4;
  const srIdx = (b[i + 2]! >> 2) & 3;
  const mono = b[i + 3]! >> 6 === 3;
  const kbps = (version === 3 ? BITRATES_V1 : BITRATES_V2)[brIdx] ?? 0;
  const sr = RATES[version]?.[srIdx] ?? 44100;
  const frameStart = base + i;
  // cabeçalho Xing/Info (VBR): traz o total de bytes do áudio
  const side = version === 3 ? (mono ? 17 : 32) : mono ? 9 : 17;
  const x = i + 4 + side;
  const tag = String.fromCharCode(b[x] ?? 0, b[x + 1] ?? 0, b[x + 2] ?? 0, b[x + 3] ?? 0);
  let bytesPerSec = (kbps * 1000) / 8;
  if (tag === "Xing" || tag === "Info") {
    const flags = ((b[x + 4]! << 24) | (b[x + 5]! << 16) | (b[x + 6]! << 8) | b[x + 7]!) >>> 0;
    let o = x + 8;
    let frames = 0;
    if (flags & 1) {
      frames = ((b[o]! << 24) | (b[o + 1]! << 16) | (b[o + 2]! << 8) | b[o + 3]!) >>> 0;
      o += 4;
    }
    if (flags & 2) {
      const total = ((b[o]! << 24) | (b[o + 1]! << 16) | (b[o + 2]! << 8) | b[o + 3]!) >>> 0;
      const secs = frames ? (frames * (version === 3 ? 1152 : 576)) / sr : duration;
      if (total && secs) bytesPerSec = total / secs;
    }
  }
  if (!bytesPerSec) return null;
  return { dataStart: frameStart, bytesPerSec };
}

/**
 * Abre só o pedaço da música que vai para o vídeo (com uma folga de cada lado).
 * Baixa poucos KB em vez do arquivo inteiro. Se não der, baixa a música toda.
 */
export async function loadClipAudio(
  url: string,
  start: number,
  seconds: number,
  duration: number,
): Promise<ClipAudio> {
  const full = fullCache.get(url);
  if (full) return { buffer: await full, from: 0 };
  if (duration > 0) {
    try {
      let info = infoCache.get(url);
      if (!info) {
        info = mp3Info(url, duration).catch(() => null);
        infoCache.set(url, info);
      }
      const m = await info;
      if (m) {
        const pad = 1.5;
        const t0 = Math.max(0, start - pad);
        const t1 = Math.min(duration, start + seconds + pad);
        const from = Math.floor(m.dataStart + t0 * m.bytesPerSec);
        const to = Math.ceil(m.dataStart + t1 * m.bytesPerSec);
        const r = await getRange(url, from, to);
        if (r.partial) {
          const buffer = await decode(r.bytes);
          // o decodificador pode descartar uns milissegundos do primeiro quadro
          const from0 = Math.max(0, t1 - buffer.duration);
          if (buffer.duration >= seconds) return { buffer, from: t0 === 0 ? 0 : from0 };
        }
      }
    } catch {
      /* cai para a música inteira */
    }
  }
  let p = fullCache.get(url);
  if (!p) {
    p = (async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Não foi possível carregar a música.");
      return decode(await res.arrayBuffer());
    })();
    fullCache.set(url, p);
    p.catch(() => fullCache.delete(url));
  }
  return { buffer: await p, from: 0 };
}

/** Desenho de onda decorativo (fixo para cada música). */
export function fakeWave(seed: string, bins = 56): number[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out: number[] = [];
  for (let i = 0; i < bins; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const r = ((h >>> 0) % 1000) / 1000;
    const env = 0.55 + 0.45 * Math.sin((i / bins) * Math.PI);
    out.push(Math.max(0.15, env * (0.45 + 0.55 * r)));
  }
  return out;
}

/** Copia o trecho do áudio com entrada e saída suaves. */
export function sliceAudio(buffer: AudioBuffer, start: number, seconds: number) {
  const sr = buffer.sampleRate;
  const from = Math.floor(start * sr);
  const len = Math.max(0, Math.min(Math.floor(seconds * sr), buffer.length - from));
  const chans = Math.min(2, buffer.numberOfChannels);
  const out: Float32Array[] = [];
  const fadeIn = Math.floor(0.6 * sr);
  const fadeOut = Math.floor(1 * sr);
  for (let c = 0; c < 2; c++) {
    const src = buffer.getChannelData(Math.min(c, chans - 1));
    const a = new Float32Array(len);
    a.set(src.subarray(from, from + len));
    for (let i = 0; i < fadeIn && i < len; i++) a[i] = (a[i] ?? 0) * (i / fadeIn);
    for (let i = 0; i < fadeOut && i < len; i++) a[len - 1 - i] = (a[len - 1 - i] ?? 0) * (i / fadeOut);
    out.push(a);
  }
  return { channels: out, length: len };
}

// ---------------------------------------------------------------- vídeo

type Progress = (p: number) => void;
const abortErr = () => new DOMException("Cancelado", "AbortError");

export async function pickVideoCodec(): Promise<string | null> {
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return null;
  for (const codec of ["avc1.4d0028", "avc1.42e028", "avc1.640028", "avc1.42001f"]) {
    try {
      const r = await VideoEncoder.isConfigSupported({
        codec,
        width: OUT_W,
        height: OUT_H,
        bitrate: 2_500_000,
        framerate: FPS,
        avc: { format: "avc" },
      });
      if (r.supported) return codec;
    } catch {
      /* tenta o próximo */
    }
  }
  return null;
}

export type AudioCodec = { codec: string; mux: "aac" | "opus" };

export async function pickAudioCodec(sampleRate: number): Promise<AudioCodec | null> {
  if (typeof AudioEncoder === "undefined" || typeof AudioData === "undefined") return null;
  const options: AudioCodec[] = [
    { codec: "mp4a.40.2", mux: "aac" },
    { codec: "opus", mux: "opus" },
  ];
  for (const o of options) {
    try {
      const r = await AudioEncoder.isConfigSupported({
        codec: o.codec,
        sampleRate,
        numberOfChannels: 2,
        bitrate: 128_000,
      });
      if (r.supported) return o;
    } catch {
      /* tenta o próximo */
    }
  }
  return null;
}

/** Caminho rápido: monta o MP4 com WebCodecs (poucos segundos). */
async function encodeFast(
  p: Prepared,
  audio: ClipAudio,
  clip: ClipOptions,
  total: number,
  vcodec: string,
  acodec: AudioCodec,
  onProgress?: Progress,
  signal?: AbortSignal,
): Promise<Blob> {
  const buffer = audio.buffer;
  const sr = buffer.sampleRate;
  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: "avc", width: OUT_W, height: OUT_H, frameRate: FPS },
    audio: { codec: acodec.mux, numberOfChannels: 2, sampleRate: sr },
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
  venc.configure({
    codec: vcodec,
    width: OUT_W,
    height: OUT_H,
    bitrate: 2_500_000,
    framerate: FPS,
    avc: { format: "avc" },
  });
  const aenc = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (e) => {
      failure = e;
    },
  });
  aenc.configure({ codec: acodec.codec, sampleRate: sr, numberOfChannels: 2, bitrate: 128_000 });

  try {
    // áudio
    const a = sliceAudio(buffer, Math.max(0, clip.start - audio.from), clip.seconds);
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

    // vídeo
    const cv = newStoryCanvas();
    const ctx = cv.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não conseguiu desenhar o vídeo.");
    const frames = Math.round(clip.seconds * FPS);
    for (let i = 0; i < frames; i++) {
      if (signal?.aborted) throw abortErr();
      if (failure) throw failure;
      drawStoryFrame(ctx, p, clip, i / FPS, total);
      const frame = new VideoFrame(cv, {
        timestamp: Math.round((i * 1e6) / FPS),
        duration: Math.round(1e6 / FPS),
      });
      venc.encode(frame, { keyFrame: i % (FPS * 2) === 0 });
      frame.close();
      if (i % 6 === 0) onProgress?.(i / frames);
      while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
      if (i % 10 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    await Promise.all([venc.flush(), aenc.flush()]);
    if (failure) throw failure;
    muxer.finalize();
    onProgress?.(1);
    return new Blob([muxer.target.buffer], { type: "video/mp4" });
  } finally {
    for (const enc of [venc, aenc]) {
      try {
        if (enc.state !== "closed") enc.close();
      } catch {
        /* já fechado */
      }
    }
  }
}

export function recorderMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  for (const t of [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4;codecs=avc1,opus",
    "video/mp4",
  ]) {
    try {
      if (MediaRecorder.isTypeSupported(t)) return t;
    } catch {
      /* ignora */
    }
  }
  return null;
}

/** Plano B (celulares sem WebCodecs): grava em tempo real, em silêncio. */
async function recordRealtime(
  p: Prepared,
  audio: ClipAudio,
  clip: ClipOptions,
  total: number,
  actx: AudioContext,
  onProgress?: Progress,
  signal?: AbortSignal,
): Promise<Blob> {
  const mime = recorderMime();
  if (!mime) throw new Error("Este celular não consegue gerar vídeo.");
  await actx.resume().catch(() => undefined);
  const cv = newStoryCanvas();
  const ctx = cv.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu desenhar o vídeo.");
  drawStoryFrame(ctx, p, clip, 0, total);
  const vstream = (cv as HTMLCanvasElement & { captureStream: (fps: number) => MediaStream }).captureStream(FPS);
  const dest = actx.createMediaStreamDestination();
  const gain = actx.createGain();
  const src = actx.createBufferSource();
  src.buffer = audio.buffer;
  src.connect(gain).connect(dest);
  const now = actx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(1, now + 0.6);
  gain.gain.setValueAtTime(1, now + clip.seconds - 1);
  gain.gain.linearRampToValueAtTime(0, now + clip.seconds);
  const stream = new MediaStream([...vstream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const rec = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 2_500_000,
    audioBitsPerSecond: 128_000,
  });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  const done = new Promise<Blob>((resolve) => {
    rec.onstop = () => resolve(new Blob(chunks, { type: "video/mp4" }));
  });
  rec.start(500);
  src.start(0, Math.max(0, clip.start - audio.from), clip.seconds + 0.5);
  const t0 = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      drawStoryFrame(ctx, p, clip, Math.min(t, clip.seconds), total);
      onProgress?.(Math.min(1, t / clip.seconds));
      if (t >= clip.seconds || signal?.aborted) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  try {
    src.stop();
  } catch {
    /* já parou */
  }
  stream.getTracks().forEach((t) => t.stop());
  if (signal?.aborted) throw abortErr();
  return done;
}

/** O celular consegue fazer vídeo? ("fast" = em segundos; "realtime" = tempo real; null = só imagem). */
export async function videoSupport(sampleRate = 48000): Promise<"fast" | "realtime" | null> {
  if (typeof window === "undefined") return null;
  if ((await pickVideoCodec()) && (await pickAudioCodec(sampleRate))) return "fast";
  return recorderMime() ? "realtime" : null;
}

/** Gera o MP4 do trecho escolhido. */
export async function makeStoryVideo(
  p: Prepared,
  audio: ClipAudio,
  clip: ClipOptions,
  total: number,
  opts: {
    actx?: AudioContext | undefined;
    onProgress?: Progress | undefined;
    signal?: AbortSignal | undefined;
  } = {},
): Promise<Blob> {
  const vcodec = await pickVideoCodec();
  const acodec = vcodec ? await pickAudioCodec(audio.buffer.sampleRate) : null;
  if (vcodec && acodec) {
    try {
      return await encodeFast(p, audio, clip, total, vcodec, acodec, opts.onProgress, opts.signal);
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      /* cai para o plano B */
    }
  }
  if (!opts.actx) throw new Error("Este celular não consegue gerar vídeo.");
  return recordRealtime(p, audio, clip, total, opts.actx, opts.onProgress, opts.signal);
}

/** Imagem (PNG) de um quadro, para celulares que não fazem vídeo. */
export async function storyImage(p: Prepared, clip: ClipOptions, total: number): Promise<Blob> {
  const cv = newStoryCanvas();
  const ctx = cv.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu desenhar a imagem.");
  drawStoryFrame(ctx, p, clip, 0, total);
  return new Promise((resolve, reject) =>
    cv.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao gerar a imagem"))), "image/png"),
  );
}
