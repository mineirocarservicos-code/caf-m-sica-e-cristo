import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { pageMeta } from "@/lib/ssr";
import { sfx } from "@/lib/sfx";
import { MuteButton } from "@/components/site/MuteButton";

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
const OBSTACLES: { e: string; s: number }[] = [
  { e: "🪨", s: 1 },
  { e: "🐍", s: 0.9 },
  { e: "🦂", s: 0.85 },
  { e: "🐪", s: 1.25 },
];
const ZFAR = 20;
const BEST_KEY = "cmc-carrinho-best";

type Obj = { z: number; lane: number; kind: "obs" | "fruit" | "star" | "turbo"; e: string; s: number; taken?: boolean };
type Deco = { z: number; side: number; e: string };
type G = {
  lane: number; // alvo: -1, 0, 1
  x: number; // posição suave
  vx: number;
  dist: number;
  speed: number;
  objs: Obj[];
  decos: Deco[];
  lives: number;
  hurt: number;
  score: number;
  fruits: number;
  nextSpawn: number;
  nextDeco: number;
  flash: number;
  pop: { t: number; text: string; color: string } | null;
  turbo: number;
};

function fresh(): G {
  return { lane: 0, x: 0, vx: 0, dist: 0, speed: 2.6, objs: [], decos: [], lives: 3, hurt: 0, score: 0, fruits: 0, nextSpawn: 9, nextDeco: 3, flash: 0, pop: null, turbo: 0 };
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
  const g = useRef<G>(fresh());
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [final, setFinal] = useState({ score: 0, fruits: 0 });
  const [best, setBest] = useState(0);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    try { setBest(Number(localStorage.getItem(BEST_KEY)) || 0); } catch { /* sem armazenamento */ }
  }, []);

  const move = useCallback((d: -1 | 1) => {
    if (phaseRef.current !== "play") return;
    const s = g.current;
    const nl = Math.max(-1, Math.min(1, s.lane + d));
    if (nl !== s.lane) sfx("swish");
    s.lane = nl;
  }, []);

  const start = () => {
    g.current = fresh();
    setPhase("play");
    sfx("start");
  };

  // teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") move(-1);
      else if (e.key === "ArrowRight" || e.key === "d") move(1);
      else if ((e.key === "Enter" || e.key === " ") && phaseRef.current !== "play") start();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  // laço do jogo
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let last = performance.now();
    let W = 0;
    let H = 0;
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
    const half = (z: number) => W * 0.62 * sc(z); // meia largura da pista
    const laneX = (lane: number, z: number) => W / 2 + lane * (half(z) * 0.62);

    const emoji = (e: string, x: number, y: number, size: number) => {
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(e, x, y);
    };

    const spawn = (s: G) => {
      const lanes = [-1, 0, 1];
      const blocked = new Set<number>();
      const n = Math.random() < Math.min(0.3, s.dist / 1200) ? 2 : 1;
      while (blocked.size < n) blocked.add(lanes[Math.floor(Math.random() * 3)]!);
      for (const l of blocked) {
        const o = OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)]!;
        s.objs.push({ z: ZFAR, lane: l, kind: "obs", e: o.e, s: o.s * 1.15 });
      }
      const free = lanes.filter((l) => !blocked.has(l));
      const r = Math.random();
      const l = free[Math.floor(Math.random() * free.length)]!;
      if (r < 0.1) s.objs.push({ z: ZFAR + 2.5, lane: 0 === l || free.includes(0) ? 0 : l, kind: "turbo", e: "🌟", s: 2 });
      else if (r < 0.28) s.objs.push({ z: ZFAR + 2.5, lane: l, kind: "star", e: "⭐", s: 1.8 });
      else if (r < 0.9) for (let i = 0; i < 3; i++) s.objs.push({ z: ZFAR + 1.5 + i * 1.7, lane: l, kind: "fruit", e: FRUITS[Math.floor(Math.random() * FRUITS.length)]!, s: 1 });
    };

    let engT = 0;
    const update = (dt: number) => {
      const s = g.current;
      s.turbo = Math.max(0, s.turbo - dt);
      engT -= dt;
      if (engT <= 0) { sfx("engine"); engT = s.turbo > 0 ? 0.1 : 0.34 - Math.min(0.14, s.speed * 0.02); }
      s.speed = Math.min(7, 2.6 + s.dist * 0.006) * (s.turbo > 0 ? 1.8 : 1);
      s.dist += s.speed * dt;
      // suavização da troca de pista
      const target = s.lane;
      s.vx += (target - s.x) * 60 * dt;
      s.vx *= Math.pow(0.0008, dt);
      s.x += s.vx * dt;
      s.x = Math.max(-1, Math.min(1, s.x));
      s.hurt = Math.max(0, s.hurt - dt);
      s.flash = Math.max(0, s.flash - dt);
      s.nextSpawn -= s.speed * dt;
      if (s.nextSpawn <= 0) {
        spawn(s);
        s.nextSpawn = 10 - Math.min(3.5, s.dist / 250);
      }
      s.nextDeco -= s.speed * dt;
      if (s.nextDeco <= 0) {
        const side = Math.random() < 0.5 ? -1 : 1;
        s.decos.push({ z: ZFAR, side, e: ["🌴", "🌴", "🪨", "🌵", "🌳"][Math.floor(Math.random() * 5)]! });
        s.nextDeco = 1.6 + Math.random() * 1.4;
      }
      for (const o of s.objs) o.z -= s.speed * dt;
      for (const d of s.decos) d.z -= s.speed * dt;
      // colisões na altura do carro
      for (const o of s.objs) {
        if (o.taken || o.z > 1.45 || o.z < 0.75) continue;
        if (Math.abs(o.lane - s.x) > 0.62) continue;
        if (o.kind === "obs") {
          if (s.hurt > 0) continue;
          o.taken = true;
          if (s.turbo > 0) {
            s.score += 5;
            s.pop = { t: 0.6, text: "Passou direto! 💨", color: "#ffd24a" };
            continue;
          }
          s.lives -= 1;
          s.hurt = 1.6;
          s.flash = 0.35;
          s.pop = { t: 0.9, text: "Ai! 💥", color: "#ff6b5a" };
          sfx("crash");
        } else {
          o.taken = true;
          if (o.kind === "turbo") {
            s.turbo = 3.5;
            s.score += 20;
            s.pop = { t: 1.1, text: "TURBO! 🚀", color: "#ff9d3a" };
            sfx("turbo");
            continue;
          } else if (o.kind === "star") {
            s.score += 50;
            s.pop = { t: 0.8, text: "+50 ⭐", color: "#ffd24a" };
            sfx("win");
          } else {
            s.score += 10;
            s.fruits += 1;
            s.pop = { t: 0.7, text: "+10", color: "#b9e36a" };
            sfx("coin");
          }
        }
      }
      s.objs = s.objs.filter((o) => o.z > 0.8 && !o.taken);
      s.decos = s.decos.filter((d) => d.z > 0.7);
      if (s.pop) {
        s.pop.t -= dt;
        if (s.pop.t <= 0) s.pop = null;
      }
      if (s.lives <= 0 && phaseRef.current === "play") {
        phaseRef.current = "over";
        const total = Math.floor(s.score + s.dist * 2);
        setFinal({ score: total, fruits: s.fruits });
        setBest((b) => {
          const nb = Math.max(b, total);
          try { localStorage.setItem(BEST_KEY, String(nb)); } catch { /* sem armazenamento */ }
          return nb;
        });
        sfx("win");
        setPhase("over");
      }
    };

    const draw = (running: boolean) => {
      const s = g.current;
      const hy = hor();
      // céu
      const sky = ctx.createLinearGradient(0, 0, 0, hy);
      sky.addColorStop(0, "#5fb4ee");
      sky.addColorStop(0.6, "#bfe3f7");
      sky.addColorStop(1, "#ffeab8");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, hy + 2);
      // sol
      const sun = ctx.createRadialGradient(W * 0.5, hy - 6, 4, W * 0.5, hy - 6, W * 0.32);
      sun.addColorStop(0, "rgba(255,244,200,1)");
      sun.addColorStop(0.25, "rgba(255,214,120,.85)");
      sun.addColorStop(1, "rgba(255,160,80,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, hy + 2);
      // montanhas (parallax pela posição lateral)
      const off = -s.x * 14;
      ctx.fillStyle = "#b99370";
      ctx.beginPath();
      ctx.moveTo(-20, hy);
      for (let i = 0; i <= 8; i++) ctx.lineTo(off + (i * W) / 7 - 20, hy - (i % 2 ? 26 : 52) - ((i * 37) % 18));
      ctx.lineTo(W + 20, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d1ad85";
      ctx.beginPath();
      ctx.moveTo(-20, hy);
      for (let i = 0; i <= 10; i++) ctx.lineTo(off * 1.6 + (i * W) / 9 - 30, hy - (i % 2 ? 12 : 30) - ((i * 53) % 12));
      ctx.lineTo(W + 20, hy);
      ctx.closePath();
      ctx.fill();
      // chão (deserto)
      const sand = ctx.createLinearGradient(0, hy, 0, H);
      sand.addColorStop(0, "#f0d49a");
      sand.addColorStop(1, "#dcb36f");
      ctx.fillStyle = sand;
      ctx.fillRect(0, hy, W, H - hy);
      // pista em faixas (estáticas no mundo, passam com a distância)
      const L = 1.3;
      const camX = s.x * 0.18;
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
        const xa = W / 2 - camX * half(a) * 0.3;
        const xb = W / 2 - camX * half(b) * 0.3;
        ctx.fillStyle = par ? "#6a6a73" : "#62626b";
        ctx.beginPath();
        ctx.moveTo(xa - ha, ya);
        ctx.lineTo(xa + ha, ya);
        ctx.lineTo(xb + hb, yb);
        ctx.lineTo(xb - hb, yb);
        ctx.closePath();
        ctx.fill();
        // zebra das bordas
        ctx.fillStyle = par ? "#f4ecd9" : "#c9442f";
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
        // pontilhado das pistas
        if (par) {
          ctx.fillStyle = "rgba(255,255,255,.7)";
          for (const k of [-1 / 3, 1 / 3]) {
            const wa = ha * 0.018;
            const wb = hb * 0.018;
            ctx.beginPath();
            ctx.moveTo(xa + k * ha * 2 * 0.5 * 1 - wa, ya);
            ctx.lineTo(xa + k * ha * 2 * 0.5 * 1 + wa, ya);
            ctx.lineTo(xb + k * hb * 2 * 0.5 * 1 + wb, yb);
            ctx.lineTo(xb + k * hb * 2 * 0.5 * 1 - wb, yb);
            ctx.fill();
          }
        }
      }
      // objetos e cenário, do fundo para frente
      type Item = { z: number; draw: () => void };
      const items: Item[] = [];
      for (const d of s.decos) {
        items.push({
          z: d.z,
          draw: () => {
            const x = W / 2 + d.side * (half(d.z) * 1.35 + 14) - camX * half(d.z) * 0.3;
            const y = yAt(d.z);
            const size = 70 * sc(d.z);
            ctx.fillStyle = "rgba(0,0,0,.2)";
            ctx.beginPath();
            ctx.ellipse(x, y, size * 0.4, size * 0.08, 0, 0, Math.PI * 2);
            ctx.fill();
            emoji(d.e, x, y, size);
          },
        });
      }
      for (const o of s.objs) {
        items.push({
          z: o.z,
          draw: () => {
            const x = laneX(o.lane, o.z) - camX * half(o.z) * 0.3;
            const y = yAt(o.z);
            const size = 78 * sc(o.z) * o.s;
            ctx.fillStyle = "rgba(0,0,0,.35)";
            ctx.beginPath();
            ctx.ellipse(x, y, size * 0.45, size * 0.1, 0, 0, Math.PI * 2);
            ctx.fill();
            if (o.kind !== "obs") {
              ctx.shadowColor = o.kind === "star" ? "#ffd24a" : "#ffffff";
              ctx.shadowBlur = 16 * sc(o.z);
            }
            emoji(o.e, x, y - (o.kind === "obs" ? 0 : size * 0.12 + Math.sin((s.dist + o.z) * 3) * size * 0.05), size);
            ctx.shadowBlur = 0;
          },
        });
      }
      items.sort((a, b) => b.z - a.z);
      for (const it of items) if (it.z > 1.35) it.draw();
      // carro
      const carZ = 1.12;
      const carX = laneX(s.x, carZ) - camX * half(carZ) * 0.3;
      const carW = W * 0.27;
      const bob = running ? Math.sin(s.dist * 6) * 1.2 : 0;
      drawCar(ctx, carX, yAt(carZ) + bob, carW, s.vx * 0.05, s.hurt > 0 && Math.floor(s.hurt * 10) % 2 === 0);
      for (const it of items) if (it.z <= 1.35) it.draw();
      if (s.turbo > 0) {
        ctx.strokeStyle = "rgba(255,255,255,.55)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + s.dist;
          const x0 = W / 2 + Math.cos(a) * W * 0.25;
          const y0 = H * 0.55 + Math.sin(a) * H * 0.25;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(W / 2 + Math.cos(a) * W * 0.6, H * 0.55 + Math.sin(a) * H * 0.6);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255,170,60,.12)";
        ctx.fillRect(0, 0, W, H);
      }
      // vinheta de dano
      if (s.flash > 0) {
        ctx.fillStyle = `rgba(255,60,40,${s.flash})`;
        ctx.fillRect(0, 0, W, H);
      }
      // HUD
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(0,0,0,.45)";
      roundRect(ctx, 10, 10, 128, 44, 22);
      ctx.fill();
      ctx.fillStyle = "#fff8ea";
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText(String(Math.floor(s.score + s.dist * 2)), 24, 40);
      ctx.font = "600 13px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#e0c98a";
      ctx.fillText(`🍇 ${s.fruits}`, 80, 38);
      ctx.textAlign = "right";
      ctx.font = "22px serif";
      ctx.fillStyle = "#fff";
      ctx.fillText("❤️".repeat(Math.max(0, s.lives)) + "🖤".repeat(Math.max(0, 3 - s.lives)), W - 12, 38);
      if (s.pop) {
        ctx.textAlign = "center";
        ctx.fillStyle = s.pop.color;
        ctx.font = "900 34px Inter, system-ui, sans-serif";
        ctx.globalAlpha = Math.min(1, s.pop.t * 2);
        ctx.fillText(s.pop.text, W / 2, H * 0.55 - (0.9 - s.pop.t) * 40);
        ctx.globalAlpha = 1;
      }
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const running = phaseRef.current === "play";
      if (running) update(dt);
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

  return (
    <div className="mx-auto max-w-md px-4 py-5">
      <div className="flex items-center justify-between">
        <Link to="/jogos" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-muted)]"><ArrowLeft size={16} /> Jogos</Link>
        <span className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">Recorde: {best} <MuteButton /></span>
      </div>
      <p className="kicker mt-3">Jogo de corrida</p>
      <h1 className="page-title !text-2xl">Estrada de Jericó</h1>

      <div
        className="relative mt-3 overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/15 select-none"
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
          <>
            <button type="button" aria-label="Esquerda" onPointerDown={(e) => { e.stopPropagation(); move(-1); }} onPointerUp={(e) => e.stopPropagation()} className="absolute bottom-4 left-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/30 text-white shadow-lg ring-2 ring-white/60 backdrop-blur active:scale-90 active:bg-white/50"><ChevronLeft size={44} /></button>
            <button type="button" aria-label="Direita" onPointerDown={(e) => { e.stopPropagation(); move(1); }} onPointerUp={(e) => e.stopPropagation()} className="absolute bottom-4 right-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/30 text-white shadow-lg ring-2 ring-white/60 backdrop-blur active:scale-90 active:bg-white/50"><ChevronRight size={44} /></button>
          </>
        )}
        {phase !== "play" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 p-6 text-center backdrop-blur-[2px]">
            {phase === "ready" ? (
              <>
                <p className="text-5xl">🚙</p>
                <h2 className="text-2xl font-black text-white">Estrada de Jericó</h2>
                <p className="max-w-[16rem] text-sm text-white/80">Use os botões ◀ ▶ para trocar de pista. Desvie das pedras e dos bichos do deserto e pegue as frutas e as estrelas. A estrela dourada dá TURBO!</p>
              </>
            ) : (
              <>
                <p className="text-5xl">🏁</p>
                <h2 className="text-2xl font-black text-white">Fim da corrida!</h2>
                <p className="text-5xl font-black text-[#e0a94a]">{final.score}</p>
                <p className="text-sm text-white/80">pontos · {final.fruits} frutas colhidas</p>
                {final.score >= best && final.score > 0 && <p className="text-sm font-bold text-[#b9e36a]">Novo recorde! 🎉</p>}
              </>
            )}
            <button type="button" onClick={(e) => { e.stopPropagation(); start(); }} onPointerUp={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} className="mt-1 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--brand)] px-8 text-base font-extrabold text-[var(--brand-ink)] shadow-lg">
              {phase === "ready" ? <><Play size={18} /> Jogar</> : <><RotateCcw size={18} /> Jogar de novo</>}
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-[var(--text-muted)]">🍇 fruta +10 · ⭐ estrelão +50 · 🌟 turbo: corre mais e passa direto! · pedra ou bicho tira 1 coração.</p>
    </div>
  );
}
