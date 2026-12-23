// Estúdio: vídeo curto (9:16) com uma frase ou versículo em destaque sobre um fundo padrão
// (claro ou escuro) para TikTok e Instagram. Tudo é feito no celular; nada vai para servidor.
import { ArrayBufferTarget, Muxer } from "@/vendor/mp4-muxer/index.js";
import { fontsReady } from "./verseImage";
import { pickAudioCodec, pickVideoCodec, recorderMime, sliceAudio, type AudioCodec, type ClipAudio } from "./songStory";

/** Música de fundo opcional: pedaço já aberto e segundo em que ele começa na música. */
export type QuoteMusic = { audio: ClipAudio; start: number };

export const QUOTE_FPS = 24;
export const QUOTE_SECONDS = 50;
const W = 1080;
const H = 1920;
export const Q_W = 720;
export const Q_H = 1280;
const K = Q_W / W;

/** "clean" = fundo claro; "cafe" = fundo escuro (os nomes antigos ficam para não quebrar o que já foi salvo). */
export type QuoteStyle = "clean" | "cafe";
export const STYLE_LABEL: Record<QuoteStyle, string> = {
  clean: "Claro",
  cafe: "Escuro",
};

/** Estilos antigos que já não existem viram o claro. */
export function normalizeStyle(s: string | null | undefined): QuoteStyle {
  return s === "cafe" ? "cafe" : "clean";
}

type Palette = {
  bgUrl: string;
  bgFallback: string;
  text: string;
  accent: string;
  pillBg: string;
  pillText: string;
  line: string;
  soft: string;
};
const PALETTES: Record<QuoteStyle, Palette> = {
  clean: {
    bgUrl: "/estudio/fundo-claro.png",
    bgFallback: "#e8e4de",
    text: "#2b1a0f",
    accent: "#b0641a",
    pillBg: "#4e2f18",
    pillText: "#f4f0e8",
    line: "rgba(78,47,24,0.45)",
    soft: "rgba(78,47,24,0.6)",
  },
  cafe: {
    bgUrl: "/estudio/fundo-escuro.png",
    bgFallback: "#000000",
    text: "#f4f0e8",
    accent: "#f0914a",
    pillBg: "#f0914a",
    pillText: "#1a0f08",
    line: "rgba(244,240,232,0.5)",
    soft: "rgba(244,240,232,0.6)",
  },
};

export type QuoteScene = {
  text: string;
  reference: string;
  kicker: string; // ex.: "Versículo do dia"
  style: QuoteStyle;
  footer: string; // ex.: cafemusicaecristo.com.br
  badge?: string | undefined; // não usado (mantido por compatibilidade)
};

export type QuotePrepared = {
  scene: QuoteScene;
  pal: Palette;
  fontSize: number;
  rich: { t: string; b: boolean }[][];
  bg: HTMLImageElement | null;
};

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

const bgCache = new Map<string, Promise<HTMLImageElement | null>>();
function loadBg(url: string): Promise<HTMLImageElement | null> {
  let p = bgCache.get(url);
  if (!p) {
    p = new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = url;
    });
    bgCache.set(url, p);
  }
  return p;
}

// área do texto dentro do painel do fundo (a logo fica no canto de cima, a xícara embaixo)
const X0 = 215;
const AREA_W = 650;
const AREA_H = 900;
const TEXT_TOP = 540;

