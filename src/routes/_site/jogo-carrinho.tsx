import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, Info, Pause, Play, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { pageMeta } from "@/lib/ssr";
import { setMusicTempo, sfx, startMusic, stopMusic } from "@/lib/sfx";
import { MuteButton } from "@/components/site/MuteButton";
import { GameResult } from "@/components/site/GameResult";
import { makeGameCard } from "@/lib/gameCard";

export const Route = createFileRoute("/_site/jogo-carrinho")({
  head: () => ({
    meta: pageMeta({
      title: "Corrida na Estrada de Jericó",
      description: "Jogo de carrinho: desvie das pedras e dos bichos do deserto e pegue as frutas da terra prometida.",
      path: "/jogo-carrinho",
    }),
  }),
  component: Carrinho,
});

// Pseudo-3D em canvas: a estrada converge para o horizonte e tudo cresce conforme chega perto.
const FRUITS = ["🍇", "🍎", "🫒", "🍐", "🍊", "🍋"];
const ZFAR = 20;
const BEST_KEY = "cmc-carrinho-best";
const MAX_LIVES = 5;
// Corações de cada vida: bateu, um coração apaga; apagou o último, perde a vida.
const MAX_HEARTS = 3;
const HIT_PENALTY = 20;

type Diff = "facil" | "medio" | "dificil";
const DIFFS: Record<Diff, { label: string; base: number; max: number; ramp: number; gap: number; two: number }> = {
  facil: { label: "Fácil", base: 3.6, max: 6.4, ramp: 0.004, gap: 11, two: 0.06 },
  medio: { label: "Médio", base: 4.6, max: 8, ramp: 0.006, gap: 9.5, two: 0.2 },
  dificil: { label: "Difícil", base: 5.8, max: 9.8, ramp: 0.008, gap: 8, two: 0.38 },
};

type Level = {
  name: string;
  sky: [string, string, string];
  mount: [string, string];
  ground: [string, string];
  road: [string, string];
  curve: number;
  night?: boolean;
  sea?: boolean;
  decos: string[];
  obs: { e: string; s: number }[];
};
const LEVELS: Level[] = [
  { name: "Estrada de Jericó", sky: ["#5fb4ee", "#bfe3f7", "#ffeab8"], mount: ["#b99370", "#d1ad85"], ground: ["#f0d49a", "#dcb36f"], road: ["#6a6a73", "#62626b"], curve: 0, decos: ["🌴", "🌴", "🪨", "🌵", "🌳"], obs: [{ e: "🪨", s: 1.15 }, { e: "🐍", s: 1 }, { e: "🦂", s: 1 }, { e: "🐪", s: 1.4 }] },
  { name: "Entardecer no deserto", sky: ["#ff8a5c", "#ffb877", "#ffe0a3"], mount: ["#8a4a3a", "#b8745a"], ground: ["#e8b478", "#c98a50"], road: ["#5a5560", "#524d58"], curve: 0, decos: ["🌴", "🌵", "🪨", "🌴"], obs: [{ e: "🪨", s: 1.15 }, { e: "🐍", s: 1 }, { e: "🦂", s: 1 }, { e: "🐪", s: 1.4 }] },
  { name: "Noite de estrelas", sky: ["#0a1030", "#1b2a5a", "#34447a"], mount: ["#1d2447", "#2a3260"], ground: ["#4a4a5a", "#3a3a4a"], road: ["#2e2e3a", "#282833"], curve: 0, night: true, decos: ["🌴", "🌵", "🌳"], obs: [{ e: "🪨", s: 1.15 }, { e: "🦂", s: 1 }, { e: "🦉", s: 1 }, { e: "🐺", s: 1.2 }] },
  { name: "Estrada das curvas", sky: ["#7ec8f0", "#d4efff", "#fff3c4"], mount: ["#8fb08a", "#a8c9a0"], ground: ["#b4d884", "#8dbf5e"], road: ["#6a6a73", "#62626b"], curve: 1.15, decos: ["🌳", "🌲", "🌴", "🌳"], obs: [{ e: "🪨", s: 1.15 }, { e: "🐑", s: 1.1 }, { e: "🐪", s: 1.4 }, { e: "🐍", s: 1 }] },
  { name: "Dentro do Mar Vermelho", sky: ["#16385e", "#2f6a9a", "#9fd0e8"], mount: ["#245a86", "#2f78a8"], ground: ["#1a5f94", "#0b2d52"], road: ["#d8bf86", "#cdb37a"], curve: 0.5, sea: true, decos: ["🐟", "🐠", "🦀", "🐚", "🌊", "🐙"], obs: [{ e: "🪨", s: 1.15 }, { e: "🦀", s: 1 }, { e: "🐙", s: 1.2 }, { e: "🦈", s: 1.4 }] },
];
const CRASH_MSG = ["Calma, irmão! Vai na fé! 🙏", "Levanta que Deus tá contigo! 💪", "Tropeçou? Segue na fé! ✝️", "Respira, Deus cuida de você 🕊️", "Vai na fé que dá certo! 🙌"];

// Mensagens para crianças que aparecem quando o carro pega a Bíblia aberta.
const KIDS: { ref: string; verse: string; tip: string }[] = [
  { ref: "Mateus 22:39", verse: "Amarás o teu próximo como a ti mesmo.", tip: "Trate o coleguinha do jeito que você gosta de ser tratado. Um sorriso e um “por favor” fazem bem!" },
  { ref: "Mateus 5:9", verse: "Bem-aventurados os pacificadores, porque eles serão chamados filhos de Deus.", tip: "Brigou com alguém? Seja o primeiro a pedir desculpa e a fazer as pazes." },
  { ref: "Salmos 139:14", verse: "Eu te louvarei, porque de um modo assombroso e tão maravilhoso fui feito.", tip: "Deus fez cada pessoa diferente, e Ele ama todo mundo. Respeite as diferenças, ninguém é melhor que ninguém." },
  { ref: "Provérbios 12:10", verse: "O justo atende à vida dos seus animais.", tip: "Cuide dos bichinhos: dê água, carinho e nunca machuque nenhum animal." },
  { ref: "Gênesis 2:15", verse: "O Senhor Deus tomou o homem e o pôs no jardim do Éden, para o lavrar e o guardar.", tip: "Deus nos deu o mundo para cuidar. Não jogue lixo no chão, a natureza agradece!" },
  { ref: "Efésios 4:32", verse: "Sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros.", tip: "Perdoar deixa o coração leve. Se alguém errou com você, dê outra chance." },
  { ref: "Romanos 12:18", verse: "Se for possível, quanto estiver em vós, tende paz com todos os homens.", tip: "Na hora da brincadeira, espere a sua vez e não empurre ninguém." },
  { ref: "Lucas 6:31", verse: "Como vós quereis que os homens vos façam, fazei-vos também a eles.", tip: "Divida o seu lanche e os seus brinquedos. Quem reparte, alegra o coração de Deus." },
  { ref: "Salmos 133:1", verse: "Oh! quão bom e quão suave é que os irmãos vivam em união!", tip: "Ajude em casa, arrume a sua cama e faça as pazes com os seus irmãos." },
  { ref: "1 João 4:7", verse: "Amados, amemo-nos uns aos outros, porque o amor é de Deus.", tip: "Abrace alguém hoje e diga: “eu te amo”. Amar é o jeito de Jesus." },
  { ref: "Efésios 6:1", verse: "Filhos, obedecei a vossos pais no Senhor, porque isto é justo.", tip: "Respeite os seus pais, os professores e os mais velhos. Falar com educação é bonito." },
  { ref: "Provérbios 15:1", verse: "A resposta branda desvia o furor.", tip: "Quando alguém estiver bravo, responda com calma e com voz mansa. Isso acalma tudo." },
];

