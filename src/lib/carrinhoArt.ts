// Desenhos vetoriais do jogo do carrinho: árvores, moitas, pedras, cacto, palmeira e o carro,
// com luz e sombra para dar volume (visual ilustrado, parecido com jogos de pista em 3D).

type Ctx = CanvasRenderingContext2D;

const rnd = (v: number, k: number) => {
  const x = Math.sin(v * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function blob(ctx: Ctx, x: number, y: number, r: number, light: string, mid: string, dark: string) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, light);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function shadow(ctx: Ctx, x: number, y: number, rx: number) {
  ctx.fillStyle = "rgba(0,0,0,.28)";
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.15, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Árvore redonda (copa em bolas sombreadas). */
function tree(ctx: Ctx, x: number, y: number, s: number, v: number) {
  shadow(ctx, x, y, s * 0.42);
  ctx.fillStyle = "#6b4a2b";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.06, y);
  ctx.lineTo(x - s * 0.04, y - s * 0.34);
  ctx.lineTo(x + s * 0.04, y - s * 0.34);
  ctx.lineTo(x + s * 0.07, y);
  ctx.closePath();
  ctx.fill();
  const hue = 96 + rnd(v, 1) * 26;
  const L = `hsl(${hue},62%,52%)`;
  const M = `hsl(${hue},58%,36%)`;
  const D = `hsl(${hue + 6},56%,22%)`;
  blob(ctx, x - s * 0.2, y - s * 0.52, s * 0.26, L, M, D);
  blob(ctx, x + s * 0.2, y - s * 0.52, s * 0.26, L, M, D);
  blob(ctx, x, y - s * 0.7, s * 0.3, L, M, D);
  blob(ctx, x - s * 0.05, y - s * 0.46, s * 0.27, L, M, D);
}

/** Moita baixa. */
function bush(ctx: Ctx, x: number, y: number, s: number, v: number) {
  shadow(ctx, x, y, s * 0.4);
  const hue = 92 + rnd(v, 2) * 30;
  const L = `hsl(${hue},60%,50%)`;
  const M = `hsl(${hue},56%,33%)`;
  const D = `hsl(${hue + 6},54%,20%)`;
  blob(ctx, x - s * 0.22, y - s * 0.16, s * 0.2, L, M, D);
  blob(ctx, x + s * 0.22, y - s * 0.16, s * 0.2, L, M, D);
  blob(ctx, x, y - s * 0.26, s * 0.25, L, M, D);
}

/** Pinheiro: três camadas de triângulos com luz de um lado. */
function pine(ctx: Ctx, x: number, y: number, s: number) {
  shadow(ctx, x, y, s * 0.34);
  ctx.fillStyle = "#5b3d22";
  ctx.fillRect(x - s * 0.04, y - s * 0.2, s * 0.08, s * 0.2);
  for (let i = 0; i < 3; i++) {
    const top = y - s * (0.45 + i * 0.28);
    const base = y - s * (0.14 + i * 0.26);
    const w = s * (0.36 - i * 0.07);
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, "#4fae4a");
    g.addColorStop(0.55, "#2f7d38");
    g.addColorStop(1, "#1d5426");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, top - s * 0.18);
    ctx.lineTo(x + w, base);
    ctx.lineTo(x - w, base);
    ctx.closePath();
    ctx.fill();
  }
}

/** Palmeira: tronco curvo e folhas em arco. */
function palm(ctx: Ctx, x: number, y: number, s: number, v: number) {
  shadow(ctx, x, y, s * 0.3);
  const lean = (rnd(v, 3) - 0.5) * s * 0.3;
  const tx = x + lean;
  const ty = y - s * 0.78;
  const tg = ctx.createLinearGradient(x - s * 0.06, 0, x + s * 0.06, 0);
  tg.addColorStop(0, "#a07a4a");
  tg.addColorStop(1, "#6b4a2b");
  ctx.strokeStyle = tg;
  ctx.lineCap = "round";
  ctx.lineWidth = s * 0.1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 0.2, y - s * 0.4, tx, ty);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI;
    const len = s * (0.42 + (i % 2) * 0.08);
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.5 + len * 0.45;
    const g = ctx.createLinearGradient(tx, ty, ex, ey);
    g.addColorStop(0, "#3f9a3a");
    g.addColorStop(1, "#1f6a2a");
    ctx.strokeStyle = g;
    ctx.lineWidth = s * 0.075;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.7 - len * 0.2, ex, ey);
    ctx.stroke();
  }
  blob(ctx, tx, ty + s * 0.02, s * 0.06, "#c98a4a", "#8a5a2b", "#5a3a1b");
}

