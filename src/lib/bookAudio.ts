// Narração do livro: "impressão digital" do áudio (muda quando o texto ou a voz mudam).
export const BOOK_VOICE = "pt-BR-AntonioNeural";
export const BOOK_AUDIO_VERSION = 1;

export function bookAudioKey(textPath: string, voice = BOOK_VOICE): string {
  const text = JSON.stringify([BOOK_AUDIO_VERSION, textPath, voice]);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

export type BookAudio = { key: string; dir: string; voice: string; pages: number[] };

export const audioFile = (dir: string, n: number) => `${dir}/${String(n).padStart(3, "0")}.mp3`;
