// "Impressão digital" do vídeo de Status de uma música: muda quando muda algo que
// aparece no vídeo (áudio, capa, título, cantor, link ou letra sincronizada).
// Assim o vídeo pronto é refeito sozinho quando você edita a música.

export const STORY_RENDER_VERSION = 4; // 4: sem a xícara; capa do disco com o tipo certo

export type StoryKeyInput = {
  slug: string;
  title: string;
  artist?: string | null | undefined;
  audio_path: string | null;
  cover_path: string | null;
  lyrics_sync?: unknown;
};

export function storyKey(s: StoryKeyInput): string {
  const text = JSON.stringify([
    STORY_RENDER_VERSION,
    s.slug,
    s.title,
    s.artist ?? "",
    s.audio_path ?? "",
    s.cover_path ?? "",
    s.lyrics_sync ?? null,
  ]);
  // FNV-1a 64 bits (em duas metades de 32), suficiente para detectar mudanças
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

/** Índice do vídeo pronto (gerado pelo GitHub). Um bloco por segundo. */
export type StoryIndex = {
  v: 1;
  fps: number;
  w: number;
  h: number;
  vcodec: string;
  /** avcC em base64 */
  vdesc: string;
  sr: number;
  ch: number;
  /** AudioSpecificConfig (AAC) em base64 */
  asc: string;
  /** amostras por quadro de áudio (AAC = 1024) */
  aframe: number;
  /** blocos de 1 segundo: o = posição no arquivo, v = tamanhos dos quadros de vídeo
   *  (o primeiro é quadro-chave), a = tamanhos dos quadros de áudio, ai = índice do 1º quadro de áudio */
  blocks: { o: number; v: number[]; a: number[]; ai: number }[];
};

export type StoryVideoRef = { key: string; bin: string; idx: string };