function cactus(ctx: Ctx, x: number, y: number, s: number) {
  shadow(ctx, x, y, s * 0.3);
  const g = ctx.createLinearGradient(x - s * 0.1, 0, x + s * 0.1, 0);
  g.addColorStop(0, "#5fbf5a");
  g.addColorStop(0.6, "#35863a");
  g.addColorStop(1, "#1f5a2a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x - s * 0.1, y - s * 0.8, s * 0.2, s * 0.8, s * 0.1);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - s * 0.34, y - s * 0.55, s * 0.14, s * 0.3, s * 0.07);
  ctx.roundRect(x - s * 0.34, y - s * 0.34, s * 0.3, s * 0.12, s * 0.06);
  ctx.roundRect(x + s * 0.2, y - s * 0.62, s * 0.14, s * 0.34, s * 0.07);
  ctx.roundRect(x + s * 0.04, y - s * 0.4, s * 0.3, s * 0.12, s * 0.06);
  ctx.fill();
}

function rock(ctx: Ctx, x: number, y: number, s: number, v: number) {
  shadow(ctx, x, y, s * 0.46);
  const g = ctx.createLinearGradient(x - s * 0.4, y - s * 0.6, x + s * 0.4, y);
  g.addColorStop(0, "#b9b3a6");
  g.addColorStop(0.5, "#867f73");
  g.addColorStop(1, "#4f4a42");
  ctx.fillStyle = g;
  ctx.beginPath();
  const k = rnd(v, 4);
  ctx.moveTo(x - s * 0.42, y);
  ctx.lineTo(x - s * (0.36 + k * 0.06), y - s * 0.3);
  ctx.lineTo(x - s * 0.14, y - s * 0.55);
  ctx.lineTo(x + s * 0.16, y - s * (0.5 + k * 0.08));
  ctx.lineTo(x + s * 0.38, y - s * 0.26);
  ctx.lineTo(x + s * 0.44, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.34, y - s * 0.28);
  ctx.lineTo(x - s * 0.14, y - s * 0.53);
  ctx.lineTo(x + s * 0.1, y - s * 0.48);
  ctx.lineTo(x - s * 0.08, y - s * 0.3);
  ctx.closePath();
  ctx.fill();
}

/** Desenha o item pelo emoji de origem; devolve false quando não há desenho próprio (usa o emoji). */
export function drawArt(ctx: Ctx, e: string, x: number, y: number, size: number, v: number): boolean {
  switch (e) {
    case "🌳":
      tree(ctx, x, y, size, v);
      return true;
    case "🌲":
      pine(ctx, x, y, size);
      return true;
    case "🌴":
      palm(ctx, x, y, size, v);
      return true;
    case "🌵":
      cactus(ctx, x, y, size);
      return true;
    case "🪨":
      rock(ctx, x, y, size, v);
      return true;
    default:
      return false;
  }
}

export { bush };

/** Manchas de moita e de terra no chão, sempre do mesmo lugar do mundo (acompanham a estrada). */
export function patchSpec(k: number) {
  return {
    side: rnd(k, 5) < 0.5 ? -1 : 1,
    u: 1.25 + rnd(k, 6) * 2.4,
    size: 0.55 + rnd(k, 7) * 0.9,
    light: rnd(k, 8) < 0.3,
    bush: rnd(k, 9) < 0.28,
    v: rnd(k, 10),
  };
}

/** Carro visto por trás, com luz no teto, vidro com reflexo, lanternas e rodas. */
export function drawCarArt(ctx: Ctx, cx: number, by: number, w: number, tilt: number, blink: boolean) {
  const h = w * 0.72;
  ctx.save();
  ctx.translate(cx, by);
  ctx.rotate(tilt);
  if (blink) ctx.globalAlpha = 0.45;
  // sombra no asfalto
  const sh = ctx.createRadialGradient(0, 4, w * 0.1, 0, 4, w * 0.7);
  sh.addColorStop(0, "rgba(0,0,0,.5)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 5, w * 0.72, w * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  // rodas com pneu e aro
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -w * 0.6 : w * 0.38;
    const tg = ctx.createLinearGradient(x0, 0, x0 + w * 0.22, 0);
    tg.addColorStop(0, "#0b0b0b");
    tg.addColorStop(0.5, "#2a2a2a");
    tg.addColorStop(1, "#0b0b0b");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.roundRect(x0, -h * 0.44, w * 0.22, h * 0.46, 7);
    ctx.fill();
  }
  // corpo
  const body = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
  body.addColorStop(0, "#5c7a22");
  body.addColorStop(0.3, "#9bbd3e");
  body.addColorStop(0.5, "#b4d452");
  body.addColorStop(0.7, "#8fb236");
  body.addColorStop(1, "#4d661b");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.47, -h * 0.06);
  ctx.quadraticCurveTo(-w * 0.53, -h * 0.4, -w * 0.4, -h * 0.55);
  ctx.lineTo(-w * 0.28, -h * 0.97);
  ctx.quadraticCurveTo(0, -h * 1.1, w * 0.28, -h * 0.97);
  ctx.lineTo(w * 0.4, -h * 0.55);
  ctx.quadraticCurveTo(w * 0.53, -h * 0.4, w * 0.47, -h * 0.06);
  ctx.closePath();
  ctx.fill();
  // teto com luz
  const roof = ctx.createLinearGradient(0, -h * 1.1, 0, -h * 0.62);
  roof.addColorStop(0, "rgba(255,255,255,.55)");
  roof.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(-w * 0.25, -h * 0.9);
  ctx.quadraticCurveTo(0, -h * 1.1, w * 0.25, -h * 0.9);
  ctx.lineTo(w * 0.2, -h * 0.74);
  ctx.lineTo(-w * 0.2, -h * 0.74);
  ctx.closePath();
  ctx.fill();
  // retrovisores
  ctx.fillStyle = "#6f8f2a";
  ctx.beginPath();
  ctx.ellipse(-w * 0.5, -h * 0.66, w * 0.05, h * 0.06, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.5, -h * 0.66, w * 0.05, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  // vidro traseiro com reflexo
  const glass = ctx.createLinearGradient(0, -h * 0.98, 0, -h * 0.58);
  glass.addColorStop(0, "#cfe8f8");
  glass.addColorStop(0.5, "#5f88a8");
  glass.addColorStop(1, "#1f3548");
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-w * 0.24, -h * 0.6);
  ctx.lineTo(-w * 0.18, -h * 0.9);
  ctx.quadraticCurveTo(0, -h * 0.98, w * 0.18, -h * 0.9);
  ctx.lineTo(w * 0.24, -h * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.28)";
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, -h * 0.64);
  ctx.lineTo(-w * 0.13, -h * 0.9);
  ctx.lineTo(-w * 0.02, -h * 0.91);
  ctx.lineTo(-w * 0.1, -h * 0.64);
  ctx.closePath();
  ctx.fill();
  // faixa dourada
  ctx.fillStyle = "#e0a94a";
  ctx.beginPath();
  ctx.roundRect(-w * 0.42, -h * 0.51, w * 0.84, h * 0.05, 3);
  ctx.fill();
  // lanternas
  ctx.shadowColor = "#ff3b30";
  ctx.shadowBlur = 16;
  for (const sd of [-1, 1]) {
    const lx = sd < 0 ? -w * 0.45 : w * 0.21;
    const lg = ctx.createLinearGradient(lx, 0, lx + w * 0.24, 0);
    lg.addColorStop(0, "#ff6a5a");
    lg.addColorStop(1, "#c4160d");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.roundRect(lx, -h * 0.36, w * 0.24, h * 0.11, 4);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  // para-choque e placa
  const bg = ctx.createLinearGradient(0, -h * 0.2, 0, -h * 0.04);
  bg.addColorStop(0, "#3a3a3a");
  bg.addColorStop(1, "#121212");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(-w * 0.45, -h * 0.2, w * 0.9, h * 0.15, 6);
  ctx.fill();
  ctx.fillStyle = "#f7efe0";
  ctx.beginPath();
  ctx.roundRect(-w * 0.11, -h * 0.23, w * 0.22, h * 0.1, 3);
  ctx.fill();
  ctx.restore();
}
