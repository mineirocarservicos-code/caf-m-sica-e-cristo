// Roda dentro do navegador (no GitHub Actions): desenha o vídeo da música inteira
// com o MESMO desenho do site (disco, capa, letra sincronizada) e codifica em H.264.
import { drawStoryFrame, newStoryCanvas, prepareStory, type Cue } from "../../src/lib/songStory";

type Input = {
  title: string;
  artist: string;
  coverUrl: string | null;
  url: string;
  cues: Cue[];
  duration: number;
  fps: number;
  width: number;
  height: number;
  bitrate: number;
};

declare global {
  interface Window {
    renderSong: (i: Input) => Promise<{ codec: string; desc: string; sizes: number[]; keys: number[]; total: number }>;
    takeBytes: (from: number, to: number) => string;
    __bytes: Uint8Array;
  }
}

function b64(u8: Uint8Array) {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
}

window.takeBytes = (from, to) => b64(window.__bytes.subarray(from, to));

window.renderSong = async (inp) => {
  const p = await prepareStory({ title: inp.title, artist: inp.artist, coverUrl: inp.coverUrl, url: inp.url });
  if (inp.coverUrl && !p.cover) console.error("a capa da música não carregou; o disco saiu com o rótulo padrão");
  const big = newStoryCanvas();
  const bctx = big.getContext("2d")!;
  const small = document.createElement("canvas");
  small.width = inp.width;
  small.height = inp.height;
  const sctx = small.getContext("2d")!;
  sctx.imageSmoothingQuality = "high";

  let codec = "";
  for (const c of ["avc1.42e01f", "avc1.4d401f", "avc1.42001f"]) {
    const r = await VideoEncoder.isConfigSupported({ codec: c, width: inp.width, height: inp.height, bitrate: inp.bitrate, framerate: inp.fps, avc: { format: "avc" } });
    if (r.supported) {
      codec = c;
      break;
    }
  }
  if (!codec) throw new Error("H.264 indisponível");

  const chunks: Uint8Array[] = [];
  const sizes: number[] = [];
  const keys: number[] = [];
  let desc = "";
  let failure: unknown = null;
  const enc = new VideoEncoder({
    output: (chunk, meta) => {
      const d = new Uint8Array(chunk.byteLength);
      chunk.copyTo(d);
      chunks.push(d);
      sizes.push(d.length);
      keys.push(chunk.type === "key" ? 1 : 0);
      const dd = meta?.decoderConfig?.description;
      if (dd && !desc) desc = b64(dd instanceof ArrayBuffer ? new Uint8Array(dd) : new Uint8Array((dd as ArrayBufferView).buffer, (dd as ArrayBufferView).byteOffset, (dd as ArrayBufferView).byteLength));
    },
    error: (e) => {
      failure = e;
    },
  });
  enc.configure({
    codec,
    width: inp.width,
    height: inp.height,
    bitrate: inp.bitrate,
    bitrateMode: "variable",
    latencyMode: "quality",
    framerate: inp.fps,
    avc: { format: "avc" },
  });
  const n = Math.ceil(inp.duration * inp.fps);
  const clip = { start: 0, seconds: inp.duration, cues: inp.cues };
  for (let i = 0; i < n; i++) {
    if (failure) throw failure;
    drawStoryFrame(bctx, p, clip, i / inp.fps, inp.duration);
    const same = big.width === inp.width && big.height === inp.height;
    if (!same) sctx.drawImage(big, 0, 0, inp.width, inp.height);
    const f = new VideoFrame(same ? big : small, { timestamp: Math.round((i * 1e6) / inp.fps), duration: Math.round(1e6 / inp.fps) });
    enc.encode(f, { keyFrame: i % inp.fps === 0 });
    f.close();
    while (enc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 2));
  }
  await enc.flush();
  if (failure) throw failure;
  const total = sizes.reduce((a, b) => a + b, 0);
  const all = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) {
    all.set(c, o);
    o += c.length;
  }
  window.__bytes = all;
  return { codec, desc, sizes, keys, total };
};
