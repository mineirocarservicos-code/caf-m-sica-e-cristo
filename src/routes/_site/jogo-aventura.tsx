import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUp, ChevronLeft, ChevronRight, Info, Pause, Play, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { pageMeta } from "@/lib/ssr";
import { encaixarNaTela, encaixeAutomatico } from "@/lib/encaixe";
import { setMusicTempo, sfx, startMusic, stopMusic } from "@/lib/sfx";
import { MusicButton, MusicPicker } from "@/components/site/GameMenu";
import { FullscreenButton, GameFrame } from "@/components/site/GameFrame";
import { MuteButton } from "@/components/site/MuteButton";
import { GameResult } from "@/components/site/GameResult";
import { makeGameCard } from "@/lib/gameCard";
import { proximaMensagemAmor, type MensagemAmor } from "@/lib/mensagensAmor";
import { MensagemJogo } from "@/components/site/MensagemJogo";
import { OuvirButton } from "@/components/site/OuvirButton";
import { pararFala } from "@/lib/falar";
import { desempenhoCorrida } from "@/lib/desempenho";

export const Route = createFileRoute("/_site/jogo-aventura")({
  head: () => ({
    meta: pageMeta({
      title: "Caça aos Tesouros",
      description: "Corra pelas ruas de Jerusalém e por 30 cenários da Bíblia, pule os obstáculos, pegue moedas, esmeraldas, diamantes e abra os baús com mensagens de amor.",
      path: "/jogo-aventura",
    }),
  }),
  component: Aventura,
});

// Mesma lógica da Estrada de Jericó (3 pistas em pseudo-3D, corações, vidas e fases),
// mas com um aventureiro correndo a pé, botão de pular e tesouros no lugar das frutas.
const ZFAR = 20;
const BEST_KEY = "cmc-aventura-best";
const MAX_LIVES = 5;
const MAX_HEARTS = 3;
const HIT_PENALTY = 20;
const RUNZ = 1.12;
// pulo: velocidade inicial e gravidade (altura em "unidades de pulo"; acima de PASSA o obstáculo baixo fica por baixo)
const PULO_V = 4.3;
const GRAV = 13;
const PASSA = 0.24;

type Diff = "facil" | "medio" | "dificil";
const DIFFS: Record<Diff, { label: string; base: number; max: number; ramp: number; gap: number; two: number }> = {
  facil: { label: "Fácil", base: 3.4, max: 6, ramp: 0.004, gap: 11.5, two: 0.06 },
  medio: { label: "Médio", base: 4.3, max: 7.6, ramp: 0.006, gap: 10, two: 0.2 },
  dificil: { label: "Difícil", base: 5.4, max: 9.4, ramp: 0.008, gap: 8.5, two: 0.36 },
};

type Clima = "chuva" | "tempestade" | "neve" | "areia" | "neblina";
type Obst = { e: string; s: number; alto?: boolean };
type Level = {
  name: string;
  sky: [string, string, string];
  mount: [string, string];
  ground: [string, string];
  road: [string, string];
  edge: [string, string];
  curve: number;
  night?: boolean;
  sea?: boolean;
  clima?: Clima;
  casas?: string[]; // cores das casas dos lados da rua (cidade)
  toldos?: boolean; // bancas de mercado
  decos: string[];
  obs: Obst[];
};

// obstáculos: baixos (pula ou desvia) e altos (só desviando)
const JARRO: Obst = { e: "🏺", s: 1 };
const CESTO: Obst = { e: "🧺", s: 1 };
const CAIXA: Obst = { e: "📦", s: 1 };
const PEDRA: Obst = { e: "🪨", s: 1.1 };
const TRONCO: Obst = { e: "🪵", s: 1.1 };
const COBRA: Obst = { e: "🐍", s: 1 };
const ESCORP: Obst = { e: "🦂", s: 0.95 };
const CABRA: Obst = { e: "🐐", s: 1.1 };
const OVELHA: Obst = { e: "🐑", s: 1.1 };
const CARANG: Obst = { e: "🦀", s: 0.95 };
const TARTA: Obst = { e: "🐢", s: 1 };
const CAMELO: Obst = { e: "🐪", s: 1.8, alto: true };
const BOI: Obst = { e: "🐂", s: 1.6, alto: true };
const BURRO: Obst = { e: "🫏", s: 1.6, alto: true };
const LEAO: Obst = { e: "🦁", s: 1.6, alto: true };
const URSO: Obst = { e: "🐻", s: 1.6, alto: true };
const ARVORE: Obst = { e: "🌳", s: 1.9, alto: true };
const ELEFANTE: Obst = { e: "🐘", s: 1.9, alto: true };
const GIRAFA: Obst = { e: "🦒", s: 2, alto: true };
const CARROCA: Obst = { e: "🛒", s: 1.5, alto: true };

const CASAS_PEDRA = ["#d8c39b", "#cbb48a", "#e2d1ad", "#bfa57b", "#d3bb92"];
const CEU_DIA: [string, string, string] = ["#5fa9de", "#b9dcf2", "#f7e7c0"];
const CEU_TARDE: [string, string, string] = ["#ff8a5c", "#ffb877", "#ffe0a3"];
const CEU_NOITE: [string, string, string] = ["#0a1030", "#1b2a5a", "#34447a"];
const CEU_CINZA: [string, string, string] = ["#4d5a68", "#7d8995", "#a9b2b8"];
const RUA: [string, string] = ["#a99677", "#9f8c6d"];
const MEIO_FIO: [string, string] = ["#e3d3b0", "#8f7b5c"];

