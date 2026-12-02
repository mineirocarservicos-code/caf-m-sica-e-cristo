// Recorta os segundos escolhidos do vídeo de Status já pronto (feito pelo GitHub).
// Não codifica nada: baixa só os bytes daquele trecho e remonta um MP4 pequeno.
// Funciona igual em qualquer celular e leva 1 a 2 segundos.

import { ArrayBufferTarget, Muxer } from "@/vendor/mp4-muxer/index.js";
import type { StoryIndex } from "./storyKey";

/** Endereços do vídeo pronto: o arquivo de bytes e o índice. */
export type StoryFiles = { bin: string; idx: string };

const idxCache = new Map<string, Promise<StoryIndex>>();

function fromB64(s: string) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function loadIndex(ref: StoryFiles): Promise<StoryIndex> {
  let p = idxCache.get(ref.idx);
  if (!p) {
    p = (async () => {
      const r = await fetch(ref.idx);
      if (!r.ok) throw new Error("Vídeo indisponível");
      return (await r.json()) as StoryIndex;
    })();
    idxCache.set(ref.idx, p);
    p.catch(() => idxCache.delete(ref.idx));
  }
  return p;
}

/** Baixa o índice antes (é pequeno), para o compartilhar ficar ainda mais rápido. */
export function warmStoryIndex(ref: StoryFiles) {
  void loadIndex(ref).catch(() => undefined);
}

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

export async function cutStoryClip(
  ref: StoryFiles,
  start: number,
  seconds: number,
  onProgress?: (p: number) => void,
): Promise<Blob> {
  const idx = await loadIndex(ref);
  onProgress?.(0.15);
  const n = idx.blocks.length;
  const s0 = Math.max(0, Math.min(n - 1, Math.floor(start)));
  const s1 = Math.min(n, s0 + Math.ceil(seconds));
  const first = idx.blocks[s0]!;
  const last = idx.blocks[s1 - 1]!;
  const from = first.o;
  const to = last.o + sum(last.v) + sum(last.a) - 1;

  const r = await fetch(ref.bin, { headers: { Range: `bytes=${from}-${to}` } });
  if (!r.ok) throw new Error("Não foi possível baixar o trecho.");
  let bytes = new Uint8Array(await r.arrayBuffer());
  if (r.status === 200) bytes = bytes.subarray(from, to + 1); // servidor mandou o arquivo todo
  onProgress?.(0.8);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: "avc", width: idx.w, height: idx.h, frameRate: idx.fps },
    audio: { codec: "aac", numberOfChannels: idx.ch, sampleRate: idx.sr },
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });
  const vDur = 1e6 / idx.fps;
  const aDur = (idx.aframe / idx.sr) * 1e6;
  let firstV = true;
  let firstA = true;
  for (let b = s0; b < s1; b++) {
    const blk = idx.blocks[b]!;
    let pos = blk.o - from;
    blk.v.forEach((size, k) => {
      const ts = ((b - s0) * idx.fps + k) * vDur;
      muxer.addVideoChunkRaw(
        bytes.subarray(pos, pos + size),
        k === 0 ? "key" : "delta",
        Math.round(ts),
        Math.round(vDur),
        firstV
          ? {
              decoderConfig: {
                codec: idx.vcodec,
                codedWidth: idx.w,
                codedHeight: idx.h,
                description: fromB64(idx.vdesc),
              },
            }
          : undefined,
      );
      firstV = false;
      pos += size;
    });
    blk.a.forEach((size, k) => {
      const ts = (((blk.ai + k) * idx.aframe) / idx.sr - s0) * 1e6;
      muxer.addAudioChunkRaw(
        bytes.subarray(pos, pos + size),
        "key",
        Math.max(0, Math.round(ts)),
        Math.round(aDur),
        firstA
          ? {
              decoderConfig: {
                codec: "mp4a.40.2",
                sampleRate: idx.sr,
                numberOfChannels: idx.ch,
                description: fromB64(idx.asc),
              },
            }
          : undefined,
      );
      firstA = false;
      pos += size;
    });
  }
  muxer.finalize();
  onProgress?.(1);
  return new Blob([muxer.target.buffer], { type: "video/mp4" });
}
