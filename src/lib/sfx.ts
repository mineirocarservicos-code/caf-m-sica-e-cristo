// Sons curtinhos do quiz, feitos com o próprio navegador (sem arquivos de áudio).
let ctx: AudioContext | null = null;
const KEY = "cmc-sfx-mute";

export function sfxMuted(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}
export function setSfxMuted(m: boolean): void {
  try { localStorage.setItem(KEY, m ? "1" : "0"); } catch { /* sem armazenamento */ }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.18): void {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export type SfxKind = "right" | "wrong" | "tick" | "timeout" | "win" | "click" | "beep" | "beepHi" | "flip" | "swish" | "coin" | "crash" | "turbo" | "start" | "engine" | "shuffle";

export function sfx(kind: SfxKind): void {
  if (typeof window === "undefined" || sfxMuted()) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    if (kind === "right") { tone(659, 0, 0.14, "triangle"); tone(880, 0.12, 0.14, "triangle"); tone(1319, 0.24, 0.28, "triangle"); }
    else if (kind === "wrong") { tone(220, 0, 0.18, "sawtooth", 0.12); tone(165, 0.16, 0.3, "sawtooth", 0.12); }
    else if (kind === "tick") tone(1000, 0, 0.06, "square", 0.07);
    else if (kind === "click") tone(700, 0, 0.05, "triangle", 0.1);
    else if (kind === "beep") tone(880, 0, 0.09, "sine", 0.16);
    else if (kind === "beepHi") { tone(1320, 0, 0.1, "square", 0.1); }
    else if (kind === "flip") { tone(420, 0, 0.05, "triangle", 0.12); tone(640, 0.05, 0.07, "triangle", 0.12); }
    else if (kind === "swish") { tone(300, 0, 0.05, "sawtooth", 0.05); tone(520, 0.04, 0.07, "sawtooth", 0.05); }
    else if (kind === "coin") { tone(988, 0, 0.07, "square", 0.08); tone(1319, 0.07, 0.16, "square", 0.08); }
    else if (kind === "crash") { tone(120, 0, 0.12, "sawtooth", 0.2); tone(80, 0.08, 0.3, "square", 0.16); tone(180, 0.02, 0.1, "sawtooth", 0.1); }
    else if (kind === "turbo") { tone(330, 0, 0.1, "sawtooth", 0.1); tone(495, 0.08, 0.1, "sawtooth", 0.1); tone(660, 0.16, 0.1, "sawtooth", 0.1); tone(990, 0.24, 0.3, "triangle", 0.14); }
    else if (kind === "start") { tone(440, 0, 0.12, "square", 0.1); tone(440, 0.3, 0.12, "square", 0.1); tone(880, 0.6, 0.3, "square", 0.12); }
    else if (kind === "engine") tone(70 + Math.random() * 12, 0, 0.09, "sawtooth", 0.05);
    else if (kind === "shuffle") { for (let i = 0; i < 6; i++) tone(300 + i * 60, i * 0.06, 0.05, "triangle", 0.08); }
    else if (kind === "timeout") { tone(300, 0, 0.2, "square", 0.1); tone(200, 0.2, 0.4, "square", 0.1); }
    else { tone(523, 0, 0.15, "triangle"); tone(659, 0.15, 0.15, "triangle"); tone(784, 0.3, 0.15, "triangle"); tone(1047, 0.45, 0.5, "triangle"); }
  } catch { /* sem áudio */ }
}
