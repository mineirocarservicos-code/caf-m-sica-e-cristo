import type { Track } from "@/lib/api";
import { setMusicOverride } from "@/lib/sfx";

// Player de música dos jogos: um só aparelho de áudio para todos os jogos.
// Toca enquanto a pessoa estiver nas telas de jogos e fecha ao sair delas.
type State = { track: Track | null; playing: boolean; list: Track[] };
let audio: HTMLAudioElement | null = null;
let state: State = { track: null, playing: false, list: [] };
const subs = new Set<() => void>();

function emit(next: Partial<State>) {
  state = { ...state, ...next };
  setMusicOverride(state.playing);
  subs.forEach((f) => f());
}

function el(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.loop = false;
    audio.addEventListener("ended", () => nextTrack());
    audio.addEventListener("pause", () => emit({ playing: false }));
    audio.addEventListener("playing", () => emit({ playing: true }));
  }
  return audio;
}

export function gameMusicState(): State { return state; }
export function subscribeGameMusic(f: () => void): () => void {
  subs.add(f);
  return () => { subs.delete(f); };
}

export function playGameTrack(t: Track, list: Track[]) {
  const a = el();
  a.src = t.audioUrl;
  a.volume = 0.8;
  emit({ track: t, list });
  void a.play().catch(() => emit({ playing: false }));
}
export function toggleGameMusic() {
  const a = el();
  if (!state.track) return;
  if (a.paused) void a.play().catch(() => undefined);
  else a.pause();
}
export function nextTrack() {
  const { list, track } = state;
  if (!list.length) return;
  const i = list.findIndex((x) => x.id === track?.id);
  playGameTrack(list[(i + 1) % list.length]!, list);
}
export function stopGameMusic() {
  if (audio) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
  emit({ track: null, playing: false });
}
