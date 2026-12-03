// Baixar a música em MP3, já com nome da faixa, cantor e compositor gravados no arquivo.
import { downloadBlob } from "./verseImage";

export type SongFileInfo = {
  title: string;
  artist?: string | undefined;
  composer?: string | undefined;
  chapter?: number | null | undefined;
  audioUrl: string;
  coverUrl?: string | null | undefined;
};

const ALBUM = "Café, Música e Cristo";

function utf16(text: string): number[] {
  const out = [0xff, 0xfe]; // marca de ordem (BOM), little-endian
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    out.push(c & 0xff, c >> 8);
  }
  return out;
}

function frame(id: string, body: number[]): number[] {
  const size = body.length;
  return [
    ...Array.from(id, (c) => c.charCodeAt(0)),
    (size >>> 24) & 0xff,
    (size >>> 16) & 0xff,
    (size >>> 8) & 0xff,
    size & 0xff,
    0,
    0,
    ...body,
  ];
}

const textFrame = (id: string, text: string) => frame(id, [1, ...utf16(text)]);

function pictureFrame(jpeg: Uint8Array, mime: string): number[] {
  const head = [0, ...Array.from(mime, (c) => c.charCodeAt(0)), 0, 3, 0];
  const out = new Uint8Array(head.length + jpeg.length);
  out.set(head, 0);
  out.set(jpeg, head.length);
  return frame("APIC", Array.from(out));
}

/** Monta uma etiqueta ID3v2.3 (nome, cantor, compositor, álbum, número da faixa e capa). */
export function buildId3(info: SongFileInfo, cover: { data: Uint8Array; mime: string } | null): Uint8Array {
  const frames: number[] = [];
  const push = (f: number[]) => {
    for (let i = 0; i < f.length; i++) frames.push(f[i]!);
  };
  push(textFrame("TIT2", info.title));
  if (info.artist) push(textFrame("TPE1", info.artist));
  if (info.artist) push(textFrame("TPE2", info.artist));
  if (info.composer) push(textFrame("TCOM", info.composer));
  push(textFrame("TALB", ALBUM));
  if (info.chapter) push(textFrame("TRCK", String(info.chapter)));
  if (cover) push(pictureFrame(cover.data, cover.mime));
  const size = frames.length;
  const header = [
    0x49, 0x44, 0x33, 3, 0, 0,
    (size >>> 21) & 0x7f,
    (size >>> 14) & 0x7f,
    (size >>> 7) & 0x7f,
    size & 0x7f,
  ];
  const out = new Uint8Array(header.length + frames.length);
  out.set(header, 0);
  out.set(frames, header.length);
  return out;
}

/** Tamanho de uma etiqueta ID3v2 que já exista no começo do arquivo (para trocar pela nossa). */
function existingTagSize(b: Uint8Array): number {
  if (b.length > 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    return 10 + ((b[6]! & 0x7f) << 21) + ((b[7]! & 0x7f) << 14) + ((b[8]! & 0x7f) << 7) + (b[9]! & 0x7f);
  }
  return 0;
}

export function songFileName(info: Pick<SongFileInfo, "title" | "artist">): string {
  const clean = (t: string) => t.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();
  const parts = [clean(info.title), info.artist ? clean(info.artist) : ""].filter(Boolean);
  return `${parts.join(" - ") || "musica"}.mp3`;
}

async function fetchCover(url: string | null | undefined) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const mime = (res.headers.get("content-type") ?? "").split(";")[0]!.trim();
    if (mime !== "image/jpeg" && mime !== "image/png") return null;
    const data = new Uint8Array(await res.arrayBuffer());
    return data.length > 0 && data.length < 1_500_000 ? { data, mime } : null;
  } catch {
    return null;
  }
}

export async function downloadSongMp3(info: SongFileInfo): Promise<void> {
  const res = await fetch(info.audioUrl);
  if (!res.ok) throw new Error("Não foi possível baixar agora.");
  const audio = new Uint8Array(await res.arrayBuffer());
  const cover = await fetchCover(info.coverUrl);
  const tag = buildId3(info, cover);
  const body = audio.subarray(existingTagSize(audio));
  const blob = new Blob([tag.slice().buffer, body.slice().buffer], { type: "audio/mpeg" });
  downloadBlob(blob, songFileName(info));
}