const LEVELS: Level[] = [
  { name: "Ruas de Jerusalém", sky: CEU_DIA, mount: ["#b89a76", "#cdb08a"], ground: ["#d9c29a", "#c4a77a"], road: RUA, edge: MEIO_FIO, curve: 0, casas: CASAS_PEDRA, decos: ["casa", "casa", "casa", "🌴"], obs: [JARRO, CESTO, CAIXA, CABRA, CAMELO] },
  { name: "Mercado de Jerusalém", sky: CEU_DIA, mount: ["#b89a76", "#cdb08a"], ground: ["#d9c29a", "#c4a77a"], road: ["#b29e7c", "#a69273"], edge: MEIO_FIO, curve: 0.4, casas: CASAS_PEDRA, toldos: true, decos: ["casa", "casa", "casa"], obs: [CESTO, JARRO, CAIXA, { e: "🍉", s: 1 }, BURRO] },
  { name: "Jerusalém ao entardecer", sky: CEU_TARDE, mount: ["#8a4a3a", "#b8745a"], ground: ["#d6a879", "#b98656"], road: ["#9b7d60", "#917458"], edge: MEIO_FIO, curve: 0, casas: ["#d9a777", "#c99566", "#e0b285", "#bd8a5d"], decos: ["casa", "casa", "🌴"], obs: [JARRO, CAIXA, CABRA, CAMELO] },
  { name: "Jerusalém à noite", sky: CEU_NOITE, mount: ["#1d2447", "#2a3260"], ground: ["#5a5266", "#433d4f"], road: ["#5d5566", "#544c5c"], edge: ["#8b8298", "#4a4357"], curve: 0, night: true, casas: ["#6a6178", "#5d556b", "#766c84"], decos: ["casa", "casa", "casa"], obs: [JARRO, CESTO, CAIXA, BURRO] },
  { name: "Chuva em Jerusalém", sky: CEU_CINZA, mount: ["#6d7378", "#858b8f"], ground: ["#a29a88", "#8a8270"], road: ["#7f776a", "#776f62"], edge: ["#c7bfae", "#6b6455"], curve: 0.3, clima: "chuva", casas: ["#b5ab95", "#a69c86", "#c1b7a1"], decos: ["casa", "casa", "casa"], obs: [JARRO, CESTO, CAIXA, CAMELO] },
  { name: "Estrada para Belém", sky: CEU_DIA, mount: ["#93a37a", "#acbb8e"], ground: ["#cdbf86", "#a9a066"], road: ["#c2ac83", "#b7a179"], edge: ["#e8dbb8", "#9c875f"], curve: 1, decos: ["🌳", "🫒", "🌳", "🪨"], obs: [PEDRA, OVELHA, CESTO, BURRO, ARVORE] },
  { name: "Campos dos pastores", sky: ["#6fb6e8", "#c7e5f5", "#f3f0cf"], mount: ["#8fae78", "#a8c690"], ground: ["#a8c977", "#87ad58"], road: ["#c9b489", "#bea97e"], edge: ["#ecdfbd", "#9c8a62"], curve: 0.8, decos: ["🐑", "🌳", "🐑", "🌾"], obs: [OVELHA, PEDRA, TRONCO, BOI] },
  { name: "Noite de Natal em Belém", sky: ["#0b1236", "#1e2c66", "#3b4c8a"], mount: ["#1d2447", "#2a3260"], ground: ["#4c5168", "#383c52"], road: ["#5f5a69", "#56515f"], edge: ["#8b8298", "#4a4357"], curve: 0, night: true, casas: ["#6d6478", "#60586b"], decos: ["casa", "🐑", "casa", "🌴"], obs: [OVELHA, CESTO, BURRO, CAMELO] },
  { name: "Deserto da Judeia", sky: ["#5fb4ee", "#bfe3f7", "#ffeab8"], mount: ["#b99370", "#d1ad85"], ground: ["#f0d49a", "#dcb36f"], road: ["#d7b67d", "#cdab72"], edge: ["#f4e1b5", "#b48d55"], curve: 0, decos: ["🪨", "🌵", "🪨", "🌴"], obs: [PEDRA, COBRA, ESCORP, CAMELO] },
  { name: "Tempestade de areia", sky: ["#c98d4f", "#dcaa6c", "#efc98f"], mount: ["#a8784a", "#c08f5c"], ground: ["#e0b36f", "#c99250"], road: ["#cfa565", "#c49a5b"], edge: ["#ecd0a0", "#a87b44"], curve: 0.5, clima: "areia", decos: ["🪨", "🌵", "🪨"], obs: [PEDRA, COBRA, ESCORP, CAMELO] },
  { name: "Oásis de Jericó", sky: CEU_DIA, mount: ["#c4a27a", "#d7b98f"], ground: ["#b9cf83", "#93b25f"], road: ["#d4bb8b", "#c9b080"], edge: ["#efe2c0", "#a48d5f"], curve: 0.6, decos: ["🌴", "🌴", "🌿", "🌴"], obs: [PEDRA, CESTO, COBRA, CAMELO, ARVORE] },
  { name: "Muralhas de Jericó", sky: CEU_TARDE, mount: ["#9a5c40", "#c07a56"], ground: ["#dcae78", "#c08d55"], road: ["#b8936a", "#ae895f"], edge: ["#e8cfa6", "#946c43"], curve: 0, casas: ["#c99c6b", "#b98c5d", "#d5aa79"], decos: ["casa", "🪨", "casa"], obs: [PEDRA, PEDRA, JARRO, CARROCA] },
  { name: "Margens do rio Jordão", sky: CEU_DIA, mount: ["#7f9e76", "#98b88e"], ground: ["#4f9ac4", "#2f739e"], road: ["#c8b78f", "#bdac85"], edge: ["#eee3c6", "#8f7f5d"], curve: 1.1, decos: ["🌿", "🌾", "🌿", "🦆"], obs: [TRONCO, PEDRA, { e: "🐸", s: 0.9 }, ARVORE] },
  { name: "Mar da Galileia", sky: ["#58a8e6", "#b2dcf6", "#e9f4f2"], mount: ["#7c9a8a", "#95b3a2"], ground: ["#3a8cc8", "#1d5f96"], road: ["#d9c79f", "#cfbd95"], edge: ["#f3ead2", "#9c8b66"], curve: 0.6, decos: ["⛵", "🌊", "🐟", "⛵"], obs: [CARANG, CESTO, PEDRA, { e: "🛶", s: 1.6, alto: true }] },
  { name: "Tempestade na Galileia", sky: ["#2b3440", "#4b5866", "#6f7b86"], mount: ["#3a4652", "#4a5865"], ground: ["#285d85", "#173f60"], road: ["#9f9580", "#958b76"], edge: ["#c9c1ad", "#5f5847"], curve: 0.6, clima: "tempestade", decos: ["⛵", "🌊", "🌊"], obs: [CARANG, CESTO, TRONCO, { e: "🛶", s: 1.6, alto: true }] },
  { name: "Andando sobre as águas", sky: ["#132a44", "#2a4c6e", "#5d84a6"], mount: ["#21405e", "#2c5375"], ground: ["#1d5f94", "#0b2d52"], road: ["#7fb6d6", "#73abcc"], edge: ["#d7f0ff", "#4f88ad"], curve: 0.5, night: true, clima: "chuva", decos: ["🌊", "🐟", "🌊"], obs: [{ e: "🐟", s: 1 }, { e: "🪼", s: 1 }, { e: "⛵", s: 1.7, alto: true }] },
  { name: "Florestas do Líbano", sky: ["#6fb0d8", "#bde0ef", "#eef5e1"], mount: ["#4f7255", "#668c6b"], ground: ["#5d8a4a", "#41693a"], road: ["#9b7f5c", "#917552"], edge: ["#c9b48f", "#6c5638"], curve: 1, decos: ["🌲", "🌲", "🌳", "🌲"], obs: [TRONCO, PEDRA, { e: "🦊", s: 1 }, URSO, ARVORE] },
  { name: "Chuva na floresta", sky: ["#4a5a52", "#728478", "#9fae9f"], mount: ["#3f5a45", "#52705a"], ground: ["#4c7a3e", "#355a2e"], road: ["#7d6a52", "#746149"], edge: ["#a99779", "#54452f"], curve: 0.9, clima: "chuva", decos: ["🌲", "🌳", "🌲", "🍄"], obs: [TRONCO, PEDRA, { e: "🍄", s: 0.9 }, URSO] },
  { name: "Monte Hermom na neve", sky: ["#9cc6e6", "#d7ebf7", "#f4f8fb"], mount: ["#e9eef3", "#ffffff"], ground: ["#f3f6f9", "#d9e2ea"], road: ["#c9d2da", "#bfc9d2"], edge: ["#ffffff", "#9aa8b5"], curve: 0.7, clima: "neve", decos: ["🌲", "⛄", "🌲", "🪨"], obs: [PEDRA, TRONCO, { e: "☃️", s: 1.5, alto: true }, ARVORE] },
  { name: "Amanhecer nos montes", sky: ["#f6b3a0", "#fdd6b0", "#fff2d1"], mount: ["#9d7f8e", "#b897a3"], ground: ["#c9bf8f", "#a99f70"], road: ["#c3a983", "#b89f79"], edge: ["#ecdcbc", "#937d5a"], curve: 1.2, decos: ["🌳", "🫒", "🪨", "🌼"], obs: [PEDRA, OVELHA, CESTO, BOI] },
  { name: "Vila de Nazaré", sky: CEU_DIA, mount: ["#a3a77a", "#bdbf90"], ground: ["#cbbd8f", "#aa9c6c"], road: ["#b49f7c", "#aa9573"], edge: MEIO_FIO, curve: 0.5, casas: ["#e0cfab", "#d2bf98", "#c6b28a", "#e6d8b9"], decos: ["casa", "casa", "🫒", "casa"], obs: [TRONCO, { e: "🪚", s: 0.9 }, CESTO, BURRO] },
  { name: "Casamento em Caná", sky: ["#6ab0e4", "#c6e3f5", "#fdf0d0"], mount: ["#a3a77a", "#bdbf90"], ground: ["#d5c493", "#b6a372"], road: ["#bca681", "#b29c77"], edge: MEIO_FIO, curve: 0, casas: ["#eadcbb", "#dccba5"], toldos: true, decos: ["casa", "🌸", "casa", "🍇"], obs: [JARRO, JARRO, CESTO, { e: "🍇", s: 0.9 }, BURRO] },
  { name: "Monte Sinai", sky: ["#ffb26b", "#ffd39a", "#fff0cf"], mount: ["#9b4a33", "#bf6a49"], ground: ["#c98f62", "#a96f46"], road: ["#b88d67", "#ae835d"], edge: ["#e3c3a0", "#875d3d"], curve: 0.8, decos: ["🪨", "🪨", "🌵"], obs: [PEDRA, PEDRA, OVELHA, CAMELO] },
  { name: "Terra do Egito", sky: ["#5fb4ee", "#c4e6f7", "#fff1c4"], mount: ["#d6a85e", "#e8c07a"], ground: ["#efd08f", "#d7b067"], road: ["#d9bb80", "#cfb176"], edge: ["#f6e3bb", "#b18c4f"], curve: 0, decos: ["🔺", "🌴", "🔺", "🐫"], obs: [JARRO, { e: "🐊", s: 1.1 }, COBRA, CAMELO] },
  { name: "Travessia do Mar Vermelho", sky: ["#16385e", "#2f6a9a", "#9fd0e8"], mount: ["#245a86", "#2f78a8"], ground: ["#1a5f94", "#0b2d52"], road: ["#d8bf86", "#cdb37a"], edge: ["#e9fbff", "#8fd0e8"], curve: 0.5, sea: true, decos: ["🐟", "🐠", "🦀", "🐚", "🐙"], obs: [CARANG, { e: "🐚", s: 0.9 }, TARTA, { e: "🐙", s: 1.5, alto: true }] },
  { name: "O dilúvio e a arca", sky: ["#2e3843", "#55616c", "#7d8892"], mount: ["#3f4a54", "#525e69"], ground: ["#56704a", "#3c5233"], road: ["#7b6a55", "#72614c"], edge: ["#a8977c", "#544633"], curve: 0.4, clima: "tempestade", decos: ["🌳", "🌊", "🌲"], obs: [TARTA, { e: "🐇", s: 0.9 }, ELEFANTE, GIRAFA, LEAO] },
  { name: "Porto de Jope", sky: ["#5aa6e0", "#b8def5", "#eef3ea"], mount: ["#8ca3a8", "#a6bcc0"], ground: ["#2f7fb8", "#1b5784"], road: ["#9a7b55", "#8f704b"], edge: ["#c9a97c", "#5e4528"], curve: 0, decos: ["⛵", "⚓", "⛵", "🌊"], obs: [CAIXA, CESTO, { e: "⚓", s: 1 }, { e: "🛶", s: 1.6, alto: true }] },
  { name: "Babilônia à noite", sky: ["#120c2c", "#2a1f55", "#4b3c7a"], mount: ["#2a2050", "#382c63"], ground: ["#5b4d5f", "#43384a"], road: ["#6d5f6a", "#645661"], edge: ["#a5929e", "#4c3f49"], curve: 0, night: true, casas: ["#7a5f4c", "#6b5240", "#86694f"], decos: ["casa", "casa", "🌴", "casa"], obs: [JARRO, CAIXA, LEAO, CARROCA] },
  { name: "Vale da neblina", sky: ["#a9b4b8", "#c9d0d1", "#e3e6e3"], mount: ["#8c9893", "#a4aea8"], ground: ["#8da07a", "#6f8460"], road: ["#9c9079", "#938770"], edge: ["#c7bea9", "#6a6150"], curve: 1.2, clima: "neblina", decos: ["🌲", "🌳", "🪨"], obs: [PEDRA, TRONCO, OVELHA, BOI] },
  { name: "Jerusalém dourada", sky: ["#ffcf6b", "#ffe6a8", "#fff7de"], mount: ["#e3b25c", "#f0c878"], ground: ["#f2d58c", "#dbb45f"], road: ["#f0c75a", "#e6bc4f"], edge: ["#fff3c4", "#c99a2e"], curve: 0.3, casas: ["#f6e3b0", "#efd79c", "#fbebc4"], decos: ["casa", "🌴", "casa", "casa"], obs: [JARRO, CESTO, CAIXA, CAMELO] },
];
const CRASH_MSG = ["Calma! Levanta e segue! 🙏", "Tropeçou? Deus te levanta! 💪", "Vai na fé, aventureiro! ✝️", "Respira, Deus cuida de você 🕊️", "Força! O tesouro te espera! 💎"];

