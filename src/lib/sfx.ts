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

// ---------------- música de fundo (adrenalina) ----------------
// Sequenciador simples: bumbo, contratempo, baixo e arpejo, em lá menor, feito só com o navegador.
let musTimer: number | null = null;
let musNext = 0;
let musStep = 0;
let musTempo = 150;
let musBus: GainNode | null = null;
let musOverride = false;
/** Quando uma música do site está tocando, a música sintética de fundo fica quieta. */
export function setMusicOverride(v: boolean): void { musOverride = v; }
const ROOTS = [110, 87.31, 130.81, 98];
const THIRD = [1.1892, 1.2599, 1.2599, 1.2599];
const ARP = [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 2, 1, 2, 3];

function mtone(freq: number, at: number, dur: number, type: OscillatorType, vol: number): void {
  if (!ctx || !musBus) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(musBus);
  o.start(at);
  o.stop(at + dur + 0.03);
}

function musSchedule(): void {
  if (!ctx || !musBus) return;
  while (musNext < ctx.currentTime + 0.2) {
    if (musNext < ctx.currentTime - 0.3) musNext = ctx.currentTime + 0.05;
    const step = musStep % 16;
    const chord = Math.floor(musStep / 16) % 4;
    const root = ROOTS[chord]!;
    const t = musNext;
    const len = 60 / musTempo / 4;
    if (!sfxMuted() && !musOverride) {
      if (step % 4 === 0) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(musBus);
        o.start(t);
        o.stop(t + 0.2);
      }
      if (step % 4 === 2) mtone(7000, t, 0.03, "square", 0.05);
      if (step % 2 === 0) mtone(step === 6 || step === 14 ? root * 2 : root, t, len * 1.6, "sawtooth", 0.16);
      const k = ARP[step]!;
      const f = root * 4 * (k === 0 ? 1 : k === 1 ? THIRD[chord]! : k === 2 ? 1.4983 : 2);
      mtone(f, t, len * 0.9, "square", 0.045);
    }
    musNext += len;
    musStep += 1;
  }
}

export function startMusic(): void {
  if (typeof window === "undefined" || musTimer !== null) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    musBus = ctx.createGain();
    musBus.gain.value = 0.22;
    musBus.connect(ctx.destination);
    musStep = 0;
    musNext = ctx.currentTime + 0.1;
    musTimer = window.setInterval(musSchedule, 40);
  } catch { /* sem áudio */ }
}

export function stopMusic(): void {
  if (musTimer !== null) window.clearInterval(musTimer);
  musTimer = null;
  try { musBus?.disconnect(); } catch { /* já desligado */ }
  musBus = null;
}

/** Deixa a música mais rápida (turbo) ou normal. */
export function setMusicTempo(bpm: number): void {
  musTempo = bpm;
}
