// Roda no navegador (GitHub Actions): desenha, quadro a quadro, o vídeo da música com o
// MESMO desenho do site (disco girando, capa, letra passando e barra de progresso),
// o mesmo dos vídeos de Status. O metricool.mjs junta os quadros com a música no ffmpeg.
import { drawStoryFrame, newStoryCanvas, prepareStory, type Cue, type Prepared } from "../../src/lib/songStory";

type Input = { title: string; artist: string; coverUrl: string | null; url: string; cues: Cue[]; duration: number; width: number; height: number };

declare global {
  interface Window {
    discoPrep: (i: Input) => Promise<boolean>;
    discoFrame: (t: number) => string;
  }
}

let P: Prepared;
let big: HTMLCanvasElement;
let small: HTMLCanvasElement;
let clip: { start: number; seconds: number; cues: Cue[] };
let total = 0;

window.discoPrep = async (inp) => {
  P = await prepareStory({ title: inp.title, artist: inp.artist, coverUrl: inp.coverUrl, url: inp.url });
  if (inp.coverUrl && !P.cover) console.error("a capa da música não carregou; o disco saiu com o rótulo padrão");
  big = newStoryCanvas();
  small = document.createElement("canvas");
  small.width = inp.width;
  small.height = inp.height;
  clip = { start: 0, seconds: inp.duration, cues: inp.cues };
  total = inp.duration;
  return true;
};

window.discoFrame = (t) => {
  drawStoryFrame(big.getContext("2d")!, P, clip, t, total);
  const s = small.getContext("2d")!;
  s.imageSmoothingQuality = "high";
  s.drawImage(big, 0, 0, small.width, small.height);
  return small.toDataURL("image/jpeg", 0.88).split(",")[1]!;
};