type Kind = "obs" | "moeda" | "esmeralda" | "diamante" | "pergaminho" | "bau" | "heart" | "turbo" | "finish";
type Obj = { z: number; lane: number; kind: Kind; e: string; s: number; alto?: boolean | undefined; taken?: boolean };
type Deco = { z: number; side: number; e: string; n: number };
type G = {
  lane: number;
  x: number;
  vx: number;
  jy: number;
  jv: number;
  run: number;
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
  moedas: number;
  joias: number;
  baus: number;
  nextSpawn: number;
  nextDeco: number;
  flash: number;
  raio: number;
  pop: { t: number; text: string; color: string } | null;
  msg: { t: number; text: string } | null;
  turbo: number;
  bauAt: number;
  shake: number;
  stop: number;
  parts: { x: number; y: number; vx: number; vy: number; t: number; c: string; r: number }[];
};

const levelLen = (lv: number) => 140 + Math.min(lv, 10) * 12;

function fresh(): G {
  return { lane: 0, x: 0, vx: 0, jy: 0, jv: 0, run: 0, dist: 0, lvDist: 0, level: 0, finishSpawned: false, speed: 3, objs: [], decos: [], lives: 3, hearts: MAX_HEARTS, hurt: 0, score: 0, moedas: 0, joias: 0, baus: 0, nextSpawn: 9, nextDeco: 2, flash: 0, raio: 0, pop: null, msg: { t: 2.2, text: LEVELS[0]!.name }, turbo: 0, bauAt: 45, shake: 0, stop: 0, parts: [] };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// Aventureiro visto de costas, correndo (túnica, faixa na cabeça, bolsa de couro e sandálias)
function drawRunner(ctx: CanvasRenderingContext2D, cx: number, groundY: number, w: number, fase: number, alt: number, tilt: number, blink: boolean) {
  const h = w * 1.9;
  const noAr = alt > 2;
  ctx.save();
  // sombra no chão (diminui quando pula)
  const k = Math.max(0.35, 1 - alt / (w * 1.6));
  ctx.fillStyle = `rgba(0,0,0,${0.32 * k})`;
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 2, w * 0.42 * k, w * 0.1 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(cx, groundY - alt);
  ctx.rotate(tilt);
  if (blink) ctx.globalAlpha = 0.45;
  const pele = "#b9825a";
  const peleSombra = "#94643f";
  const sw = Math.sin(fase);
  // pernas (a que sobe fica mais curta, mostrando a sola da sandália)
  const perna = (lado: number, sobe: number) => {
    const x = lado * w * 0.12;
    const comp = h * (0.36 - 0.13 * sobe);
    ctx.fillStyle = lado < 0 ? pele : peleSombra;
    roundRect(ctx, x - w * 0.065, -h * 0.4, w * 0.13, comp, w * 0.06);
    ctx.fill();
    ctx.fillStyle = "#5b3a20";
    roundRect(ctx, x - w * 0.08, -h * 0.4 + comp - w * 0.06, w * 0.16, w * (0.08 + 0.05 * sobe), w * 0.03);
    ctx.fill();
    ctx.strokeStyle = "#5b3a20";
    ctx.lineWidth = w * 0.025;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.065, -h * 0.4 + comp - w * 0.16);
    ctx.lineTo(x + w * 0.065, -h * 0.4 + comp - w * 0.1);
    ctx.stroke();
  };
  const sobeE = noAr ? 0.8 : Math.max(0, sw);
  const sobeD = noAr ? 0.5 : Math.max(0, -sw);
  perna(-1, sobeE);
  perna(1, sobeD);
  // braços (balançam ao contrário das pernas)
  const braco = (lado: number, frente: number) => {
    ctx.save();
    ctx.translate(lado * w * 0.27, -h * 0.75);
    ctx.rotate(lado * (0.25 + (noAr ? 0.7 : 0)) + frente * 0.55);
    ctx.fillStyle = "#cdb88f";
    roundRect(ctx, -w * 0.07, 0, w * 0.14, h * 0.13, w * 0.06);
    ctx.fill();
    ctx.fillStyle = lado < 0 ? pele : peleSombra;
    roundRect(ctx, -w * 0.055, h * 0.11, w * 0.11, h * 0.15, w * 0.05);
    ctx.fill();
    ctx.restore();
  };
  braco(-1, noAr ? 0 : sw);
  braco(1, noAr ? 0 : sw);
  // túnica
  const tun = ctx.createLinearGradient(-w * 0.3, 0, w * 0.3, 0);
  tun.addColorStop(0, "#e6d6b2");
  tun.addColorStop(1, "#b9a47c");
  ctx.fillStyle = tun;
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, -h * 0.79);
  ctx.quadraticCurveTo(0, -h * 0.83, w * 0.26, -h * 0.79);
  ctx.lineTo(w * 0.31, -h * 0.36);
  ctx.quadraticCurveTo(0, -h * 0.32 + sw * w * 0.02, -w * 0.31, -h * 0.36);
  ctx.closePath();
  ctx.fill();
  // listras da túnica
  ctx.fillStyle = "rgba(140,60,40,.55)";
  ctx.fillRect(-w * 0.18, -h * 0.79, w * 0.05, h * 0.42);
  ctx.fillRect(w * 0.13, -h * 0.79, w * 0.05, h * 0.42);
  // cinto e bolsa
  ctx.fillStyle = "#8c3324";
  roundRect(ctx, -w * 0.29, -h * 0.56, w * 0.58, h * 0.05, w * 0.02);
  ctx.fill();
  ctx.strokeStyle = "#6b4426";
  ctx.lineWidth = w * 0.045;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, -h * 0.8);
  ctx.lineTo(w * 0.22, -h * 0.5);
  ctx.stroke();
  ctx.fillStyle = "#7a4e2b";
  roundRect(ctx, w * 0.12, -h * 0.55, w * 0.2, w * 0.17, w * 0.04);
  ctx.fill();
  ctx.fillStyle = "#e0a94a";
  ctx.beginPath();
  ctx.arc(w * 0.22, -h * 0.51, w * 0.022, 0, Math.PI * 2);
  ctx.fill();
  // pescoço e cabeça (de costas: cabelo)
  ctx.fillStyle = peleSombra;
  roundRect(ctx, -w * 0.07, -h * 0.86, w * 0.14, h * 0.06, w * 0.03);
  ctx.fill();
  const cab = ctx.createRadialGradient(-w * 0.05, -h * 0.97, w * 0.02, 0, -h * 0.93, w * 0.2);
  cab.addColorStop(0, "#4a3220");
  cab.addColorStop(1, "#22150c");
  ctx.fillStyle = cab;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.94, w * 0.17, w * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pele;
  ctx.beginPath();
  ctx.ellipse(-w * 0.17, -h * 0.93, w * 0.035, w * 0.055, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.17, -h * 0.93, w * 0.035, w * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  // faixa vermelha com as pontas voando
  ctx.fillStyle = "#b8322a";
  roundRect(ctx, -w * 0.175, -h * 0.98, w * 0.35, w * 0.06, w * 0.02);
  ctx.fill();
  const v = Math.sin(fase * 1.3) * w * 0.04;
  ctx.beginPath();
  ctx.moveTo(w * 0.05, -h * 0.965);
  ctx.quadraticCurveTo(w * 0.2, -h * 0.9 + v, w * 0.34, -h * 0.94 + v * 1.5);
  ctx.lineTo(w * 0.3, -h * 0.9 + v);
  ctx.quadraticCurveTo(w * 0.18, -h * 0.87, w * 0.04, -h * 0.945);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Joia lapidada (esmeralda verde ou diamante azul-claro)
function drawGem(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, cor: [string, string, string]) {
  ctx.save();
  ctx.translate(x, y);
  const P = (a: number, b: number) => [a * s, b * s] as const;
  const face = (pts: (readonly [number, number])[], c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.closePath();
    ctx.fill();
  };
  face([P(-0.5, -0.12), P(-0.3, -0.42), P(0.3, -0.42), P(0.5, -0.12)], cor[0]);
  face([P(-0.3, -0.42), P(-0.1, -0.12), P(-0.5, -0.12)], cor[1]);
  face([P(0.3, -0.42), P(0.1, -0.12), P(0.5, -0.12)], cor[1]);
  face([P(-0.5, -0.12), P(0, 0.5), P(-0.1, -0.12)], cor[1]);
  face([P(-0.1, -0.12), P(0, 0.5), P(0.1, -0.12)], cor[0]);
  face([P(0.1, -0.12), P(0, 0.5), P(0.5, -0.12)], cor[2]);
  ctx.strokeStyle = "rgba(255,255,255,.7)";
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.moveTo(-0.5 * s, -0.12 * s);
  ctx.lineTo(0.5 * s, -0.12 * s);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.beginPath();
  ctx.ellipse(-0.18 * s, -0.3 * s, 0.07 * s, 0.035 * s, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Moeda de ouro girando
function drawMoeda(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number) {
  const k = Math.abs(Math.cos(t * 4)) * 0.85 + 0.15;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#a8741a";
  ctx.beginPath();
  ctx.ellipse(s * 0.04, 0, s * 0.42 * k, s * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(-s * 0.12 * k, -s * 0.14, s * 0.03, 0, 0, s * 0.42);
  g.addColorStop(0, "#fff3b0");
  g.addColorStop(0.45, "#f6c53d");
  g.addColorStop(1, "#c98d1c");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.4 * k, s * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(150,95,10,.7)";
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.28 * k, s * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Baú de madeira com cantos de ouro
function drawBau(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  const w = s, h = s * 0.62;
  const mad = ctx.createLinearGradient(0, -h, 0, 0);
  mad.addColorStop(0, "#9a5a2c");
  mad.addColorStop(1, "#5e3315");
  ctx.fillStyle = mad;
  roundRect(ctx, -w / 2, -h, w, h, s * 0.05);
  ctx.fill();
  const tampa = ctx.createLinearGradient(0, -h * 1.75, 0, -h);
  tampa.addColorStop(0, "#b87038");
  tampa.addColorStop(1, "#7a4419");
  ctx.fillStyle = tampa;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h);
  ctx.quadraticCurveTo(-w / 2, -h * 1.75, 0, -h * 1.75);
  ctx.quadraticCurveTo(w / 2, -h * 1.75, w / 2, -h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  for (const bx of [-0.36, 0.28]) {
    ctx.fillRect(bx * w, -h * 1.66, w * 0.08, h * 1.66);
  }
  ctx.fillRect(-w / 2, -h * 1.04, w, h * 0.1);
  roundRect(ctx, -w * 0.09, -h * 1.12, w * 0.18, h * 0.32, s * 0.03);
  ctx.fill();
  ctx.fillStyle = "#3a2210";
  ctx.beginPath();
  ctx.arc(0, -h * 1.0, s * 0.025, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Casa da cidade antiga (paredes de pedra, porta em arco, janelinhas e, no mercado, toldo listrado)
function drawCasa(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, n: number, cores: string[], toldo: boolean, noite: boolean) {
  const w = 150 * k;
  const h = (95 + (n % 3) * 35) * k;
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.fillRect(x - w / 2, y - 3 * k, w, 6 * k);
  ctx.fillStyle = cores[n % cores.length]!;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = "rgba(255,248,230,.35)";
  ctx.fillRect(x - w / 2, y - h, w, 5 * k);
  ctx.fillStyle = "rgba(60,40,20,.18)";
  ctx.fillRect(x + w / 2 - 14 * k, y - h, 14 * k, h);
  ctx.strokeStyle = "rgba(70,48,24,.18)";
  ctx.lineWidth = Math.max(0.5, k);
  for (let yy = y - h + 16 * k; yy < y; yy += 16 * k) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy);
    ctx.lineTo(x + w / 2, yy);
    ctx.stroke();
  }
  // porta em arco
  ctx.fillStyle = noite ? "#f4c46a" : "#3b2716";
  ctx.beginPath();
  ctx.moveTo(x - 18 * k, y);
  ctx.lineTo(x - 18 * k, y - 38 * k);
  ctx.arc(x, y - 38 * k, 18 * k, Math.PI, 0);
  ctx.lineTo(x + 18 * k, y);
  ctx.closePath();
  ctx.fill();
  // janelas
  ctx.fillStyle = noite ? "#ffd27a" : "#3b2716";
  for (const jx of [-0.3, 0.3]) {
    if (h > 100 * k) {
      ctx.beginPath();
      ctx.roundRect(x + jx * w - 8 * k, y - h + 22 * k, 16 * k, 20 * k, [8 * k, 8 * k, 0, 0]);
      ctx.fill();
    }
  }
  if (toldo) {
    const cor = ["#b8322a", "#2f6fb0", "#3f8a4c", "#d18a1f"][n % 4]!;
    const ty = y - 62 * k;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#f3e7cf" : cor;
      ctx.beginPath();
      ctx.moveTo(x - 42 * k + i * 14 * k, ty);
      ctx.lineTo(x - 42 * k + (i + 1) * 14 * k, ty);
      ctx.lineTo(x - 48 * k + (i + 1) * 16 * k, ty + 18 * k);
      ctx.lineTo(x - 48 * k + i * 16 * k, ty + 18 * k);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function Aventura() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const playArea = useRef<HTMLDivElement | null>(null);
  // ao abrir, encaixa a pista e os botões na tela do celular (contando a barra do Android por cima)
  useEffect(() => encaixeAutomatico(() => playArea.current), []);
  const g = useRef<G>(fresh());
  const [phase, setPhase] = useState<"ready" | "play" | "fase" | "over" | "bau" | "count" | "vida" | "pause">("ready");
  const [count, setCount] = useState<string>("3");
  const [lifeInfo, setLifeInfo] = useState({ lives: 0, level: 1 });
  const [infoOpen, setInfoOpen] = useState(false);
  const [bauMsg, setBauMsg] = useState<MensagemAmor | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [diff, setDiff] = useState<Diff>("medio");
  const diffRef = useRef<Diff>(diff);
  diffRef.current = diff;
  const [final, setFinal] = useState({ score: 0, moedas: 0, joias: 0, baus: 0, level: 1 });
  const [faseInfo, setFaseInfo] = useState({ done: 0, next: "" });
  const [runId, setRunId] = useState(0);
  const [best, setBest] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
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

  const jump = useCallback(() => {
    if (phaseRef.current !== "play") return;
    const s = g.current;
    if (s.jy > 0.001) return;
    s.jv = PULO_V;
    s.jy = 0.002;
    sfx("swish");
  }, []);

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
    requestAnimationFrame(() => encaixarNaTela(playArea.current, true));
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
      else if (e.key === "ArrowUp" || e.key === "w" || e.key === " ") { e.preventDefault(); jump(); }
      else if (e.key === "Escape" || e.key === "p") pause();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, jump, pause]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let last = performance.now();
    let W = 0;
    let H = 0;
    let passoT = 0;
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
    const curK = 0.22;
    const bend = (z: number, s: G, lv: Level) => lv.curve * (Math.sin((s.dist + z) * curK) - Math.sin((s.dist + RUNZ) * curK));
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
      const n = Math.random() < d.two + Math.min(0.15, s.level * 0.02) ? 2 : 1;
      while (blocked.size < n) blocked.add(lanes[Math.floor(Math.random() * 3)]!);
      for (const l of blocked) {
        const o = lv.obs[Math.floor(Math.random() * lv.obs.length)]!;
        s.objs.push({ z: ZFAR, lane: l, kind: "obs", e: o.e, s: o.s, alto: o.alto });
      }
      const free = lanes.filter((l) => !blocked.has(l));
      const r = Math.random();
      const l = free[Math.floor(Math.random() * free.length)]!;
      if (r < 0.04) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "heart", e: "❤️", s: 2 });
      else if (r < 0.09) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "turbo", e: "🌟", s: 2 });
      else if (r < 0.19) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "diamante", e: "", s: 1.7 });
      else if (r < 0.32) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "esmeralda", e: "", s: 1.6 });
      else if (r < 0.41) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "pergaminho", e: "📜", s: 1.6 });
      else if (r < 0.95) for (let i = 0; i < 4; i++) s.objs.push({ z: ZFAR + 1.5 + i * 1.5, lane: l, kind: "moeda", e: "", s: 1 });
    };

    const finishRun = (s: G) => {
      const total = Math.max(0, Math.floor(s.score));
      setFinal({ score: total, moedas: s.moedas, joias: s.joias, baus: s.baus, level: s.level + 1 });
      setBest((b) => {
        const nb = Math.max(b, total);
        try { localStorage.setItem(BEST_KEY, String(nb)); } catch { /* sem armazenamento */ }
        return nb;
      });
      stopMusic();
      sfx("timeout");
      setTimeout(() => sfx("win"), 350);
    };

    const resetFase = (s: G) => {
      s.lvDist = 0;
      s.finishSpawned = false;
      s.objs = [];
      s.decos = [];
      s.nextSpawn = 9;
      s.bauAt = 45;
      s.parts = [];
      s.jy = 0;
      s.jv = 0;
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
        resetFase(s);
        s.hurt = 0;
        s.hearts = MAX_HEARTS;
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
      s.speed = Math.min(d.max, d.base + s.lvDist * d.ramp + s.level * 0.15) * (s.turbo > 0 ? 1.6 : 1);
      s.dist += s.speed * dt;
      s.lvDist += s.speed * dt;
      s.run += dt * (7 + s.speed * 1.3);
      // pulo
      if (s.jy > 0 || s.jv > 0) {
        s.jv -= GRAV * dt;
        s.jy += s.jv * dt;
        if (s.jy <= 0) { s.jy = 0; s.jv = 0; }
      }
      if (s.jy === 0) {
        passoT -= dt;
        if (passoT <= 0) { sfx("tick"); passoT = 0.42 - Math.min(0.16, s.speed * 0.02); }
      }
      // troca de faixa curta e rápida: vai direto para a faixa, sem deslizar
      const dx = s.lane - s.x;
      s.x += dx * Math.min(1, 26 * dt);
      if (Math.abs(s.lane - s.x) < 0.01) s.x = s.lane;
      s.vx = (s.lane - s.x) * 6;
      s.x = Math.max(-1, Math.min(1, s.x));
      s.hurt = Math.max(0, s.hurt - dt);
      s.flash = Math.max(0, s.flash - dt);
      if (lv.clima === "tempestade") {
        s.raio -= dt;
        if (s.raio < -4 - Math.random() * 5) s.raio = 0.25;
      }
      if (s.msg) { s.msg.t -= dt; if (s.msg.t <= 0) s.msg = null; }
      const len = levelLen(s.level);
      if (!s.finishSpawned && s.lvDist >= len - ZFAR) {
        s.finishSpawned = true;
        s.objs.push({ z: ZFAR, lane: 0, kind: "finish", e: "", s: 1 });
      }
      if (!s.finishSpawned && s.lvDist >= s.bauAt && s.lvDist < len - 30) {
        s.bauAt = s.lvDist + 75 + Math.random() * 30;
        s.objs.push({ z: ZFAR + 2, lane: [-1, 0, 1][Math.floor(Math.random() * 3)]!, kind: "bau", e: "", s: 2.2 });
      }
      if (!s.finishSpawned) {
        s.nextSpawn -= s.speed * dt;
        if (s.nextSpawn <= 0) {
          spawn(s, lv);
          s.nextSpawn = d.gap - Math.min(2.5, s.lvDist / 120) - Math.min(1.5, s.level * 0.15);
        }
      }
      s.nextDeco -= s.speed * dt;
      if (s.nextDeco <= 0) {
        const e = lv.decos[Math.floor(Math.random() * lv.decos.length)]!;
        if (e === "casa") {
          // casas dos dois lados, formando a rua
          const n = Math.floor(Math.random() * 1000);
          s.decos.push({ z: ZFAR, side: -1, e, n }, { z: ZFAR, side: 1, e, n: n + 1 });
          s.nextDeco = 1.25;
        } else {
          s.decos.push({ z: ZFAR, side: Math.random() < 0.5 ? -1 : 1, e, n: 0 });
          s.nextDeco = 1.4 + Math.random() * 1.4;
        }
      }
      for (const o of s.objs) o.z -= s.speed * dt;
      for (const dc of s.decos) dc.z -= s.speed * dt;
      for (const o of s.objs) {
        if (o.kind === "finish") {
          if (o.z <= RUNZ && !o.taken) { o.taken = true; levelComplete(s); return; }
          continue;
        }
        if (o.taken || o.z > 1.45 || o.z < 0.75) continue;
        if (Math.abs(o.lane - s.x) > 0.62) continue;
        if (o.kind === "obs") {
          if (s.hurt > 0) continue;
          // obstáculo baixo: passou por cima pulando
          if (!o.alto && s.jy > PASSA) continue;
          o.taken = true;
          if (s.turbo > 0) {
            s.pop = { t: 0.6, text: "Passou direto! 💨", color: "#ffd24a" };
            continue;
          }
          s.hearts -= 1;
          s.flash = 0.35;
          s.shake = 0.4;
          s.stop = 0.09;
          burst(s, px(RUNZ, s.x * 0.62, s, lv), yAt(RUNZ) - W * 0.2, ["#c9a77a", "#8a6a4a", "#ffffff", "#ff6b5a"], 22, 260);
          try { navigator.vibrate?.(140); } catch { /* sem vibração */ }
          s.score = Math.max(0, s.score - HIT_PENALTY);
          sfx("crash");
          if (s.hearts > 0) {
            s.hurt = 1.6;
            s.pop = { t: 0.9, text: `-${HIT_PENALTY} 💥`, color: "#ff6b5a" };
            say(s, CRASH_MSG[Math.floor(Math.random() * CRASH_MSG.length)]!, 2);
            continue;
          }
          s.lives -= 1;
          if (s.lives > 0) {
            // perdeu uma vida: volta para o começo da MESMA fase, com os corações cheios
            s.hearts = MAX_HEARTS;
            resetFase(s);
            s.turbo = 0;
            s.lane = 0;
            s.x = 0;
            s.vx = 0;
            s.hurt = 2.2;
            s.pop = null;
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
          const cx = px(o.z, o.lane * 0.62, s, lv);
          const cy = yAt(o.z) - 30 * sc(o.z);
          const cols = o.kind === "heart" ? ["#ff5a7a", "#ffc2cf"] : o.kind === "esmeralda" ? ["#2ee28a", "#c8ffe2", "#ffffff"] : o.kind === "diamante" ? ["#8fe3ff", "#ffffff", "#c9f2ff"] : ["#ffd24a", "#fff3b0", "#ffffff"];
          burst(s, cx, cy, cols, o.kind === "moeda" ? 8 : 18, o.kind === "moeda" ? 150 : 220);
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
          } else if (o.kind === "bau") {
            s.score += 50;
            s.baus += 1;
            setBauMsg(proximaMensagemAmor());
            phaseRef.current = "bau";
            setPhase("bau");
            sfx("win");
            return;
          } else if (o.kind === "turbo") {
            s.turbo = 3.5;
            s.score += 20;
            s.pop = { t: 1.1, text: "TURBO! 🚀", color: "#ff9d3a" };
            say(s, "Corre como o vento! 💨", 1.6);
            sfx("turbo");
          } else if (o.kind === "diamante" || o.kind === "esmeralda") {
            const v = o.kind === "diamante" ? 50 : 30;
            s.score += v;
            s.joias += 1;
            s.pop = { t: 0.8, text: `+${v} 💎`, color: o.kind === "diamante" ? "#9fe8ff" : "#4ff0a0" };
            sfx("win");
            if (s.joias % 5 === 0) {
              s.lives = Math.min(MAX_LIVES, s.lives + 1);
              say(s, "5 joias! Ganhou +1 vida 🏃", 2.2);
            }
          } else if (o.kind === "pergaminho") {
            s.score += 20;
            s.pop = { t: 0.8, text: "+20 📜", color: "#f3dfb0" };
            sfx("flip");
          } else {
            s.score += 10;
            s.moedas += 1;
            s.pop = { t: 0.6, text: "+10", color: "#ffd24a" };
            sfx("coin");
            if (s.moedas % 20 === 0) {
              s.turbo = 3.5;
              say(s, "20 moedas! TURBO liberado! 🚀", 2.2);
              sfx("turbo");
            }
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

    const clima = (lv: Level, s: G, t: number) => {
      if (!lv.clima) return;
      if (lv.clima === "chuva" || lv.clima === "tempestade") {
        ctx.fillStyle = "rgba(20,30,50,.22)";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(210,225,245,.55)";
        ctx.lineWidth = 1.2;
        const n = lv.clima === "tempestade" ? 110 : 70;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x = ((i * 73.1 + t * 60) % (W + 40)) - 20;
          const y = (i * 131.7 + t * 900) % (H + 40) - 20;
          ctx.moveTo(x, y);
          ctx.lineTo(x - 5, y + 16);
        }
        ctx.stroke();
        if (lv.clima === "tempestade" && s.raio > 0) {
          ctx.fillStyle = `rgba(235,240,255,${s.raio * 2.4})`;
          ctx.fillRect(0, 0, W, H);
        }
      } else if (lv.clima === "neve") {
        ctx.fillStyle = "rgba(255,255,255,.85)";
        for (let i = 0; i < 70; i++) {
          const x = (i * 53.3 + Math.sin(t * 1.3 + i) * 14 + t * 10) % W;
          const y = (i * 97.1 + t * 70) % H;
          ctx.beginPath();
          ctx.arc(x, y, 1.2 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (lv.clima === "areia") {
        ctx.fillStyle = "rgba(214,150,80,.3)";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(240,200,140,.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 46; i++) {
          const x = W - ((i * 89.3 + t * 520) % (W + 80));
          const y = (i * 61.7) % H;
          ctx.moveTo(x, y);
          ctx.lineTo(x + 26, y - 2);
        }
        ctx.stroke();
      } else if (lv.clima === "neblina") {
        const hy = hor();
        const f = ctx.createLinearGradient(0, hy - 40, 0, H);
        f.addColorStop(0, "rgba(235,240,240,.92)");
        f.addColorStop(0.45, "rgba(235,240,240,.45)");
        f.addColorStop(1, "rgba(235,240,240,.12)");
        ctx.fillStyle = f;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const draw = (running: boolean) => {
      const s = g.current;
      const lv = LEVELS[s.level % LEVELS.length]!;
      const hy = hor();
      const t = performance.now() / 1000;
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
        if (lv.name.includes("Natal")) {
          // a estrela de Belém
          const st = ctx.createRadialGradient(W * 0.7, hy * 0.3, 1, W * 0.7, hy * 0.3, 40);
          st.addColorStop(0, "rgba(255,250,220,1)");
          st.addColorStop(0.2, "rgba(255,230,150,.6)");
          st.addColorStop(1, "rgba(255,230,150,0)");
          ctx.fillStyle = st;
          ctx.fillRect(0, 0, W, hy);
        } else {
          ctx.fillStyle = "#f7f1d0";
          ctx.beginPath();
          ctx.arc(W * 0.78, hy * 0.35, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = lv.sky[1];
          ctx.beginPath();
          ctx.arc(W * 0.78 + 9, hy * 0.35 - 4, 19, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (!lv.clima || lv.clima === "neve") {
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

      // rua de pedra (faixas alternadas dão a sensação de movimento; juntas das pedras no sentido da rua)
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
        // juntas das pedras
        ctx.strokeStyle = "rgba(60,40,20,.16)";
        ctx.lineWidth = Math.max(0.6, 1.4 * sc(a));
        ctx.beginPath();
        ctx.moveTo(xa - ha, ya);
        ctx.lineTo(xa + ha, ya);
        for (let j = 1; j < 6; j++) {
          const u = -1 + (j * 2) / 6 + (par ? 0.08 : -0.08);
          ctx.moveTo(xa + u * ha, ya);
          ctx.lineTo(xb + u * hb, yb);
        }
        ctx.stroke();
        // meio-fio de pedra
        ctx.fillStyle = par ? lv.edge[0] : lv.edge[1];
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
      }

      type Item = { z: number; draw: () => void };
      const items: Item[] = [];
      for (const dc of s.decos) {
        items.push({
          z: dc.z,
          draw: () => {
            if (dc.e === "casa") {
              drawCasa(ctx, px(dc.z, dc.side * 1.75, s, lv), yAt(dc.z), sc(dc.z), dc.n, lv.casas ?? CASAS_PEDRA, !!lv.toldos, !!lv.night);
              return;
            }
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
              // portal de pedra com faixa "CHEGADA"
              const y = yAt(o.z);
              const hw = half(o.z);
              const x = px(o.z, 0, s, lv);
              const k = sc(o.z);
              ctx.fillStyle = "#cdb48a";
              ctx.fillRect(x - hw - 14 * k, y - 170 * k, 18 * k, 170 * k);
              ctx.fillRect(x + hw - 4 * k, y - 170 * k, 18 * k, 170 * k);
              ctx.fillStyle = "#b39a70";
              ctx.fillRect(x - hw - 20 * k, y - 190 * k, 2 * hw + 40 * k, 26 * k);
              ctx.fillStyle = "#8c3324";
              ctx.fillRect(x - hw + 6 * k, y - 160 * k, 2 * hw - 12 * k, 36 * k);
              ctx.fillStyle = "#fff3d6";
              ctx.font = `900 ${26 * k}px Inter, system-ui, sans-serif`;
              ctx.textAlign = "center";
              ctx.fillText("CHEGADA", x, y - 133 * k);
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
            const pegar = o.kind !== "obs";
            const tt = t + o.lane * 0.7 + o.z;
            const quica = pegar ? Math.abs(Math.sin(tt * 5)) * size * 0.22 : 0;
            const pulso = pegar ? 1 + 0.1 * Math.sin(tt * 9) : 1;
            const cy = y - size * 0.5 - quica;
            if (pegar) {
              const brilho = o.kind === "esmeralda" ? "rgba(60,240,150,.55)" : o.kind === "diamante" ? "rgba(150,230,255,.6)" : o.kind === "heart" ? "rgba(255,90,122,.55)" : "rgba(255,226,120,.6)";
              const glow = ctx.createRadialGradient(x, cy, 0, x, cy, size * 0.75);
              glow.addColorStop(0, brilho);
              glow.addColorStop(1, "rgba(255,236,140,0)");
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(x, cy, size * 0.75, 0, Math.PI * 2);
              ctx.fill();
            }
            if (o.kind === "moeda") drawMoeda(ctx, x, cy, size * 0.9, tt);
            else if (o.kind === "esmeralda") drawGem(ctx, x, cy, size * pulso, ["#2fd27e", "#14935a", "#0c6b40"]);
            else if (o.kind === "diamante") drawGem(ctx, x, cy, size * pulso, ["#d9f6ff", "#86d6f2", "#4fa9cf"]);
            else if (o.kind === "bau") drawBau(ctx, x, y - quica * 0.4, size * 0.75 * pulso);
            else {
              ctx.filter = "saturate(1.5) contrast(1.1)";
              emoji(o.e, x, y - (pegar ? size * 0.12 + quica : 0), size * pulso);
              ctx.filter = "none";
            }
          },
        });
      }
      items.sort((a, b) => b.z - a.z);
      for (const it of items) if (it.z > 1.35) it.draw();
      const rx = px(RUNZ, s.x * 0.62, s, lv);
      const rw = W * 0.2;
      const alt = s.jy * W * 0.36;
      if (lv.night) {
        // escuro, com a luz da lamparina em volta do aventureiro
        ctx.fillStyle = "rgba(4,6,24,.36)";
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const luz = ctx.createRadialGradient(rx, yAt(RUNZ) - rw, 4, rx, yAt(RUNZ) - rw, W * 0.55);
        luz.addColorStop(0, "rgba(255,210,120,.32)");
        luz.addColorStop(1, "rgba(255,210,120,0)");
        ctx.fillStyle = luz;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      drawRunner(ctx, rx, yAt(RUNZ), rw, running ? s.run : t * 6, alt, s.vx * 0.04, s.hurt > 0 && Math.floor(s.hurt * 10) % 2 === 0);
      for (const it of items) if (it.z <= 1.35) it.draw();
      clima(lv, s, t);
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
      // HUD
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(0,0,0,.5)";
      roundRect(ctx, 10, 10, 150, 44, 22);
      ctx.fill();
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText(String(Math.floor(s.score)), 24, 40);
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#e0c98a";
      ctx.fillText(`🪙${s.moedas % 20}/20  💎${s.joias % 5}/5`, 72, 36);
      ctx.textAlign = "right";
      ctx.font = "20px serif";
      ctx.fillStyle = "#fff";
      ctx.fillText("❤️".repeat(Math.max(0, s.hearts)) + "🖤".repeat(Math.max(0, MAX_HEARTS - s.hearts)), W - 12, 36);
      ctx.font = "800 12px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#fff8ea";
      ctx.fillText(`🏃 × ${Math.max(0, s.lives)}`, W - 14, 56);
      ctx.textAlign = "center";
      ctx.font = "800 11px Inter, system-ui, sans-serif";
      ctx.shadowColor = "rgba(0,0,0,.75)";
      ctx.shadowBlur = 6;
      ctx.fillText(`FASE ${s.level + 1} · ${lv.name.toUpperCase()}`, W / 2, 80);
      ctx.shadowBlur = 0;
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
        ctx.fillText(s.pop.text, W / 2, H * 0.5 - (0.9 - s.pop.t) * 40);
        ctx.globalAlpha = 1;
      }
    };

    const loop = (tm: number) => {
      const dt = Math.min(0.05, (tm - last) / 1000);
      last = tm;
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

  const fimMsg = desempenhoCorrida(final.level);
  const dl = DIFFS[diff].label;
  const gameName = LEVELS[(final.level - 1) % LEVELS.length]?.name ?? "";
  const shareText = `Fiz ${final.score} pontos na Caça aos Tesouros (${dl}), cheguei na fase ${final.level} e peguei ${final.moedas} moedas e ${final.joias} joias! 🏃💎 Será que você me vence?`;
  const fecharBau = () => {
    pararFala();
    sfx("click");
    g.current.hurt = Math.max(g.current.hurt, 1.2);
    phaseRef.current = "play";
    setPhase("play");
  };

  return (
    <GameFrame>
    <div className="mx-auto max-w-md px-4 pb-5 pt-3">
      <div className="flex items-center justify-between">
        <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>
        <span className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">
          Recorde: {best}
          <MuteButton /><FullscreenButton />
        </span>
      </div>
      <h1 className="page-title mt-1 !text-2xl">Caça aos Tesouros</h1>

      <div ref={playArea} className="scroll-mb-3">
        <div
          className="relative mt-2 overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/15 select-none"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => { touch.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={(e) => {
            const t0 = touch.current;
            touch.current = null;
            if (!t0) return;
            const dx = e.clientX - t0.x;
            const dy = e.clientY - t0.y;
            if (dy < -24 && Math.abs(dy) > Math.abs(dx)) jump();
            else if (Math.abs(dx) > 24) move(dx > 0 ? 1 : -1);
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
              <p className="text-lg font-extrabold text-[#e0a94a]">🏃 × {lifeInfo.lives}</p>
              <p className="text-sm text-white/80">A fase {lifeInfo.level} vai recomeçar</p>
            </div>
          )}
          {phase === "pause" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-y-auto bg-black/70 p-6 text-center backdrop-blur-sm" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
              <h2 className="text-3xl font-black text-white">Pausado</h2>
              <button type="button" onClick={(e) => { e.stopPropagation(); resume(); }} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--brand)] px-10 text-base font-extrabold text-[var(--brand-ink)] shadow-lg"><Play size={18} /> Continuar</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); sfx("click"); setInfoOpen(true); }} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white/15 px-6 text-sm font-bold text-white"><Info size={16} /> Como jogar</button>
              <MusicPicker compact />
              <Link to="/jogos" onClick={() => stopMusic()} className="text-sm font-bold text-white/80 underline">Sair do jogo</Link>
            </div>
          )}
          {phase === "bau" && bauMsg && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-y-auto bg-black/80 p-5 text-center backdrop-blur-sm" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
              <style>{`@keyframes av-tampa{0%{transform:rotateX(0)}60%{transform:rotateX(-118deg)}100%{transform:rotateX(-105deg)}}
                @keyframes av-luz{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:scale(1)}}
                @keyframes av-sobe{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}`}</style>
              <div className="relative h-28 w-36" style={{ perspective: "380px" }}>
                <div className="absolute left-1/2 top-2 h-24 w-40 -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,226,130,.85), rgba(255,200,80,0) 70%)", animation: "av-luz .7s .25s ease-out both" }} />
                <div className="absolute bottom-0 left-1/2 h-14 w-32 -translate-x-1/2 rounded-b-lg" style={{ background: "linear-gradient(#9a5a2c,#5e3315)", boxShadow: "inset 0 -6px 0 rgba(0,0,0,.25), 0 10px 20px rgba(0,0,0,.5)" }}>
                  <div className="absolute inset-x-0 top-0 h-2 bg-[#f2c14e]" />
                  <div className="absolute bottom-0 left-4 top-0 w-2.5 bg-[#f2c14e]" />
                  <div className="absolute bottom-0 right-4 top-0 w-2.5 bg-[#f2c14e]" />
                  <div className="absolute left-1/2 top-1 h-5 w-5 -translate-x-1/2 rounded-sm bg-[#f2c14e]" />
                </div>
                <div className="absolute bottom-14 left-1/2 h-9 w-32 -translate-x-1/2 rounded-t-[40%] origin-bottom" style={{ background: "linear-gradient(#b87038,#7a4419)", animation: "av-tampa .9s .15s cubic-bezier(.3,1.4,.5,1) both", transformStyle: "preserve-3d" }}>
                  <div className="absolute bottom-0 left-4 top-0 w-2.5 bg-[#f2c14e]" />
                  <div className="absolute bottom-0 right-4 top-0 w-2.5 bg-[#f2c14e]" />
                </div>
              </div>
              <div style={{ animation: "av-sobe .5s .6s ease-out both" }} className="flex flex-col items-center gap-2">
                <h2 className="text-xl font-black text-[#e0a94a]">Você abriu um baú!</h2>
                <MensagemJogo m={bauMsg} />
                <OuvirButton texto={`Você abriu um baú! ${bauMsg.verse} ${bauMsg.ref}. ${bauMsg.tip}`} />
                <p className="text-xs font-bold text-[#b9e36a]">+50 pontos</p>
                <button type="button" onClick={(e) => { e.stopPropagation(); fecharBau(); }} className="mt-1 inline-flex min-h-[52px] items-center rounded-full bg-[var(--brand)] px-12 text-lg font-extrabold text-[var(--brand-ink)] shadow-lg">OK</button>
              </div>
            </div>
          )}
          {phase === "fase" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 p-6 text-center backdrop-blur-sm">
              <p className="text-6xl">🏆</p>
              <h2 className="text-2xl font-black text-white">Fase {faseInfo.done} completa!</h2>
              <p className="text-sm font-bold text-[#b9e36a]">+100 pontos de bônus · +1 vida 🏃</p>
              <p className="mt-3 text-xs uppercase tracking-widest text-white/60">Próxima fase</p>
              <p className="text-lg font-extrabold text-[#e0a94a]">{faseInfo.next}</p>
            </div>
          )}
          {(phase === "ready" || phase === "over") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 p-6 text-center backdrop-blur-[2px]">
              {phase === "ready" ? (
                <>
                  <p className="text-5xl">🏃💎</p>
                  <h2 className="text-2xl font-black text-white">Caça aos Tesouros</h2>
                  <p className="max-w-[17rem] text-xs text-white/80">Corra por 30 cenários da Bíblia. Use ◀ ▶ para trocar de pista e PULAR para passar por cima dos obstáculos. Pegue moedas, joias e abra os baús!</p>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-white/60">Nível</p>
                  <div className="flex gap-2">
                    {(Object.keys(DIFFS) as Diff[]).map((k) => (
                      <button key={k} type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setDiff(k); sfx("click"); }} className={`rounded-full px-4 py-2 text-sm font-extrabold ${diff === k ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-white/15 text-white"}`}>{DIFFS[k].label}</button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-5xl">{fimMsg.emoji}</p>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">Fim da aventura</p>
                  <h2 className="text-2xl font-black text-white">{fimMsg.titulo}</h2>
                  <p className="text-5xl font-black text-[#e0a94a]">{final.score}</p>
                  <p className="text-sm text-white/80">pontos · fase {final.level} · {final.moedas} moedas · {final.joias} joias</p>
                  <p className="max-w-[17rem] text-xs text-white/75">{fimMsg.texto}</p>
                  {final.score >= best && final.score > 0 && final.level > 1 && <p className="text-sm font-bold text-[#b9e36a]">Novo recorde! 🎉</p>}
                  <OuvirButton texto={`${fimMsg.titulo}. Você fez ${final.score} pontos. ${fimMsg.texto}`} />
                </>
              )}
              {phase === "ready" && <MusicButton />}
              <button type="button" onClick={(e) => { e.stopPropagation(); start(); }} onPointerUp={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} className="mt-1 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-base font-extrabold text-[var(--brand-ink)] shadow-lg">
                {phase === "ready" ? <><Play size={18} /> Jogar</> : <><RotateCcw size={18} /> Jogar de novo</>}
              </button>
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 px-1 select-none" style={{ touchAction: "none" }}>
          <button type="button" aria-label="Esquerda" onPointerDown={(e) => { e.preventDefault(); move(-1); }} className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/25 text-white shadow-lg ring-2 ring-white/60 backdrop-blur transition active:scale-90 active:bg-white/50 ${phase === "play" ? "" : "opacity-40"}`}><ChevronLeft size={38} /></button>
          <button type="button" aria-label="Pular" onPointerDown={(e) => { e.preventDefault(); jump(); }} className={`flex h-16 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--brand)]/90 text-lg font-black text-[var(--brand-ink)] shadow-lg ring-2 ring-white/50 transition active:scale-95 ${phase === "play" ? "" : "opacity-40"}`}><ArrowUp size={26} strokeWidth={3} /> PULAR</button>
          <button type="button" aria-label="Direita" onPointerDown={(e) => { e.preventDefault(); move(1); }} className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/25 text-white shadow-lg ring-2 ring-white/60 backdrop-blur transition active:scale-90 active:bg-white/50 ${phase === "play" ? "" : "opacity-40"}`}><ChevronRight size={38} /></button>
        </div>
      </div>

      <div className="mt-4 flex justify-center"><button type="button" aria-label="Como jogar" onClick={() => { if (phaseRef.current === "play") pause(); sfx("click"); setInfoOpen(true); }} className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2a1f17] text-white ring-2 ring-white/40 active:scale-90"><Info size={24} /></button></div>

      {infoOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onClick={() => setInfoOpen(false)}>
          <div className="max-h-[88svh] w-full max-w-md overflow-y-auto rounded-3xl bg-[#1d1611] p-5 text-[#fff8ea] shadow-2xl ring-1 ring-white/15" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Como jogar">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">Como jogar 🏃</h2>
              <button type="button" aria-label="Fechar" onClick={() => setInfoOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"><X size={20} /></button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-white/85">Corra pelas ruas de Jerusalém e por mais 29 cenários: deserto, floresta, mar, neve, chuva, noite... Troque de pista com ◀ ▶ (ou deslizando o dedo para o lado) e toque em <b>PULAR</b> (ou deslize o dedo para cima) para passar por cima dos obstáculos.</p>

            <h3 className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">Tesouros</h3>
            <ul className="mt-2 space-y-2 text-sm">
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">🪙</span><span><b>Moeda: +10 pontos.</b> A cada 20 moedas você ganha um TURBO.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">💚</span><span><b>Esmeralda: +30 pontos.</b></span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">💎</span><span><b>Diamante: +50 pontos.</b> A cada 5 joias você ganha +1 vida.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">📜</span><span><b>Pergaminho: +20 pontos.</b></span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">🧰</span><span><b>Baú: +50 pontos</b> e ele se abre com uma palavra de Deus e uma atitude de amor para você fazer.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">🌟</span><span><b>Turbo:</b> corre mais rápido e passa direto pelos obstáculos por alguns segundos.</span></li>
              <li className="flex gap-3 rounded-2xl bg-white/5 p-3"><span className="text-2xl">❤️</span><span><b>Coração:</b> acende um coração apagado. Se todos estiverem acesos, vale +1 vida.</span></li>
            </ul>

            <h3 className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">Obstáculos</h3>
            <div className="mt-2 space-y-2 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
              <p><span className="text-xl">🏺 🧺 🪨 🐍</span> <b>Baixos:</b> pule por cima ou desvie.</p>
              <p><span className="text-xl">🐪 🐂 🌳 🦁</span> <b>Grandes:</b> não dá para pular, só desviando de pista.</p>
              <p>Bateu: <b>−20 pontos</b> e um coração apaga.</p>
            </div>

            <h3 className="mt-4 text-xs font-extrabold uppercase tracking-widest text-[#e0a94a]">Corações e vidas</h3>
            <div className="mt-2 space-y-2 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
              <p><span className="text-lg">❤️❤️❤️</span> Cada vida tem 3 corações. A cada batida, um coração apaga 🖤.</p>
              <p><span className="text-lg">🏃 × 3</span> Você começa com 3 vidas. Quando o terceiro coração apaga, você perde uma vida e <b>recomeça a mesma fase</b>.</p>
              <p>Cada fase completa vale +100 pontos e +1 vida.</p>
            </div>
            <button type="button" onClick={() => setInfoOpen(false)} className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[var(--brand)] text-base font-extrabold text-[var(--brand-ink)]">Entendi!</button>
          </div>
        </div>
      )}

      {phase === "over" && (
        <GameResult
          key={runId}
          game="aventura"
          points={final.score}
          big={String(final.score)}
          note={`Fase ${final.level} · ${gameName} · ${dl}`}
          lines={[{ name: "Fase alcançada", value: String(final.level) }, { name: "Moedas", value: String(final.moedas) }, { name: "Joias", value: String(final.joias) }, { name: "Baús abertos", value: String(final.baus) }]}
          shareText={shareText}
          getImage={() => makeGameCard({ game: "CAÇA AOS TESOUROS", emoji: "🏃", headline: `MINHA PONTUAÇÃO · ${dl.toUpperCase()}`, big: String(final.score), unit: "pontos", note: `Fase ${final.level} · ${final.moedas} moedas · ${final.joias} joias`, lines: [{ name: "Fase alcançada", value: String(final.level) }, { name: "Moedas", value: String(final.moedas) }, { name: "Joias", value: String(final.joias) }], url: window.location.origin })}
        />
      )}
    </div>
    </GameFrame>
  );
}