export async function prepareQuote(input: QuoteScene): Promise<QuotePrepared> {
  await fontsReady();
  const scene = { ...input, style: normalizeStyle(input.style) };
  const pal = PALETTES[scene.style];
  const bg = await loadBg(pal.bgUrl);

  // *palavra* = destaque; sem asteriscos, escolhe uma palavra-chave
  const raw = scene.text.trim();
  const marked = [...raw.matchAll(/\*([^*]+)\*/g)].map((x) => x[1]!.toLowerCase());
  const text = raw.replace(/\*/g, "");
  const m = canvas(10, 10).getContext("2d")!;
  const hi = new Set(marked.length ? marked.flatMap((w) => w.split(/\s+/)) : autoHighlight(text));
  // cada Enter que a pessoa deu vira quebra de linha no vídeo (linha em branco vira um espaço entre os blocos)
  const words: { w: string; b: boolean; br?: boolean }[] = [];
  text.split(/\r?\n/).forEach((par, pi) => {
    const ws = par.split(/\s+/).filter(Boolean);
    if (!ws.length) {
      if (pi > 0 && words.length) words.push({ w: "", b: false, br: true });
      return;
    }
    ws.forEach((w, wi) => words.push({ w, b: hi.has(w.toLowerCase().replace(/[^\p{L}]/gu, "")), ...(wi === 0 && pi > 0 && words.length ? { br: true } : {}) }));
  });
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
    for (const { w, b, br } of words) {
      if (br) {
        rich.push(line);
        line = [];
        wLine = 0;
        if (!w) continue;
      }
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
  return { scene, pal, fontSize: size, rich, bg };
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

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Desenha um quadro (canvas de 720 × 1280). `t` = segundos desde o início. */
export function drawQuoteFrame(ctx: CanvasRenderingContext2D, p: QuotePrepared, _t: number, _frame = 0) {
  const { pal, scene } = p;
  // Tudo já aparece desde o primeiro quadro: é ele que o WhatsApp mostra de capa do vídeo.
  const t = 60;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.textBaseline = "alphabetic";
  if (p.bg) {
    ctx.drawImage(p.bg, 0, 0, W, H);
  } else {
    ctx.fillStyle = pal.bgFallback;
    ctx.fillRect(0, 0, W, H);
  }

  // selo com o título
  const label = "CAFÉ, MÚSICA E CRISTO"; // o selo sempre leva o nome do projeto
  ctx.font = "800 36px Inter, sans-serif";
  const bw = ctx.measureText(label).width + 64;
  ctx.globalAlpha = ease(t / 0.6);
  rr(ctx, X0, 410, bw, 76, 22);
  ctx.fillStyle = pal.pillBg;
  ctx.fill();
  ctx.fillStyle = pal.pillText;
  ctx.textAlign = "left";
  ctx.fillText(label, X0 + 32, 461);
  ctx.globalAlpha = 1;

  // texto, linha por linha, com a palavra de destaque
  const lh = p.fontSize * 1.24;
  p.rich.forEach((line, i) => {
    const a = ease((t - 0.6 - i * 0.5) / 0.7);
    if (a <= 0) return;
    ctx.globalAlpha = a;
    let x = X0;
    const y = TEXT_TOP + i * lh + p.fontSize + (1 - a) * 30;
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
  const endY = TEXT_TOP + p.rich.length * lh;
  const ra = ease((t - 0.9 - p.rich.length * 0.5) / 0.7);
  if (ra > 0 && scene.reference) {
    ctx.globalAlpha = ra;
    ctx.font = "700 38px Inter, sans-serif";
    const rw = ctx.measureText(scene.reference).width + 56;
    const ry = Math.min(1540, endY + 50);
    rr(ctx, X0, ry, rw, 70, 20);
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = pal.text;
    ctx.fillText(scene.reference, X0 + 28, ry + 49);
    ctx.globalAlpha = 1;
  }

  // rodapé, ao lado da xícara do fundo
  ctx.textAlign = "left";
  ctx.font = "600 32px Inter, sans-serif";
  ctx.fillStyle = pal.soft;
  ctx.fillText(scene.footer, 360, 1775);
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
  venc.configure({ codec: vcodec, width: Q_W, height: Q_H, bitrate: 1_500_000, framerate: QUOTE_FPS, avc: { format: "avc" } });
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
      // o quadro é sempre o mesmo: desenha uma vez só (mais rápido) e reaproveita nos demais
      if (i === 0) drawQuoteFrame(ctx, p, 0, 0);
      const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / QUOTE_FPS), duration: Math.round(1e6 / QUOTE_FPS) });
      venc.encode(f, { keyFrame: i % (QUOTE_FPS * 10) === 0 });
      f.close();
      if (i % 6 === 0) onProgress?.(i / frames);
      while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
      if (i % 60 === 0) await new Promise((r) => setTimeout(r, 0));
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