type Obj = { z: number; lane: number; kind: "obs" | "fruit" | "star" | "turbo" | "finish" | "heart" | "bible"; e: string; s: number; taken?: boolean };
type Deco = { z: number; side: number; e: string };
type G = {
  lane: number;
  x: number;
  vx: number;
  dist: number;
  lvDist: number;
  level: number;
  finishSpawned: boolean;
  speed: number;
  objs: Obj[];
  decos: Deco[];
  lives: number;
  hearts: number;
  hurt: number;
  score: number;
  fruits: number;
  stars: number;
  nextSpawn: number;
  nextDeco: number;
  flash: number;
  pop: { t: number; text: string; color: string } | null;
  msg: { t: number; text: string } | null;
  turbo: number;
  bibleAt: number;
  bibleIdx: number;
  shake: number;
  stop: number;
  parts: { x: number; y: number; vx: number; vy: number; t: number; c: string; r: number }[];
};

const levelLen = (lv: number) => 130 + Math.min(lv, 8) * 15;

function fresh(): G {
  return { lane: 0, x: 0, vx: 0, dist: 0, lvDist: 0, level: 0, finishSpawned: false, speed: 3, objs: [], decos: [], lives: 3, hearts: MAX_HEARTS, hurt: 0, score: 0, fruits: 0, stars: 0, nextSpawn: 9, nextDeco: 3, flash: 0, pop: null, msg: { t: 2.2, text: LEVELS[0]!.name }, turbo: 0, bibleAt: 40, bibleIdx: Math.floor(Math.random() * KIDS.length), shake: 0, stop: 0, parts: [] };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCar(ctx: CanvasRenderingContext2D, cx: number, by: number, w: number, tilt: number, blink: boolean) {
  const h = w * 0.72;
  ctx.save();
  ctx.translate(cx, by);
  ctx.rotate(tilt);
  if (blink) ctx.globalAlpha = 0.45;
  // sombra
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath();
  ctx.ellipse(0, 4, w * 0.62, w * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // rodas
  ctx.fillStyle = "#121212";
  roundRect(ctx, -w * 0.58, -h * 0.42, w * 0.2, h * 0.42, 6);
  ctx.fill();
  roundRect(ctx, w * 0.38, -h * 0.42, w * 0.2, h * 0.42, 6);
  ctx.fill();
  ctx.fillStyle = "#3a3a3a";
  roundRect(ctx, -w * 0.57, -h * 0.4, w * 0.04, h * 0.38, 3);
  ctx.fill();
  roundRect(ctx, w * 0.53, -h * 0.4, w * 0.04, h * 0.38, 3);
  ctx.fill();
  // corpo
  const body = ctx.createLinearGradient(0, -h, 0, 0);
  body.addColorStop(0, "#a9c94a");
  body.addColorStop(0.5, "#7d9a32");
  body.addColorStop(1, "#4a5f1c");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.46, -h * 0.08);
  ctx.quadraticCurveTo(-w * 0.52, -h * 0.4, -w * 0.38, -h * 0.55);
  ctx.lineTo(-w * 0.26, -h * 0.98);
  ctx.quadraticCurveTo(0, -h * 1.08, w * 0.26, -h * 0.98);
  ctx.lineTo(w * 0.38, -h * 0.55);
  ctx.quadraticCurveTo(w * 0.52, -h * 0.4, w * 0.46, -h * 0.08);
  ctx.closePath();
  ctx.fill();
  // vidro traseiro
  const glass = ctx.createLinearGradient(0, -h, 0, -h * 0.58);
  glass.addColorStop(0, "#d9efff");
  glass.addColorStop(1, "#4a6f8f");
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-w * 0.22, -h * 0.62);
  ctx.lineTo(-w * 0.17, -h * 0.9);
  ctx.quadraticCurveTo(0, -h * 0.97, w * 0.17, -h * 0.9);
  ctx.lineTo(w * 0.22, -h * 0.62);
  ctx.closePath();
  ctx.fill();
  // faixa dourada
  ctx.fillStyle = "#e0a94a";
  roundRect(ctx, -w * 0.4, -h * 0.5, w * 0.8, h * 0.06, 3);
  ctx.fill();
  // lanternas
  ctx.fillStyle = "#ff3b30";
  ctx.shadowColor = "#ff3b30";
  ctx.shadowBlur = 14;
  roundRect(ctx, -w * 0.43, -h * 0.34, w * 0.2, h * 0.1, 4);
  ctx.fill();
  roundRect(ctx, w * 0.23, -h * 0.34, w * 0.2, h * 0.1, 4);
  ctx.fill();
  ctx.shadowBlur = 0;
  // para-choque e placa
  ctx.fillStyle = "#2a2a2a";
  roundRect(ctx, -w * 0.44, -h * 0.17, w * 0.88, h * 0.12, 5);
  ctx.fill();
  ctx.fillStyle = "#f7efe0";
  roundRect(ctx, -w * 0.11, -h * 0.2, w * 0.22, h * 0.1, 3);
  ctx.fill();
  // brilho
  ctx.fillStyle = "rgba(255,255,255,.18)";
  ctx.beginPath();
  ctx.ellipse(-w * 0.18, -h * 0.72, w * 0.1, h * 0.05, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


function Carrinho() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const playArea = useRef<HTMLDivElement | null>(null);
  // ao abrir, encaixa a pista e os botões ◀ ▶ na tela do celular
  useEffect(() => {
    const t = window.setTimeout(() => playArea.current?.scrollIntoView({ block: "end" }), 250);
    return () => window.clearTimeout(t);
  }, []);
  const g = useRef<G>(fresh());
  const [phase, setPhase] = useState<"ready" | "play" | "fase" | "over" | "biblia" | "count" | "vida" | "pause">("ready");
  const [count, setCount] = useState<string>("3");
  const [lifeInfo, setLifeInfo] = useState({ lives: 0, level: 1 });
  const [infoOpen, setInfoOpen] = useState(false);
  const [kid, setKid] = useState<{ ref: string; verse: string; tip: string } | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [diff, setDiff] = useState<Diff>("medio");
  const diffRef = useRef<Diff>(diff);
  diffRef.current = diff;
  const [final, setFinal] = useState({ score: 0, fruits: 0, stars: 0, level: 1 });
  const [faseInfo, setFaseInfo] = useState({ done: 0, next: "" });
  const [runId, setRunId] = useState(0);
  const [best, setBest] = useState(0);
  const touchX = useRef<number | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try { setBest(Number(localStorage.getItem(BEST_KEY)) || 0); } catch { /* sem armazenamento */ }
    return () => { timers.current.forEach((t) => window.clearTimeout(t)); stopMusic(); };
  }, []);

  const move = useCallback((d: -1 | 1) => {
    if (phaseRef.current !== "play") return;
    const s = g.current;
    const nl = Math.max(-1, Math.min(1, s.lane + d));
    if (nl !== s.lane) sfx("swish");
    s.lane = nl;
  }, []);

  // Contagem 3, 2, 1, VAI! antes de largar (início, nova fase, depois de perder vida e ao sair da pausa)
  const countdown = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    phaseRef.current = "count";
    setPhase("count");
    const steps = ["3", "2", "1", "VAI!"];
    steps.forEach((txt, i) => {
      timers.current.push(window.setTimeout(() => {
        setCount(txt);
        sfx(i === steps.length - 1 ? "start" : "click");
      }, i * 650));
    });
    timers.current.push(window.setTimeout(() => {
      phaseRef.current = "play";
      setPhase("play");
    }, steps.length * 650));
  }, []);

  const start = () => {
    // deixa a pista e os botões ◀ ▶ inteiros na tela do celular
    requestAnimationFrame(() => playArea.current?.scrollIntoView({ block: "end", behavior: "smooth" }));
    g.current = fresh();
    setRunId((n) => n + 1);
    startMusic();
    countdown();
  };

  const pause = useCallback(() => {
    if (phaseRef.current !== "play") return;
    phaseRef.current = "pause";
    setPhase("pause");
    stopMusic();
    sfx("click");
  }, []);

  const resume = () => {
    startMusic();
    countdown();
  };

  useEffect(() => {
    const onHide = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [pause]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") move(-1);
      else if (e.key === "ArrowRight" || e.key === "d") move(1);
      else if (e.key === "Escape" || e.key === "p") pause();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, pause]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let last = performance.now();
    let W = 0;
    let H = 0;
    let engT = 0;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.round(r.width);
      H = Math.round(r.height);
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const hor = () => H * 0.34;
    const sc = (z: number) => 1 / z;
    const yAt = (z: number) => hor() + (H - hor()) * sc(z);
    const half = (z: number) => W * 0.62 * sc(z);
    const CARZ = 1.12;
    const curK = 0.22;
    // deslocamento lateral da pista em curva (0 na altura do carro)
    const bend = (z: number, s: G, lv: Level) => lv.curve * (Math.sin((s.dist + z) * curK) - Math.sin((s.dist + CARZ) * curK));
    const px = (z: number, u: number, s: G, lv: Level) => W / 2 + (bend(z, s, lv) + u) * half(z);

    const emoji = (e: string, x: number, y: number, size: number) => {
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(e, x, y);
    };

    const say = (s: G, text: string, t = 1.8) => { s.msg = { t, text }; };
    const burst = (s: G, x: number, y: number, colors: string[], n: number, power: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = power * (0.4 + Math.random() * 0.6);
        s.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.5, t: 0.5 + Math.random() * 0.4, c: colors[i % colors.length]!, r: 2 + Math.random() * 3 });
      }
    };

    const spawn = (s: G, lv: Level) => {
      const d = DIFFS[diffRef.current];
      const lanes = [-1, 0, 1];
      const blocked = new Set<number>();
      const n = Math.random() < d.two + Math.min(0.15, s.level * 0.03) ? 2 : 1;
      while (blocked.size < n) blocked.add(lanes[Math.floor(Math.random() * 3)]!);
      for (const l of blocked) {
        const o = lv.obs[Math.floor(Math.random() * lv.obs.length)]!;
        s.objs.push({ z: ZFAR, lane: l, kind: "obs", e: o.e, s: o.s });
      }
      const free = lanes.filter((l) => !blocked.has(l));
      const r = Math.random();
      const l = free[Math.floor(Math.random() * free.length)]!;
      if (r < 0.045) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "heart", e: "❤️", s: 2.1 });
      else if (r < 0.1) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "turbo", e: "🌟", s: 2 });
      else if (r < 0.26) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "star", e: "⭐", s: 1.8 });
      else if (r < 0.92) for (let i = 0; i < 3; i++) s.objs.push({ z: ZFAR + 1.5 + i * 1.7, lane: l, kind: "fruit", e: FRUITS[Math.floor(Math.random() * FRUITS.length)]!, s: 1 });
    };

    const finishRun = (s: G) => {
      const total = Math.max(0, Math.floor(s.score));
      setFinal({ score: total, fruits: s.fruits, stars: s.stars, level: s.level + 1 });
      setBest((b) => {
        const nb = Math.max(b, total);
        try { localStorage.setItem(BEST_KEY, String(nb)); } catch { /* sem armazenamento */ }
        return nb;
      });
      stopMusic();
      sfx("timeout");
      setTimeout(() => sfx("win"), 350);
    };

    const levelComplete = (s: G) => {
      phaseRef.current = "fase";
      s.score += 100;
      s.lives = Math.min(MAX_LIVES, s.lives + 1);
      sfx("win");
      const nextName = LEVELS[(s.level + 1) % LEVELS.length]!.name + (s.level + 1 >= LEVELS.length ? ` · volta ${Math.floor((s.level + 1) / LEVELS.length) + 1}` : "");
      setFaseInfo({ done: s.level + 1, next: nextName });
      setPhase("fase");
      timers.current.push(window.setTimeout(() => {
        s.level += 1;
        s.lvDist = 0;
        s.finishSpawned = false;
        s.objs = [];
        s.decos = [];
        s.nextSpawn = 9;
        s.hurt = 0;
        s.hearts = MAX_HEARTS;
        s.bibleAt = 40;
        s.parts = [];
        say(s, nextName, 2.4);
        countdown();
      }, 2600));
    };

    const update = (dt: number) => {
      const s = g.current;
      const lv = LEVELS[s.level % LEVELS.length]!;
      const d = DIFFS[diffRef.current];
      s.turbo = Math.max(0, s.turbo - dt);
      setMusicTempo(s.turbo > 0 ? 185 : 150);
      engT -= dt;
      if (engT <= 0) { sfx("engine"); engT = s.turbo > 0 ? 0.1 : 0.34 - Math.min(0.14, s.speed * 0.02); }
      s.speed = Math.min(d.max, d.base + s.lvDist * d.ramp + s.level * 0.3) * (s.turbo > 0 ? 1.7 : 1);
      s.dist += s.speed * dt;
      s.lvDist += s.speed * dt;
      s.vx += (s.lane - s.x) * 60 * dt;
      s.vx *= Math.pow(0.0008, dt);
      s.x += s.vx * dt;
      s.x = Math.max(-1, Math.min(1, s.x));
      s.hurt = Math.max(0, s.hurt - dt);
      s.flash = Math.max(0, s.flash - dt);
      if (s.msg) { s.msg.t -= dt; if (s.msg.t <= 0) s.msg = null; }
      const len = levelLen(s.level);
      if (!s.finishSpawned && s.lvDist >= len - ZFAR) {
        s.finishSpawned = true;
        s.objs.push({ z: ZFAR, lane: 0, kind: "finish", e: "🏁", s: 1 });
      }
      if (!s.finishSpawned && s.lvDist >= s.bibleAt && s.lvDist < len - 30) {
        s.bibleAt = s.lvDist + 70 + Math.random() * 30;
        s.objs.push({ z: ZFAR + 2, lane: [-1, 0, 1][Math.floor(Math.random() * 3)]!, kind: "bible", e: "📖", s: 2.6 });
      }
      if (!s.finishSpawned) {
        s.nextSpawn -= s.speed * dt;
        if (s.nextSpawn <= 0) {
          spawn(s, lv);
          s.nextSpawn = d.gap - Math.min(2.5, s.lvDist / 120) - Math.min(1.5, s.level * 0.3);
        }
      }
      s.nextDeco -= s.speed * dt;
      if (s.nextDeco <= 0) {
        const side = Math.random() < 0.5 ? -1 : 1;
        s.decos.push({ z: ZFAR, side, e: lv.decos[Math.floor(Math.random() * lv.decos.length)]! });
        s.nextDeco = 1.6 + Math.random() * 1.4;
      }
      for (const o of s.objs) o.z -= s.speed * dt;
      for (const dc of s.decos) dc.z -= s.speed * dt;
      for (const o of s.objs) {
        if (o.kind === "finish") {
          if (o.z <= CARZ && !o.taken) { o.taken = true; levelComplete(s); return; }
          continue;
        }
        if (o.taken || o.z > 1.45 || o.z < 0.75) continue;
        if (Math.abs(o.lane - s.x) > 0.62) continue;
        if (o.kind === "obs") {
          if (s.hurt > 0) continue;
          o.taken = true;
          if (s.turbo > 0) {
            s.pop = { t: 0.6, text: "Passou direto! 💨", color: "#ffd24a" };
            continue;
          }
          s.hearts -= 1;
          s.flash = 0.35;
          s.shake = 0.4;
          s.stop = 0.09;
          burst(s, px(CARZ, s.x * 0.62, s, lv), yAt(CARZ) - W * 0.12, ["#c9a77a", "#8a6a4a", "#ffffff", "#ff6b5a"], 22, 260);
          try { navigator.vibrate?.(140); } catch { /* sem vibração */ }
          s.score = Math.max(0, s.score - HIT_PENALTY);
          sfx("crash");
          if (s.hearts > 0) {
            // bateu: um coração apaga
            s.hurt = 1.6;
            s.pop = { t: 0.9, text: `-${HIT_PENALTY} 💥`, color: "#ff6b5a" };
            say(s, CRASH_MSG[Math.floor(Math.random() * CRASH_MSG.length)]!, 2);
            continue;
          }
          // apagou o último coração: perde uma vida
          s.lives -= 1;
          if (s.lives > 0) {
            // ainda tem vida: volta para o começo da MESMA fase, com os corações cheios
            s.hearts = MAX_HEARTS;
            s.lvDist = 0;
            s.finishSpawned = false;
            s.objs = [];
            s.decos = [];
            s.nextSpawn = 9;
            s.bibleAt = 40;
            s.turbo = 0;
            s.lane = 0;
            s.x = 0;
            s.vx = 0;
            s.hurt = 2.2;
            s.pop = null;
            s.parts = [];
            say(s, LEVELS[s.level % LEVELS.length]!.name, 2.2);
            phaseRef.current = "vida";
            setLifeInfo({ lives: s.lives, level: s.level + 1 });
            setPhase("vida");
            timers.current.push(window.setTimeout(() => countdown(), 1900));
            return;
          }
          s.hearts = 0;
        } else {
          o.taken = true;
          {
            const cx = px(o.z, o.lane * 0.62, s, lv);
            const cy = yAt(o.z) - 30 * sc(o.z);
            const cols = o.kind === "heart" ? ["#ff5a7a", "#ffc2cf"] : o.kind === "fruit" ? ["#b9e36a", "#ffffff", "#ffd24a"] : ["#ffd24a", "#fff3b0", "#ffffff"];
            burst(s, cx, cy, cols, o.kind === "fruit" ? 10 : 18, o.kind === "fruit" ? 160 : 220);
          }
          if (o.kind === "heart") {
            s.score += 30;
            if (s.hearts < MAX_HEARTS) {
              s.hearts += 1;
              s.pop = { t: 1.2, text: "+1 ❤️", color: "#ff6b8a" };
            } else {
              s.lives = Math.min(MAX_LIVES, s.lives + 1);
              s.pop = { t: 1.2, text: "+1 VIDA", color: "#ff6b8a" };
              say(s, "Uma vida extra! Deus cuida de você ❤️", 2);
            }
            sfx("win");
          } else if (o.kind === "bible") {
            s.score += 30;
            const k = KIDS[s.bibleIdx % KIDS.length]!;
            s.bibleIdx += 1;
            setKid(k);
            phaseRef.current = "biblia";
            setPhase("biblia");
            sfx("win");
            return;
          } else if (o.kind === "turbo") {
            s.turbo = 3.5;
            s.score += 20;
            s.pop = { t: 1.1, text: "TURBO! 🚀", color: "#ff9d3a" };
            say(s, "Asas como as águias! 🦅", 1.6);
            sfx("turbo");
          } else if (o.kind === "star") {
            s.score += 50;
            s.stars += 1;
            s.pop = { t: 0.8, text: "+50 ⭐", color: "#ffd24a" };
            sfx("win");
            if (s.stars % 5 === 0) {
              s.lives = Math.min(MAX_LIVES, s.lives + 1);
              say(s, "5 estrelas! Ganhou +1 vida 🚙", 2.2);
            }
          } else {
            s.score += 10;
            s.fruits += 1;
            s.pop = { t: 0.7, text: "+10", color: "#b9e36a" };
            sfx("coin");
            if (s.fruits % 10 === 0) {
              s.turbo = 3.5;
              say(s, "10 frutas! TURBO liberado! 🚀", 2.2);
              sfx("turbo");
            } else if (s.fruits % 5 === 0) say(s, "Frutos do Espírito! 🍇", 1.4);
          }
        }
      }
      s.objs = s.objs.filter((o) => o.z > 0.8 && !o.taken);
      s.decos = s.decos.filter((dc) => dc.z > 0.7);
      if (s.pop) { s.pop.t -= dt; if (s.pop.t <= 0) s.pop = null; }
      s.shake = Math.max(0, s.shake - dt);
      for (const pt of s.parts) { pt.t -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 520 * dt; }
      s.parts = s.parts.filter((pt) => pt.t > 0);
      if (s.lives <= 0 && phaseRef.current === "play") {
        phaseRef.current = "over";
        finishRun(s);
        setPhase("over");
      }
    };

    const draw = (running: boolean) => {
      const s = g.current;
      const lv = LEVELS[s.level % LEVELS.length]!;
      const hy = hor();
      ctx.save();
      if (s.shake > 0) {
        const k = 9 * (s.shake / 0.4);
        ctx.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k);
      }
      const sky = ctx.createLinearGradient(0, 0, 0, hy);
      sky.addColorStop(0, lv.sky[0]);
      sky.addColorStop(0.6, lv.sky[1]);
      sky.addColorStop(1, lv.sky[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, hy + 2);
      if (lv.night) {
        ctx.fillStyle = "#fff";
        for (let i = 0; i < 46; i++) {
          const sx = (i * 97.3) % W;
          const sy = (i * 53.7) % (hy - 30);
          ctx.globalAlpha = 0.5 + 0.5 * Math.sin(s.dist * 0.5 + i);
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#f7f1d0";
        ctx.beginPath();
        ctx.arc(W * 0.78, hy * 0.35, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = lv.sky[1];
        ctx.beginPath();
        ctx.arc(W * 0.78 + 9, hy * 0.35 - 4, 19, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sun = ctx.createRadialGradient(W * 0.5, hy - 6, 4, W * 0.5, hy - 6, W * 0.32);
        sun.addColorStop(0, "rgba(255,244,200,1)");
        sun.addColorStop(0.25, "rgba(255,214,120,.85)");
        sun.addColorStop(1, "rgba(255,160,80,0)");
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, W, hy + 2);
      }
      const off = -s.x * 14 + bend(14, s, lv) * W * 0.04;
      ctx.fillStyle = lv.mount[0];
      ctx.beginPath();
      ctx.moveTo(-20, hy);
      for (let i = 0; i <= 8; i++) ctx.lineTo(off + (i * W) / 7 - 20, hy - (i % 2 ? 26 : 52) - ((i * 37) % 18));
      ctx.lineTo(W + 20, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = lv.mount[1];
      ctx.beginPath();
      ctx.moveTo(-20, hy);
      for (let i = 0; i <= 10; i++) ctx.lineTo(off * 1.6 + (i * W) / 9 - 30, hy - (i % 2 ? 12 : 30) - ((i * 53) % 12));
      ctx.lineTo(W + 20, hy);
      ctx.closePath();
      ctx.fill();
      const ground = ctx.createLinearGradient(0, hy, 0, H);
      ground.addColorStop(0, lv.ground[0]);
      ground.addColorStop(1, lv.ground[1]);
      ctx.fillStyle = ground;
      ctx.fillRect(0, hy, W, H - hy);

      const L = 1.3;
      for (let n = 0; n < 34; n++) {
        const z0 = 1 + n * L * 0.5 - ((s.dist % (2 * L)) * 0.5);
        const z1 = z0 + L * 0.5;
        const a = Math.max(0.5, z0);
        const b = z1;
        if (b <= 0.5) continue;
        const wz = (a - 1) + s.dist;
        const par = Math.floor(wz / (L * 0.5)) % 2 === 0;
        const ya = yAt(a);
        const yb = yAt(b);
        const ha = half(a);
        const hb = half(b);
        const xa = px(a, 0, s, lv);
        const xb = px(b, 0, s, lv);
        if (lv.sea) {
          // paredões de água dos dois lados
          ctx.fillStyle = par ? "rgba(70,150,210,.9)" : "rgba(40,110,175,.9)";
          const wa = 150 * sc(a);
          const wb = 150 * sc(b);
          for (const sd of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(xa + sd * ha, ya);
            ctx.lineTo(xa + sd * ha * 3, ya);
            ctx.lineTo(xb + sd * hb * 3, yb);
            ctx.lineTo(xb + sd * hb, yb);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = par ? "rgba(190,235,255,.55)" : "rgba(120,190,235,.5)";
            ctx.beginPath();
            ctx.moveTo(xa + sd * ha, ya);
            ctx.lineTo(xa + sd * ha, ya - wa);
            ctx.lineTo(xb + sd * hb, yb - wb);
            ctx.lineTo(xb + sd * hb, yb);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = par ? "rgba(70,150,210,.9)" : "rgba(40,110,175,.9)";
          }
        }
        ctx.fillStyle = par ? lv.road[0] : lv.road[1];
        ctx.beginPath();
        ctx.moveTo(xa - ha, ya);
        ctx.lineTo(xa + ha, ya);
        ctx.lineTo(xb + hb, yb);
        ctx.lineTo(xb - hb, yb);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = par ? (lv.sea ? "#e9fbff" : "#f4ecd9") : (lv.sea ? "#8fd0e8" : "#c9442f");
        const ea = ha * 0.07;
        const eb = hb * 0.07;
        ctx.beginPath();
        ctx.moveTo(xa - ha - ea, ya);
        ctx.lineTo(xa - ha, ya);
        ctx.lineTo(xb - hb, yb);
        ctx.lineTo(xb - hb - eb, yb);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(xa + ha, ya);
        ctx.lineTo(xa + ha + ea, ya);
        ctx.lineTo(xb + hb + eb, yb);
        ctx.lineTo(xb + hb, yb);
        ctx.fill();
        if (par) {
          ctx.fillStyle = "rgba(255,255,255,.7)";
          for (const k of [-1 / 3, 1 / 3]) {
            const wa2 = ha * 0.018;
            const wb2 = hb * 0.018;
            ctx.beginPath();
            ctx.moveTo(xa + k * ha - wa2, ya);
            ctx.lineTo(xa + k * ha + wa2, ya);
            ctx.lineTo(xb + k * hb + wb2, yb);
            ctx.lineTo(xb + k * hb - wb2, yb);
            ctx.fill();
          }
        }
      }

      type Item = { z: number; draw: () => void };
      const items: Item[] = [];
      for (const dc of s.decos) {
        items.push({
          z: dc.z,
          draw: () => {
            const x = px(dc.z, dc.side * 1.45, s, lv);
            const y = yAt(dc.z);
            const size = 70 * sc(dc.z);
            ctx.fillStyle = "rgba(0,0,0,.2)";
            ctx.beginPath();
            ctx.ellipse(x, y, size * 0.4, size * 0.08, 0, 0, Math.PI * 2);
            ctx.fill();
            emoji(dc.e, x, y, size);
          },
        });
      }
      for (const o of s.objs) {
        if (o.kind === "finish") {
          items.push({
            z: o.z,
            draw: () => {
              const y = yAt(o.z);
              const hw = half(o.z);
              const x = px(o.z, 0, s, lv);
              const th = 34 * sc(o.z);
              const cols = 14;
              for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) {
                ctx.fillStyle = (r + c) % 2 === 0 ? "#fff" : "#111";
                ctx.fillRect(x - hw + (c * 2 * hw) / cols, y - th + (r * th) / 2, (2 * hw) / cols + 1, th / 2 + 1);
              }
              ctx.fillStyle = "#e0a94a";
              ctx.fillRect(x - hw - 5 * sc(o.z), y - 150 * sc(o.z), 8 * sc(o.z), 150 * sc(o.z));
              ctx.fillRect(x + hw - 3 * sc(o.z), y - 150 * sc(o.z), 8 * sc(o.z), 150 * sc(o.z));
              ctx.fillStyle = "#c9442f";
              ctx.fillRect(x - hw, y - 150 * sc(o.z), 2 * hw, 44 * sc(o.z));
              ctx.fillStyle = "#fff8ea";
              ctx.font = `900 ${28 * sc(o.z)}px Inter, system-ui, sans-serif`;
              ctx.textAlign = "center";
              ctx.fillText("CHEGADA", x, y - 150 * sc(o.z) + 32 * sc(o.z));
            },
          });
          continue;
        }
        items.push({
          z: o.z,
          draw: () => {
            const x = px(o.z, o.lane * 0.62, s, lv);
            const y = yAt(o.z);
            const size = 78 * sc(o.z) * o.s;
            ctx.fillStyle = "rgba(0,0,0,.35)";
            ctx.beginPath();
            ctx.ellipse(x, y, size * 0.45, size * 0.1, 0, 0, Math.PI * 2);
            ctx.fill();
            if (o.kind !== "obs") {
              ctx.shadowColor = o.kind === "star" || o.kind === "turbo" || o.kind === "bible" ? "#ffd24a" : o.kind === "heart" ? "#ff5a7a" : "#ffffff";
              ctx.shadowBlur = 16 * sc(o.z);
            }
            // cores vivas para tudo; o que é para pegar quica e pulsa, obstáculo fica parado
            const pegar = o.kind !== "obs";
            const tt = performance.now() / 1000 + o.lane * 0.7 + o.z;
            const quica = pegar ? Math.abs(Math.sin(tt * 5)) * size * 0.28 : 0;
            const pulso = pegar ? 1 + 0.14 * Math.sin(tt * 9) : 1;
            if (pegar) {
              ctx.shadowBlur = 0;
              const glow = ctx.createRadialGradient(x, y - size * 0.45 - quica, 0, x, y - size * 0.45 - quica, size * 0.75);
              glow.addColorStop(0, o.kind === "heart" ? "rgba(255,90,122,.55)" : "rgba(255,236,140,.6)");
              glow.addColorStop(1, "rgba(255,236,140,0)");
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(x, y - size * 0.45 - quica, size * 0.75, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.filter = "saturate(1.8) contrast(1.15) brightness(1.05)";
            emoji(o.e, x, y - (pegar ? size * 0.12 + quica : 0), size * pulso);
            ctx.filter = "none";
            ctx.shadowBlur = 0;
          },
        });
      }
      items.sort((a, b) => b.z - a.z);
      for (const it of items) if (it.z > 1.35) it.draw();
      const carX = px(CARZ, s.x * 0.62, s, lv);
      const carW = W * 0.27;
      const bob = running ? Math.sin(s.dist * 6) * 1.2 : 0;
      if (lv.night) {
        // escuro com o farol do carro iluminando a pista
        ctx.fillStyle = "rgba(4,6,24,.38)";
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const cone = ctx.createLinearGradient(0, yAt(CARZ), 0, yAt(5));
        cone.addColorStop(0, "rgba(255,240,180,.38)");
        cone.addColorStop(1, "rgba(255,240,180,0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(carX - carW * 0.3, yAt(CARZ) - carW * 0.5);
        ctx.lineTo(carX + carW * 0.3, yAt(CARZ) - carW * 0.5);
        ctx.lineTo(carX + half(5) * 0.6, yAt(5));
        ctx.lineTo(carX - half(5) * 0.6, yAt(5));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      drawCar(ctx, carX, yAt(CARZ) + bob, carW, s.vx * 0.05, s.hurt > 0 && Math.floor(s.hurt * 10) % 2 === 0);
      for (const it of items) if (it.z <= 1.35) it.draw();
      if (s.turbo > 0) {
        ctx.strokeStyle = "rgba(255,255,255,.35)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + s.dist;
          ctx.beginPath();
          ctx.moveTo(W / 2 + Math.cos(a) * W * 0.25, H * 0.55 + Math.sin(a) * H * 0.25);
          ctx.lineTo(W / 2 + Math.cos(a) * W * 0.6, H * 0.55 + Math.sin(a) * H * 0.6);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255,170,60,.04)";
        ctx.fillRect(0, 0, W, H);
      }
      for (const pt of s.parts) {
        ctx.globalAlpha = Math.min(1, pt.t * 2);
        ctx.fillStyle = pt.c;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      if (s.flash > 0) {
        ctx.fillStyle = `rgba(255,60,40,${s.flash})`;
        ctx.fillRect(0, 0, W, H);
      }
      // HUD: só conta o que se pega
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(0,0,0,.5)";
      roundRect(ctx, 10, 10, 142, 44, 22);
      ctx.fill();
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText(String(Math.floor(s.score)), 24, 40);
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#e0c98a";
      ctx.fillText(`🍇${s.fruits % 10}/10  ⭐${s.stars % 5}/5`, 70, 36);
      ctx.textAlign = "right";
      ctx.font = "20px serif";
      ctx.fillStyle = "#fff";
      ctx.fillText("❤️".repeat(Math.max(0, s.hearts)) + "🖤".repeat(Math.max(0, MAX_HEARTS - s.hearts)), W - 12, 36);
      ctx.font = "800 12px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#fff8ea";
      ctx.fillText(`🚙 × ${Math.max(0, s.lives)}`, W - 14, 56);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 11px Inter, system-ui, sans-serif";
      ctx.fillText(`FASE ${s.level + 1} · ${lv.name.toUpperCase()}`, W / 2, 80);
      if (s.msg) {
        ctx.font = "800 15px Inter, system-ui, sans-serif";
        const tw = ctx.measureText(s.msg.text).width + 32;
        ctx.globalAlpha = Math.min(1, s.msg.t * 2);
        ctx.fillStyle = "rgba(0,0,0,.6)";
        roundRect(ctx, W / 2 - tw / 2, 104, tw, 34, 17);
        ctx.fill();
        ctx.fillStyle = "#fff8ea";
        ctx.fillText(s.msg.text, W / 2, 126);
        ctx.globalAlpha = 1;
      }
      if (s.pop) {
        ctx.fillStyle = s.pop.color;
        ctx.font = "900 34px Inter, system-ui, sans-serif";
        ctx.globalAlpha = Math.min(1, s.pop.t * 2);
        ctx.fillText(s.pop.text, W / 2, H * 0.58 - (0.9 - s.pop.t) * 40);
        ctx.globalAlpha = 1;
      }
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const running = phaseRef.current === "play";
      if (running && g.current.stop > 0) g.current.stop -= dt;
      else if (running) update(dt);
      else if (phaseRef.current === "ready") g.current.dist += dt * 2.5;
      draw(running);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const dl = DIFFS[diff].label;
  const gameName = LEVELS[(final.level - 1) % LEVELS.length]?.name ?? "";
  const shareText = `Fiz ${final.score} pontos na Estrada de Jericó (${dl}), cheguei na fase ${final.level} e colhi ${final.fruits} frutas! 🚙🍇 Será que você me vence?`;

  return (
    <div className="mx-auto max-w-md px-4 pb-5 pt-3">
      <div className="flex items-center justify-between">
        <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>
        <span className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">Recorde: {best} <MuteButton /></span>
      </div>
      <h1 className="page-title mt-1 !text-2xl">Estrada de Jericó</h1>

      <div ref={playArea} className="scroll-mb-3">
      <div
        className="relative mt-2 overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/15 select-none"
        style={{ touchAction: "none" }}
        onPointerDown={(e) => { touchX.current = e.clientX; }}
        onPointerUp={(e) => {
          const x0 = touchX.current;
          touchX.current = null;
          if (x0 === null) return;
          const dx = e.clientX - x0;
          if (Math.abs(dx) > 24) move(dx > 0 ? 1 : -1);
          else {
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            move(e.clientX < r.left + r.width / 2 ? -1 : 1);
          }
        }}
      >
        <canvas ref={canvas} className="block aspect-[9/14] w-full" />
        {phase === "play" && (
          <button type="button" aria-label="Pausar" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); pause(); }} className="absolute left-[10px] top-[62px] flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/30 backdrop-blur active:scale-90"><Pause size={18} /></button>
        )}
        {phase === "count" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p key={count} className="text-7xl font-black text-white drop-shadow-[0_4px_18px_rgba(0,0,0,.7)]" style={{ animation: "cmcpop .6s ease-out" }}>{count}</p>
            <style>{`@keyframes cmcpop{from{transform:scale(2.2);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
          </div>
        )}
        {phase === "vida" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 p-6 text-center backdrop-blur-sm">
            <p className="text-5xl">🖤🖤🖤</p>
            <h2 className="text-2xl font-black text-white">Perdeu uma vida!</h2>
            <p className="text-lg font-extrabold text-[#e0a94a]">🚙 × {lifeInfo.lives}</p>
            <p className="text-sm text-white/80">A fase {lifeInfo.level} vai recomeçar</p>
          </div>
        )}
        {phase === "pause" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 p-6 text-center backdrop-blur-sm" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <h2 className="text-3xl font-black text-white">Pausado</h2>
            <button type="button" onClick={(e) => { e.stopPropagation(); resume(); }} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--brand)] px-10 text-base font-extrabold text-[var(--brand-ink)] shadow-lg"><Play size={18} /> Continuar</button>
            <Link to="/jogos" onClick={() => stopMusic()} className="text-sm font-bold text-white/80 underline">Sair do jogo</Link>
          </div>
        )}
        {phase === "biblia" && kid && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 p-6 text-center backdrop-blur-sm" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <p className="text-6xl">📖</p>
            <h2 className="text-xl font-black text-[#e0a94a]">Palavra para você!</h2>
            <p className="text-base font-bold leading-snug text-white">“{kid.verse}”</p>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">{kid.ref}</p>
            <p className="max-w-[17rem] rounded-2xl bg-white/10 p-3 text-sm leading-snug text-white/90">💡 {kid.tip}</p>
            <p className="text-xs font-bold text-[#b9e36a]">+30 pontos</p>
            <button type="button" onClick={(e) => { e.stopPropagation(); sfx("click"); g.current.hurt = Math.max(g.current.hurt, 1.2); phaseRef.current = "play"; setPhase("play"); }} className="mt-1 inline-flex min-h-[52px] items-center rounded-full bg-[var(--brand)] px-12 text-lg font-extrabold text-[var(--brand-ink)] shadow-lg">OK</button>
          </div>
        )}
        {phase === "fase" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 p-6 text-center backdrop-blur-sm">
            <p className="text-6xl">🏁</p>
            <h2 className="text-2xl font-black text-white">Fase {faseInfo.done} completa!</h2>
            <p className="text-sm font-bold text-[#b9e36a]">+100 pontos de bônus · +1 vida 🚙</p>
            <p className="mt-3 text-xs uppercase tracking-widest text-white/60">Próxima fase</p>
            <p className="text-lg font-extrabold text-[#e0a94a]">{faseInfo.next}</p>
          </div>
        )}
        {(phase === "ready" || phase === "over") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 p-6 text-center backdrop-blur-[2px]">
            {phase === "ready" ? (
              <>
                <p className="text-5xl">🚙</p>
                <h2 className="text-2xl font-black text-white">Estrada de Jericó</h2>
                <p className="max-w-[17rem] text-xs text-white/80">Use os botões ◀ ▶ embaixo da tela para trocar de pista. Pegue frutas e estrelas, desvie dos obstáculos e chegue na linha de chegada de cada fase!</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-white/60">Nível</p>
                <div className="flex gap-2">
                  {(Object.keys(DIFFS) as Diff[]).map((k) => (
                    <button key={k} type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setDiff(k); sfx("click"); }} className={`rounded-full px-4 py-2 text-sm font-extrabold ${diff === k ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-white/15 text-white"}`}>{DIFFS[k].label}</button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-5xl">🏁</p>
                <h2 className="text-2xl font-black text-white">Fim da corrida!</h2>
                <p className="text-5xl font-black text-[#e0a94a]">{final.score}</p>
                <p className="text-sm text-white/80">pontos · fase {final.level} · {final.fruits} frutas</p>
                {final.score >= best && final.score > 0 && <p className="text-sm font-bold text-[#b9e36a]">Novo recorde! 🎉</p>}
              </>
            )}
            <button type="button" onClick={(e) => { e.stopPropagation(); start(); }} onPointerUp={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} className="mt-1 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-base font-extrabold text-[var(--brand-ink)] shadow-lg">
              {phase === "ready" ? <><Play size={18} /> Jogar</> : <><RotateCcw size={18} /> Jogar de novo</>}
            </button>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between px-2 select-none" style={{ touchAction: "none" }}>
        <button type="button" aria-label="Esquerda" onPointerDown={(e) => { e.preventDefault(); move(-1); }} className={`flex h-16 w-16 items-center justify-center rounded-full bg-white/25 text-white shadow-lg ring-2 ring-white/60 backdrop-blur transition active:scale-90 active:bg-white/50 ${phase === "play" ? "" : "opacity-40"}`}><ChevronLeft size={38} /></button>
        <button type="button" aria-label="Como jogar" onClick={() => { if (phaseRef.current === "play") pause(); sfx("click"); setInfoOpen(true); }} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white ring-2 ring-white/40 backdrop-blur active:scale-90"><Info size={24} /></button>
        <button type="button" aria-label="Direita" onPointerDown={(e) => { e.preventDefault(); move(1); }} className={`flex h-16 w-16 items-center justify-center rounded-full bg-white/25 text-white shadow-lg ring-2 ring-white/60 backdrop-blur transition active:scale-90 active:bg-white/50 ${phase === "play" ? "" : "opacity-40"}`}><ChevronRight size={38} /></button>
      </div>
      </div>

      {infoOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onClick={() => setInfoOpen(false)}>
          <div className="max-h-[88svh] w-full max-w-md overflow-y-auto rounded-3xl bg-[#1d1611] p-5 text-[#fff8ea] shadow-2xl ring-1 ring-white/15" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Como jogar">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">Como jogar 🚙</h2>
              <button type="button" aria-label="Fechar" onClick={() => setInfoOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"><X size={20} /></button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-white/85">Dirija pela Estrada de Jericó, troque de pista com os botões ◀ ▶ (ou deslizando o dedo na tela), desvie dos obstáculos, pegue os presentes do caminho e chegue na linha de chegada de cada fase.</p>

            <h3 className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">O que pegar</h3>
            <ul className="mt-2 space-y-2 text-sm">
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">🍇</span><span><b>Fruta: +10 pontos.</b> A cada 10 frutas você ganha um TURBO.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">⭐</span><span><b>Estrela: +50 pontos.</b> A cada 5 estrelas você ganha +1 vida.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">🌟</span><span><b>Turbo: +20 pontos.</b> O carro acelera e passa direto pelos obstáculos por alguns segundos.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">❤️</span><span><b>Coração: +30 pontos.</b> Acende um coração apagado. Se todos estiverem acesos, vale +1 vida.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">📖</span><span><b>Bíblia: +30 pontos</b> e uma palavra de Deus para você.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">🏁</span><span><b>Chegada: +100 pontos e +1 vida.</b> Começa a próxima fase.</span></li>
            </ul>

            <h3 className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">Do que desviar</h3>
            <div className="mt-2 rounded-2xl bg-white/5 p-3 text-sm"><p className="text-2xl">🪨 🐍 🦂 🐪</p><p className="mt-1">Pedras e bichos da estrada (mudam a cada fase). <b>Bateu: −20 pontos</b> e um coração apaga.</p></div>

            <h3 className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">Corações e vidas</h3>
            <div className="mt-2 space-y-2 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
              <p><span className="text-lg">❤️❤️❤️</span> Cada vida tem 3 corações. A cada batida, um coração apaga 🖤.</p>
              <p><span className="text-lg">🚙 × 3</span> Você começa com 3 vidas. Quando o terceiro coração apaga, você perde uma vida e <b>recomeça a mesma fase</b>, com os corações cheios.</p>
              <p>Acabaram as vidas? Fim da corrida, e sua pontuação vai para o ranking.</p>
            </div>
            <button type="button" onClick={() => setInfoOpen(false)} className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[var(--brand)] text-base font-extrabold text-[var(--brand-ink)]">Entendi!</button>
          </div>
        </div>
      )}

      {phase === "over" && (
        <GameResult
          key={runId}
          game="carrinho"
          points={final.score}
          big={String(final.score)}
          note={`Fase ${final.level} · ${gameName} · ${dl}`}
          lines={[{ name: "Fase alcançada", value: String(final.level) }, { name: "Frutas colhidas", value: String(final.fruits) }, { name: "Estrelas", value: String(final.stars) }]}
          shareText={shareText}
          getImage={() => makeGameCard({ game: "ESTRADA DE JERICÓ", emoji: "🚙", headline: `MINHA PONTUAÇÃO · ${dl.toUpperCase()}`, big: String(final.score), unit: "pontos", note: `Fase ${final.level} · ${final.fruits} frutas`, lines: [{ name: "Fase alcançada", value: String(final.level) }, { name: "Frutas colhidas", value: String(final.fruits) }, { name: "Estrelas", value: String(final.stars) }], url: window.location.origin })}
        />
      )}
    </div>
  );
}
