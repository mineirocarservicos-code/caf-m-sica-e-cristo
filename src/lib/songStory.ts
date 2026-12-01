// "Cartão de Status" da música: imagem (ou vídeo curto com o disco girando e a
// música tocando) no formato vertical 9:16, para WhatsApp Status, Instagram
// Stories e afins. Tudo é gerado no próprio celular, sem servidor.

import { COLORS, drawLogo, drawWordmark, fontsReady, loadImage, wrap } from "./verseImage";

export type SongStoryData = {
  title: string;
  artist?: string | undefined;
  coverUrl: string | null;
  audioUrl?: string | undefined;
  /** Link completo da música (ex.: https://cafemusicaecristo.com.br/m/slug). */
  url: string;
  /** Duração total da música em segundos (se souber). */
  duration?: number | null | undefined;
};

const W = 1080;
const H = 1920;
const VINYL = { x: 540, y: 700, r: 360 };

type Prepared = {
  base: HTMLCanvasElement; // fundo + textos (parte que não se mexe)
  cover: HTMLImageElement | null;
  data: SongStoryData;
};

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
  // escurece para o texto ficar legível
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(18,13,10,0.55)");
  g.addColorStop(0.45, "rgba(18,13,10,0.45)");
  g.addColorStop(0.7, "rgba(18,13,10,0.82)");
  g.addColorStop(1, "rgba(18,13,10,0.96)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // brilho caramelo atrás do disco
  const glow = ctx.createRadialGradient(VINYL.x, VINYL.y, VINYL.r * 0.6, VINYL.x, VINYL.y, VINYL.r * 1.5);
  glow.addColorStop(0, "rgba(227,168,92,0.35)");
  glow.addColorStop(1, "rgba(227,168,92,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

function drawStatic(ctx: CanvasRenderingContext2D, data: SongStoryData, cover: HTMLImageElement | null) {
  drawBackdrop(ctx, cover);

  // topo: logo + nome
  drawLogo(ctx, 80, 130, 84);
  drawWordmark(ctx, 184, 172, 40);
  ctx.save();
  ctx.font = "600 26px Inter, sans-serif";
  ctx.fillStyle = COLORS.brand;
  ctx.textBaseline = "middle";
  ctx.fillText("TOCANDO AGORA", 186, 222);
  ctx.restore();

  // título
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.cream;
  let size = 78;
  ctx.font = `800 ${size}px Inter, sans-serif`;
  let lines = wrap(ctx, data.title, 900);
  if (lines.length > 2) {
    size = 62;
    ctx.font = `800 ${size}px Inter, sans-serif`;
    lines = wrap(ctx, data.title, 920).slice(0, 2);
  }
  let y = 1200;
  for (const l of lines) {
    ctx.fillText(l, W / 2, y);
    y += size * 1.15;
  }
  if (data.artist) {
    ctx.font = "500 40px Inter, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(data.artist, W / 2, y + 6);
  }
  ctx.restore();

  // controles (anterior, pausa, próxima)
  const cy = 1545;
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
  ctx.arc(W / 2, cy, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brandInk;
  ctx.fillRect(W / 2 - 22, cy - 26, 14, 52);
  ctx.fillRect(W / 2 + 8, cy - 26, 14, 52);
  ctx.restore();

  // link
  const link = prettyUrl(data.url);
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "600 30px Inter, sans-serif";
  ctx.fillStyle = COLORS.cream;
  ctx.fillText("Ouça a música completa em", W / 2, 1690);
  let ls = 38;
  ctx.font = `800 ${ls}px Inter, sans-serif`;
  while (ctx.measureText(link).width > 860 && ls > 24) {
    ls -= 2;
    ctx.font = `800 ${ls}px Inter, sans-serif`;
  }
  const lw = Math.min(960, ctx.measureText(link).width + 80);
  ctx.fillStyle = COLORS.brand;
  roundRect(ctx, (W - lw) / 2, 1718, lw, 80, 40);
  ctx.fill();
  ctx.fillStyle = COLORS.brandInk;
  ctx.textBaseline = "middle";
  ctx.fillText(link, W / 2, 1759);
  ctx.restore();
}

function drawVinyl(ctx: CanvasRenderingContext2D, cover: HTMLImageElement | null, angle: number) {
  const { x, y, r } = VINYL;
  ctx.save();
  // sombra
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = "#0a0807";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // sulcos
  ctx.save();
  ctx.lineWidth = 2;
  for (let rr = r * 0.42; rr < r * 0.97; rr += 9) {
    ctx.strokeStyle = `rgba(255,255,255,${0.035 + ((rr / 9) % 3) * 0.012})`;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // selo central (capa) girando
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
    ctx.font = "800 32px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Café, Música", 0, -20);
    ctx.fillText("e Cristo", 0, 22);
  }
  ctx.restore();

  // furo
  ctx.fillStyle = "#0a0807";
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();

  // reflexo fixo (dá a sensação de vinil de verdade)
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
  ctx.strokeStyle = "#cfc6b8";
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(960, 330);
  ctx.lineTo(905, 640);
  ctx.lineTo(835, 760);
  ctx.stroke();
  ctx.fillStyle = "#e9e2d6";
  ctx.beginPath();
  ctx.arc(960, 330, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.brand;
  ctx.beginPath();
  ctx.arc(960, 330, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(835, 760);
  ctx.rotate(-0.5);
  ctx.fillStyle = "#e9e2d6";
  roundRect(ctx, -22, -14, 52, 40, 8);
  ctx.fill();
  ctx.restore();
}

function drawProgress(ctx: CanvasRenderingContext2D, pos: number, total: number) {
  const x0 = 140;
  const x1 = 940;
  const y = 1415;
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
  ctx.arc(x0 + (x1 - x0) * p, y, 16, 0, Math.PI * 2);
  ctx.fill();
  if (total > 0) {
    ctx.font = "500 28px Inter, sans-serif";
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "left";
    ctx.fillText(fmt(pos), x0, y + 52);
    ctx.textAlign = "right";
    ctx.fillText(fmt(total), x1, y + 52);
  }
  ctx.restore();
}

async function prepare(data: SongStoryData): Promise<Prepared> {
  await fontsReady();
  const cover = data.coverUrl ? await loadImage(data.coverUrl) : null;
  const base = document.createElement("canvas");
  base.width = W;
  base.height = H;
  const ctx = base.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu desenhar a imagem.");
  drawStatic(ctx, data, cover);
  return { base, cover, data };
}

function drawFrame(ctx: CanvasRenderingContext2D, p: Prepared, angle: number, pos: number, total: number) {
  ctx.drawImage(p.base, 0, 0);
  drawVinyl(ctx, p.cover, angle);
  drawProgress(ctx, pos, total);
}

/** Imagem 1080 × 1920 (PNG) do player com o disco. */
export async function renderSongStoryImage(data: SongStoryData, position = 0): Promise<Blob> {
  const p = await prepare(data);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu desenhar a imagem.");
  const total = data.duration ?? 0;
  drawFrame(ctx, p, 0.6, total > 0 ? Math.min(position, total) : 0, total);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao gerar a imagem"))), "image/png"),
  );
}

/** Formato de vídeo que o WhatsApp aceita (MP4). Retorna null se o celular não grava MP4. */
export function videoMimeType(): string | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") return null;
  const c = document.createElement("canvas") as HTMLCanvasElement & { captureStream?: unknown };
  if (typeof c.captureStream !== "function") return null;
  const types = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4;codecs=avc1,opus",
    "video/mp4;codecs=avc1",
    "video/mp4",
  ];
  for (const t of types) {
    try {
      if (MediaRecorder.isTypeSupported(t)) return t;
    } catch {
      /* ignora */
    }
  }
  return null;
}

/**
 * Grava um vídeo curto (padrão 15 s) com o disco girando e o trecho da música
 * tocando. A gravação acontece em tempo real, em silêncio (não sai som no celular).
 */
export async function recordSongStoryVideo(
  data: SongStoryData,
  opts: {
    seconds?: number | undefined;
    startAt?: number | undefined;
    onProgress?: ((p: number) => void) | undefined;
    signal?: AbortSignal | undefined;
  } = {},
): Promise<Blob> {
  const mime = videoMimeType();
  if (!mime) throw new Error("Este celular não consegue gerar o vídeo. Use a imagem.");
  const seconds = opts.seconds ?? 15;

  // O áudio precisa ser criado logo no toque do botão (regra dos navegadores).
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const actx = new AC();
  void actx.resume();

  try {
    const [p, buffer] = await Promise.all([
      prepare(data),
      (async () => {
        if (!data.audioUrl) return null;
        try {
          const res = await fetch(data.audioUrl);
          if (!res.ok) return null;
          return await actx.decodeAudioData(await res.arrayBuffer());
        } catch {
          return null;
        }
      })(),
    ]);
    if (opts.signal?.aborted) throw new DOMException("Cancelado", "AbortError");

    const total = buffer?.duration ?? data.duration ?? 0;
    let startAt = opts.startAt ?? 0;
    if (total > 0) startAt = Math.max(0, Math.min(startAt, total - seconds));

    // vídeo em 720 × 1280 (leve, rápido para enviar)
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não conseguiu desenhar o vídeo.");
    ctx.scale(720 / W, 1280 / H);
    drawFrame(ctx, p, 0, startAt, total);

    const videoStream = (canvas as HTMLCanvasElement & { captureStream: (fps: number) => MediaStream }).captureStream(30);
    const tracks = [...videoStream.getVideoTracks()];
    let source: AudioBufferSourceNode | null = null;
    if (buffer) {
      const dest = actx.createMediaStreamDestination();
      const gain = actx.createGain();
      source = actx.createBufferSource();
      source.buffer = buffer;
      source.connect(gain).connect(dest);
      const now = actx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + 0.8);
      gain.gain.setValueAtTime(1, now + seconds - 1.5);
      gain.gain.linearRampToValueAtTime(0, now + seconds);
      tracks.push(...dest.stream.getAudioTracks());
    }
    const stream = new MediaStream(tracks);
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 2_500_000,
      audioBitsPerSecond: 128_000,
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mime.split(";")[0] ?? "video/mp4" }));
    });

    recorder.start(500);
    source?.start(0, startAt, seconds + 0.5);
    const t0 = performance.now();
    await new Promise<void>((resolve) => {
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        // 33⅓ rotações por minuto
        drawFrame(ctx, p, t * ((Math.PI * 2 * 33.3) / 60), startAt + t, total);
        opts.onProgress?.(Math.min(1, t / seconds));
        if (t >= seconds || opts.signal?.aborted) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    recorder.stop();
    try {
      source?.stop();
    } catch {
      /* já parou */
    }
    stream.getTracks().forEach((t) => t.stop());
    if (opts.signal?.aborted) throw new DOMException("Cancelado", "AbortError");
    return await done;
  } finally {
    void actx.close();
  }
}
