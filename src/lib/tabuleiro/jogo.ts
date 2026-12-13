// Tabuleiro de Jerusalém: jogo de percurso com dado, perguntas da Bíblia, prêmios e prendas.
// Feito em DOM + SVG puro (sem dependências) para rodar leve no celular.
import { PERGUNTAS, type PerguntaTab } from "./perguntas";

export type SomTab = "dado" | "parar" | "passo" | "certo" | "errado" | "premio" | "prenda" | "vitoria" | "clique";
export type OpcoesTab = { som?: (s: SomTab) => void };

const FINAL = 28; // casa de Jerusalém (chegada)
const W = 360;
const H = 500;
const CORES = [
  { nome: "Azul", cor: "#2f7fe0", escura: "#1b4f94" },
  { nome: "Vermelho", cor: "#e04a3f", escura: "#922a23" },
  { nome: "Verde", cor: "#3aa356", escura: "#21683a" },
  { nome: "Amarelo", cor: "#f2b705", escura: "#9a7300" },
];

type Jogador = { nome: string; cor: string; escura: string; pos: number; preso: boolean; deserto: number };
type Carta = { tipo: "premio" | "prenda"; emoji: string; titulo: string; texto: string; efeito: Efeito };
type Efeito =
  | { k: "andar"; n: number }
  | { k: "denovo" }
  | { k: "voltar"; n: number }
  | { k: "inicio" }
  | { k: "preso" }
  | { k: "deserto" };

const PREMIOS: Carta[] = [
  { tipo: "premio", emoji: "👣", titulo: "Ande mais 1 casa", texto: "Resposta certa! O caminho se abre para você.", efeito: { k: "andar", n: 1 } },
  { tipo: "premio", emoji: "🐪", titulo: "Ande mais 2 casas", texto: "Um camelo te deu carona pela estrada!", efeito: { k: "andar", n: 2 } },
  { tipo: "premio", emoji: "🐎", titulo: "Ande mais 3 casas", texto: "Você seguiu firme como os cavalos do rei!", efeito: { k: "andar", n: 3 } },
  { tipo: "premio", emoji: "🎲", titulo: "Jogue o dado de novo", texto: "Sabedoria vale ouro: jogue mais uma vez!", efeito: { k: "denovo" } },
];
const PRENDAS: Carta[] = [
  { tipo: "prenda", emoji: "↩️", titulo: "Volte 2 casas", texto: "Errou o caminho, volte um pouquinho.", efeito: { k: "voltar", n: 2 } },
  { tipo: "prenda", emoji: "🌪️", titulo: "Volte 3 casas", texto: "Uma tempestade de areia te empurrou para trás.", efeito: { k: "voltar", n: 3 } },
  { tipo: "prenda", emoji: "🏁", titulo: "Volte para o início", texto: "Recomece a jornada desde a saída.", efeito: { k: "inicio" } },
  { tipo: "prenda", emoji: "🧱", titulo: "Preso na muralha de Jericó", texto: "Você só sai de lá quando tirar 6 no dado.", efeito: { k: "preso" } },
  { tipo: "prenda", emoji: "🏜️", titulo: "Fique no deserto", texto: "Você fica 2 rodadas sem jogar, no deserto.", efeito: { k: "deserto" } },
];
// "Volte para o início" sai menos vezes que as outras prendas
const PESO_PRENDAS = [3, 3, 1, 2, 2];

const ehPergunta = (c: number) => c > 0 && c < FINAL && c % 2 === 0;

// Casas do percurso: trilha em serpente de baixo (saída) para cima (Jerusalém).
// 5 fileiras inteiras de 5 blocos e uma última fileira que termina no meio, embaixo do portão.
const XS = [68, 124, 180, 236, 292];
function casas(): { x: number; y: number }[] {
  const ys = [448, 386, 324, 262, 200];
  const pts: { x: number; y: number }[] = [];
  ys.forEach((y, r) => {
    const fila = r % 2 === 0 ? XS : [...XS].reverse();
    fila.forEach((x) => pts.push({ x, y }));
  });
  [292, 236, 180].forEach((x) => pts.push({ x, y: 138 }));
  pts.push({ x: 180, y: 88 }); // 28: portão de Jerusalém
  return pts;
}
const CASAS = casas();
const PRISAO = { x: 58, y: 58 };
const DESERTO = { x: 302, y: 58 };

function embaralhar<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

function sortearPrenda(): Carta {
  const total = PESO_PRENDAS.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < PRENDAS.length; i++) {
    r -= PESO_PRENDAS[i]!;
    if (r <= 0) return PRENDAS[i]!;
  }
  return PRENDAS[0]!;
}

const CSS = `
.tb{--tb-ouro:#e0a94a;--tb-tinta:#2a1c10;position:relative;font-family:Inter,system-ui,sans-serif;color:#fff8ea;user-select:none;-webkit-user-select:none}
.tb *{box-sizing:border-box}
.tb-mesa{position:relative;width:100%;aspect-ratio:${W}/${H};border-radius:24px;overflow:hidden;box-shadow:0 20px 50px -18px rgba(0,0,0,.8);background:#fdf7ea}
.tb-mesa svg{display:block;width:100%;height:100%}
.tb-peao{transition:transform .26s cubic-bezier(.3,1.4,.5,1)}
.tb-painel{margin-top:12px;display:flex;align-items:center;gap:12px}
.tb-vez{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}
.tb-vez-cor{width:30px;height:30px;border-radius:50%;flex:none;border:3px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,.25)}
.tb-vez-txt{min-width:0}
.tb-vez-nome{font-weight:900;font-size:16px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb-vez-dica{font-size:12px;opacity:.75;margin-top:2px;line-height:1.25}
.tb-vez-k{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--tb-ouro)}
.tb-info{width:44px;height:44px;border-radius:50%;flex:none;border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;font:900 20px Georgia,serif}
.tb-dado{width:76px;height:76px;flex:none;border:0;padding:0;background:none;cursor:pointer;perspective:420px;border-radius:20px;-webkit-tap-highlight-color:transparent}
.tb-dado.bloq{opacity:.45;pointer-events:none}
.tb-dado.fixo{pointer-events:none}
.tb-dado.chama{box-shadow:0 0 0 3px var(--tb-vez,#e0a94a),0 0 22px var(--tb-vez,#e0a94a)}
.tb-dado::after{content:"";position:absolute;left:16px;right:16px;bottom:4px;height:8px;border-radius:50%;background:rgba(0,0,0,.35);filter:blur(3px)}
.tb-dado{position:relative}
.tb-cubo{position:relative;width:62px;height:62px;margin:7px;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,1.3,.4,1)}
.tb-cubo.rolando{animation:tb-rola .55s linear infinite;transition:none}
@keyframes tb-rola{from{transform:rotateX(-20deg) rotateY(25deg)}to{transform:rotateX(340deg) rotateY(745deg)}}
.tb-face{position:absolute;inset:0;border-radius:12px;background:linear-gradient(145deg,#ffffff,#eef0f6);box-shadow:inset 0 0 0 2px rgba(0,0,0,.06),inset -4px -6px 10px rgba(80,90,140,.18);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:7px;backface-visibility:hidden}
.tb-pip{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#4a4f63,#12131a);align-self:center;justify-self:center;visibility:hidden}
.tb-pip.on{visibility:visible}
.tb-sombra-dado{position:absolute}
@keyframes tb-gira{0%{transform:rotate(0) scale(1)}25%{transform:rotate(12deg) scale(1.05)}50%{transform:rotate(0) scale(1)}75%{transform:rotate(-12deg) scale(1.05)}100%{transform:rotate(0) scale(1)}}
@keyframes tb-pula{0%{transform:scale(1.25)}60%{transform:scale(.95)}100%{transform:scale(1)}}
.tb-fundo{position:fixed;inset:0;z-index:60;background:rgba(10,6,3,.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px}
.tb-card{width:100%;max-width:380px;max-height:88svh;overflow-y:auto;border-radius:26px;background:linear-gradient(170deg,#3a2716,#1d1309);border:1px solid rgba(224,169,74,.45);box-shadow:0 30px 60px rgba(0,0,0,.6);padding:20px;text-align:center;animation:tb-entra .28s ease-out}
@keyframes tb-entra{from{transform:translateY(18px) scale(.96);opacity:0}}
.tb-card h2{margin:6px 0 4px;font-size:22px;font-weight:900;line-height:1.15}
.tb-card p{margin:6px 0;font-size:15px;line-height:1.45}
.tb-emoji{font-size:54px;line-height:1.1}
.tb-kicker{font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--tb-ouro)}
.tb-pergunta{font-size:18px!important;font-weight:800;margin:10px 0 14px!important}
.tb-opcoes{display:grid;gap:10px;text-align:left}
.tb-opcao{width:100%;min-height:52px;border-radius:16px;border:2px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff8ea;font:700 16px Inter,system-ui,sans-serif;padding:10px 14px;text-align:left;cursor:pointer}
.tb-opcao.certa{border-color:#6fcf6a;background:rgba(111,207,106,.25)}
.tb-opcao.errada{border-color:#ff6b5a;background:rgba(255,107,90,.22)}
.tb-ref{font-size:12px!important;color:var(--tb-ouro);font-weight:800;letter-spacing:.08em}
.tb-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;width:100%;margin-top:14px;border:0;border-radius:999px;background:#7c9a2e;color:#fffdf2;font:900 17px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.tb-btn.sec{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);margin-top:8px}
.tb-carta{border-radius:20px;padding:18px 14px;margin:10px 0 4px;border:2px solid}
.tb-carta.premio{background:linear-gradient(160deg,rgba(111,207,106,.28),rgba(111,207,106,.08));border-color:#6fcf6a}
.tb-carta.prenda{background:linear-gradient(160deg,rgba(255,107,90,.28),rgba(255,107,90,.08));border-color:#ff6b5a}
.tb-carta{animation:tb-vira .5s ease-out}
@keyframes tb-vira{0%{transform:perspective(600px) rotateY(90deg)}100%{transform:perspective(600px) rotateY(0)}}
.tb-qtd{display:flex;gap:10px;justify-content:center;margin:12px 0}
.tb-qtd button{width:64px;height:64px;border-radius:18px;border:2px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;font:900 24px Inter,system-ui,sans-serif;cursor:pointer}
.tb-qtd button.on{border-color:var(--tb-ouro);background:rgba(224,169,74,.25)}
.tb-lista{display:grid;gap:8px;text-align:left;margin-top:8px}
.tb-lista div{display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.06);border-radius:14px;padding:10px;font-size:14px;line-height:1.4}
.tb-lista span:first-child{font-size:22px;line-height:1}
.tb-h3{margin:14px 0 4px;text-align:left;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--tb-ouro)}
.tb-cores{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:6px}
.tb-nomes{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.tb-nome{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:0 12px;min-height:48px}
.tb-nome i{width:18px;height:18px;border-radius:50%;flex:none;border:2px solid #fff}
.tb-nome input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#fff;font:700 16px Inter,system-ui,sans-serif}
.tb-nome input::placeholder{color:rgba(255,255,255,.45)}
.tb-nome:focus-within{border-color:var(--tb-ouro)}
.tb-cores span{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;background:rgba(255,255,255,.07);padding:6px 10px;border-radius:999px}
.tb-cores i{width:14px;height:14px;border-radius:50%;display:inline-block;border:2px solid #fff}
`;

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// ---------- desenho do tabuleiro ----------
const COR_CASA = "#f3e2c0";
const COR_PERGUNTA = "#6f4fd8";
function escurecer(hex: string, f = 0.72): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

function svgTabuleiro(): string {
  const trilha = CASAS.slice(0, FINAL).map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
  const palmeira = (x: number, y: number, s = 1) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="2" cy="2" rx="14" ry="4" fill="rgba(90,60,20,.18)"/>
      <path d="M0 0 C2 -14 -2 -26 2 -40" stroke="#8a5d34" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g fill="#2fa25a"><path d="M2 -40 C-14 -46 -24 -38 -28 -30 C-16 -38 -6 -38 2 -40Z"/><path d="M2 -40 C18 -48 28 -40 32 -32 C20 -40 10 -40 2 -40Z"/>
      <path d="M2 -40 C-8 -56 -2 -62 6 -64 C0 -56 0 -48 2 -40Z"/></g>
      <g fill="#46c06f"><path d="M2 -40 C14 -54 24 -54 28 -50 C18 -50 8 -46 2 -40Z"/><path d="M2 -40 C-10 -52 -20 -52 -24 -48 C-14 -48 -6 -46 2 -40Z"/></g>
    </g>`;
  const blocos = CASAS.map((p, i) => {
    if (i === FINAL)
      return `<g transform="translate(${p.x} ${p.y})">
        <rect x="-23" y="-17" width="46" height="40" rx="11" fill="#b07a12"/>
        <rect x="-23" y="-21" width="46" height="39" rx="11" fill="url(#tb-ouro)" stroke="#fff" stroke-width="2.5"/>
        <text y="6" font-size="22" text-anchor="middle">⭐</text></g>`;
    // casas comuns todas iguais; só as de pergunta têm cor própria (mais limpo)
    const q = ehPergunta(i);
    const cor = i === 0 ? "#2fa25a" : q ? COR_PERGUNTA : COR_CASA;
    const corNum = i === 0 || q ? "#fff" : "#8a6232";
    const meio = i === 0
      ? `<text y="4" font-size="9.5" font-weight="900" fill="#fff" text-anchor="middle">INÍCIO</text>`
      : q
        ? `<circle r="11" fill="#fff"/><text y="5.5" font-size="15" font-weight="900" fill="${escurecer(cor, 0.85)}" text-anchor="middle">?</text>
           <text x="-17" y="-10" font-size="8" font-weight="900" fill="rgba(255,255,255,.95)">${i}</text>`
        : `<text y="6" font-size="17" font-weight="900" fill="${corNum}" text-anchor="middle">${i}</text>`;
    return `<g transform="translate(${p.x} ${p.y})">
      <rect x="-22" y="-16" width="44" height="38" rx="10" fill="${q || i === 0 ? escurecer(cor) : "#d3b27e"}"/>
      <rect x="-22" y="-20" width="44" height="37" rx="10" fill="${cor}"/>
      <rect x="-18" y="-17" width="36" height="10" rx="5" fill="rgba(255,255,255,${q || i === 0 ? ".22" : ".5"})"/>
      ${meio}</g>`;
  }).join("");
  const zona = (x: number, titulo: string, corTopo: string, corBase: string, desenho: string) => `
    <g transform="translate(${x} 22)">
      <rect x="0" y="6" width="92" height="74" rx="16" fill="${corBase}"/>
      <rect x="0" y="0" width="92" height="74" rx="16" fill="#fffaf0" stroke="${corTopo}" stroke-width="2.5"/>
      <rect x="0" y="0" width="92" height="20" rx="10" fill="${corTopo}"/><rect x="0" y="10" width="92" height="10" fill="${corTopo}"/>
      <text x="46" y="13.5" font-size="${titulo.length > 12 ? 7 : 8.6}" font-weight="900" fill="#fff" text-anchor="middle">${titulo}</text>
      ${desenho}
    </g>`;
  const tijolos = Array.from({ length: 3 }, (_, r) => Array.from({ length: 5 }, (_, c) =>
    `<rect x="${8 + c * 16 + (r % 2) * 7}" y="${26 + r * 14}" width="14" height="11" rx="2.5" fill="${(r + c) % 2 ? "#d9a35c" : "#c98d45"}"/>`).join("")).join("");
  return `
  <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
    <defs>
      <linearGradient id="tb-fundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f4fb"/><stop offset=".22" stop-color="#fdf7ea"/><stop offset="1" stop-color="#f6ead2"/></linearGradient>
      <radialGradient id="tb-ouro" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".6" stop-color="#f6c443"/><stop offset="1" stop-color="#dd9a1c"/></radialGradient>
      <linearGradient id="tb-muro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2dcae"/><stop offset="1" stop-color="#e2c38a"/></linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#tb-fundo)"/>
    <path d="M0 112 Q70 92 140 108 Q220 90 290 106 Q330 98 360 104 L360 124 L0 124Z" fill="#f0e0bd"/>
    <!-- Jerusalém -->
    <g>
      <ellipse cx="180" cy="114" rx="86" ry="6" fill="rgba(120,80,30,.15)"/>
      <rect x="114" y="62" width="132" height="48" rx="4" fill="url(#tb-muro)"/>
      <rect x="114" y="62" width="132" height="8" fill="#d9b773"/>
      ${Array.from({ length: 11 }, (_, i) => `<rect x="${116 + i * 11.6}" y="55" width="7" height="8" rx="1.5" fill="#e8cd95"/>`).join("")}
      <rect x="102" y="48" width="22" height="62" rx="4" fill="#ecd4a2"/><rect x="117" y="48" width="7" height="62" fill="#d7b878"/>
      <rect x="236" y="48" width="22" height="62" rx="4" fill="#ecd4a2"/><rect x="251" y="48" width="7" height="62" fill="#d7b878"/>
      <rect x="146" y="22" width="68" height="38" rx="3" fill="#fbf1d9"/><rect x="200" y="22" width="14" height="38" fill="#e9d6ab"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${151 + i * 10.5}" y="29" width="4" height="28" rx="2" fill="#e2cc9a"/>`).join("")}
      <path d="M140 24 L180 6 L220 24Z" fill="#f2c14e"/><path d="M180 6 L220 24 L200 24Z" fill="#d9a233"/>
      <rect x="144" y="42" width="72" height="14" rx="7" fill="#8a5d2a"/>
      <text x="180" y="52.5" font-size="8.6" font-weight="900" fill="#fff6e0" text-anchor="middle" letter-spacing=".6">JERUSALÉM</text>
    </g>
    ${zona(8, "MURALHA DE JERICÓ", "#b5793a", "#8a5a28", tijolos)}
    ${zona(260, "DESERTO", "#e2a03a", "#b37a22", `<path d="M4 62 Q26 44 50 58 Q70 46 88 54 L88 70 Q88 74 84 74 L8 74 Q4 74 4 70Z" fill="#f2c46e"/><text x="18" y="56" font-size="17">🌵</text><text x="60" y="42" font-size="15">☀️</text>`)}
    <!-- trilha com profundidade -->
    <path d="${trilha}" fill="none" stroke="rgba(120,80,30,.16)" stroke-width="54" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 6)"/>
    <path d="${trilha}" fill="none" stroke="#ffffff" stroke-width="50" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${trilha}" fill="none" stroke="#efe3c9" stroke-width="2" stroke-dasharray="2 6" stroke-linejoin="round"/>
    <path d="M180 138 L180 92" stroke="#ffffff" stroke-width="34" stroke-linecap="round"/>
    ${palmeira(20, 490, 0.7)}${palmeira(340, 492, 0.75)}${palmeira(22, 300, 0.55)}${palmeira(338, 240, 0.55)}${palmeira(74, 156, 0.6)}${palmeira(122, 158, 0.5)}
    ${blocos}
    <g id="tb-peoes"></g>
  </svg>`;
}

function svgPeao(cor: string, escura: string): string {
  const id = `pg${cor.slice(1)}`;
  return `<g>
    <defs><radialGradient id="${id}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".35" stop-color="${cor}"/><stop offset="1" stop-color="${escura}"/></radialGradient></defs>
    <ellipse cx="0" cy="14" rx="11" ry="4" fill="rgba(0,0,0,.28)"/>
    <path d="M-10 13 Q-10 3 -4 -1 Q-8 -4 -8 -9 A8 8 0 1 1 8 -9 Q8 -4 4 -1 Q10 3 10 13 Z" fill="url(#${id})" stroke="#fff" stroke-width="2"/>
  </g>`;
}

// ---------- jogo ----------
export function montarTabuleiro(raiz: HTMLElement, opcoes: OpcoesTab = {}): () => void {
  const som = (s: SomTab) => {
    try { opcoes.som?.(s); } catch { /* sem som */ }
  };
  const timers: number[] = [];
  const esperar = (ms: number) => new Promise<void>((ok) => { timers.push(window.setTimeout(ok, ms)); });

  const estilo = el("style");
  estilo.textContent = CSS;
  const tb = el("div", "tb");
  const mesa = el("div", "tb-mesa", svgTabuleiro());
  const painel = el("div", "tb-painel");
  const vez = el("div", "tb-vez");
  const vezCor = el("div", "tb-vez-cor");
  const vezTxt = el("div", "tb-vez-txt");
  const vezNome = el("div", "tb-vez-nome");
  const vezDica = el("div", "tb-vez-dica");
  const vezK = el("div", "tb-vez-k", "Vez de");
  vezTxt.append(vezK, vezNome, vezDica);
  vez.append(vezCor, vezTxt);
  const info = el("button", "tb-info", "i");
  info.setAttribute("aria-label", "Como jogar");
  const dado = el("button", "tb-dado");
  dado.setAttribute("aria-label", "Dado");
  const cubo = el("div", "tb-cubo");
  // faces: 1 frente, 6 trás, 2 direita, 5 esquerda, 3 em cima, 4 embaixo
  const POS_FACE: Record<number, string> = {
    1: "translateZ(31px)", 6: "rotateY(180deg) translateZ(31px)", 2: "rotateY(90deg) translateZ(31px)",
    5: "rotateY(-90deg) translateZ(31px)", 3: "rotateX(90deg) translateZ(31px)", 4: "rotateX(-90deg) translateZ(31px)",
  };
  for (let n = 1; n <= 6; n++) {
    const f = el("div", "tb-face");
    f.style.transform = POS_FACE[n]!;
    for (let i = 0; i < 9; i++) f.append(el("div", PIPS[n]!.includes(i) ? "tb-pip on" : "tb-pip"));
    cubo.append(f);
  }
  dado.append(cubo);
  painel.append(vez, info, dado);
  tb.append(estilo, mesa, painel);
  raiz.append(tb);
  const camada = mesa.querySelector("#tb-peoes") as SVGGElement;

  let jogadores: Jogador[] = [];
  const nomes: string[] = [];
  let atual = 0;
  let estado: "config" | "esperando" | "rolando" | "ocupado" | "fim" = "config";
  let face = 1;
  let giro = 0;
  let baralho = embaralhar(PERGUNTAS);
  let modal: HTMLElement | null = null;
  let vivo = true;

  // gira o cubo para mostrar a face n de frente
  const VER_FACE: Record<number, string> = {
    1: "rotateX(0deg) rotateY(0deg)", 6: "rotateX(0deg) rotateY(180deg)", 2: "rotateX(0deg) rotateY(-90deg)",
    5: "rotateX(0deg) rotateY(90deg)", 3: "rotateX(-90deg) rotateY(0deg)", 4: "rotateX(90deg) rotateY(0deg)",
  };
  let voltas = 0;
  const mostrarFace = (n: number) => {
    face = n;
    voltas += 1;
    // para com o número sorteado de frente para quem joga
    cubo.style.transform = `rotateX(-5deg) rotateY(7deg) rotateZ(${voltas * 360}deg) ${VER_FACE[n]}`;
  };
  mostrarFace(1);

  // posição de desenho de cada peão (casa, prisão ou deserto), com deslocamento quando dividem o lugar
  function pontoDo(j: Jogador, idx: number) {
    const juntos = jogadores.filter((o) => lugar(o) === lugar(j));
    const k = juntos.indexOf(j);
    const n = juntos.length;
    const base = j.preso ? PRISAO : j.deserto > 0 ? DESERTO : CASAS[Math.min(j.pos, FINAL)]!;
    const off = n <= 1 ? { x: 0, y: 0 } : { x: (k - (n - 1) / 2) * 12, y: (k % 2) * -5 };
    return { x: base.x + off.x, y: base.y + off.y - 6 + (idx === atual && estado !== "config" ? -3 : 0) };
  }
  const lugar = (j: Jogador) => (j.preso ? "p" : j.deserto > 0 ? "d" : `c${Math.min(j.pos, FINAL)}`);

  function desenharPeoes() {
    // o peão da vez vai por último (fica por cima)
    const ordem = jogadores.map((j, i) => i).sort((a, b) => (a === atual ? 1 : b === atual ? -1 : a - b));
    for (const i of ordem) {
      const j = jogadores[i]!;
      let g = camada.querySelector<SVGGElement>(`[data-j="${i}"]`);
      if (!g) {
        g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("data-j", String(i));
        g.setAttribute("class", "tb-peao");
        g.innerHTML = svgPeao(j.cor, j.escura);
        camada.append(g);
      }
      camada.append(g); // reordena
      const p = pontoDo(j, i);
      g.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
  }

  function atualizarPainel() {
    const j = jogadores[atual];
    if (!j) {
      vezCor.style.background = "#555";
      vezNome.textContent = "Tabuleiro de Jerusalém";
      vezDica.textContent = "Escolha quantos vão jogar";
      dado.classList.add("bloq");
      return;
    }
    vezCor.style.background = j.cor;
    tb.style.setProperty("--tb-vez", j.cor);
    vezNome.textContent = j.nome;
    vezDica.textContent =
      estado === "rolando" ? "Toque no dado para parar" :
      estado === "esperando" ? (j.preso ? "Preso: precisa tirar 6" : "Toque no dado para rolar") : "…";
    // enquanto o peão anda, o dado fica bem visível mostrando o número que saiu (só não aceita toque)
    dado.classList.toggle("bloq", !(estado === "esperando" || estado === "rolando" || estado === "ocupado"));
    dado.classList.toggle("fixo", estado === "ocupado");
    dado.classList.toggle("chama", estado === "esperando");
  }

  // ---------- janelas (cards) ----------
  function abrir(conteudo: HTMLElement) {
    fechar();
    const fundo = el("div", "tb-fundo");
    const card = el("div", "tb-card");
    card.append(conteudo);
    fundo.append(card);
    tb.append(fundo);
    modal = fundo;
    return card;
  }
  function fechar() { modal?.remove(); modal = null; }
  function aviso(emoji: string, titulo: string, texto: string, botao = "OK"): Promise<void> {
    return new Promise((ok) => {
      const c = el("div", "", `<div class="tb-emoji">${emoji}</div><h2>${esc(titulo)}</h2><p>${esc(texto)}</p>`);
      const b = el("button", "tb-btn", esc(botao));
      b.onclick = () => { som("clique"); fechar(); ok(); };
      c.append(b);
      abrir(c);
    });
  }

  function telaConfig() {
    estado = "config";
    jogadores = [];
    camada.innerHTML = "";
    atualizarPainel();
    let qtd = 2;
    const c = el("div");
    c.innerHTML = `<div class="tb-emoji">🎲</div><div class="tb-kicker">Jogo de tabuleiro</div><h2>Tabuleiro de Jerusalém</h2>
      <p>Uma aventura pela estrada até Jerusalém. Responda as perguntas da Bíblia, ganhe prêmios e fuja das prendas!</p>
      <div class="tb-h3" style="text-align:center">Quantos jogadores?</div>`;
    const linha = el("div", "tb-qtd");
    // cada jogador pode escrever o nome (o que já foi digitado não se perde ao trocar a quantidade)
    const cores = el("div", "tb-nomes");
    const pintarCores = () => {
      cores.innerHTML = "";
      CORES.slice(0, qtd).forEach((k, i) => {
        const lin = el("label", "tb-nome");
        const bola = el("i");
        bola.style.background = k.cor;
        const inp = document.createElement("input");
        inp.type = "text";
        inp.maxLength = 14;
        inp.placeholder = `Nome do jogador ${i + 1}`;
        inp.value = nomes[i] ?? "";
        inp.oninput = () => { nomes[i] = inp.value; };
        lin.append(bola, inp);
        cores.append(lin);
      });
    };
    [2, 3, 4].forEach((n) => {
      const b = el("button", n === qtd ? "on" : "", String(n));
      b.onclick = () => {
        qtd = n; som("clique");
        linha.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.textContent === String(n)));
        pintarCores();
      };
      linha.append(b);
    });
    pintarCores();
    const comecar = el("button", "tb-btn", "▶ Começar");
    comecar.onclick = () => {
      som("clique");
      jogadores = CORES.slice(0, qtd).map((k, i) => ({ nome: (nomes[i] ?? "").trim() || `Jogador ${i + 1}`, cor: k.cor, escura: k.escura, pos: 0, preso: false, deserto: 0 }));
      atual = 0;
      baralho = embaralhar(PERGUNTAS);
      fechar();
      estado = "esperando";
      desenharPeoes();
      atualizarPainel();
    };
    const regras = el("button", "tb-btn sec", "Como jogar");
    regras.onclick = () => { som("clique"); telaRegras(() => telaConfig()); };
    c.append(linha, cores, comecar, regras);
    abrir(c);
  }

  function telaRegras(depois?: () => void) {
    const c = el("div");
    c.innerHTML = `<div class="tb-emoji">📜</div><h2>Como jogar</h2>
      <p>Cada jogador tem um peão de uma cor. O objetivo é sair do <b>Início</b> e chegar primeiro ao portão de <b>Jerusalém</b>.</p>
      <div class="tb-h3">Na sua vez</div>
      <div class="tb-lista">
        <div><span>🎲</span><span>Toque no dado para ele rodar e toque de novo para parar. Seu peão anda o número que saiu.</span></div>
        <div><span>❓</span><span>Parou numa casa roxa com <b>?</b> (de 2 em 2 casas)? Responda a pergunta da Bíblia.</span></div>
      </div>
      <div class="tb-h3">Acertou: carta de prêmio</div>
      <div class="tb-lista">
        <div><span>👣</span><span>Ande mais 1, 2 ou 3 casas.</span></div>
        <div><span>🎲</span><span>Jogue o dado de novo.</span></div>
      </div>
      <div class="tb-h3">Errou: carta de prenda</div>
      <div class="tb-lista">
        <div><span>↩️</span><span>Volte 2 ou 3 casas, ou volte para o início.</span></div>
        <div><span>🧱</span><span><b>Muralha de Jericó:</b> seu peão fica preso e só sai quando você tirar <b>6</b>. Tirou 6, sai e anda 6 casas.</span></div>
        <div><span>🏜️</span><span><b>Deserto:</b> fica 2 rodadas sem jogar e depois volta para a mesma casa.</span></div>
      </div>
      <div class="tb-h3">Chegada</div>
      <div class="tb-lista"><div><span>🏆</span><span>Quem chegar (ou passar) primeiro em Jerusalém vence!</span></div></div>`;
    const b = el("button", "tb-btn", "Entendi!");
    b.onclick = () => { som("clique"); fechar(); depois?.(); };
    c.append(b);
    abrir(c);
  }

  // ---------- dado ----------
  dado.onclick = () => {
    if (estado === "esperando") {
      estado = "rolando";
      som("dado");
      dado.classList.remove("chama");
      cubo.classList.add("rolando");
      atualizarPainel();
    } else if (estado === "rolando") {
      const n = 1 + Math.floor(Math.random() * 6);
      cubo.classList.remove("rolando");
      void cubo.offsetWidth;
      mostrarFace(n);
      som("parar");
      estado = "ocupado";
      atualizarPainel();
      void jogar(n);
    }
  };
  info.onclick = () => {
    if (estado === "config") { som("clique"); return telaRegras(() => telaConfig()); }
    // durante a partida, só abre as regras na hora de jogar o dado (não atrapalha pergunta ou carta)
    if (estado === "esperando" && !modal) { som("clique"); telaRegras(); }
  };

  async function andar(j: Jogador, passos: number) {
    const dir = passos >= 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(passos); i++) {
      if (!vivo) return;
      const prox = j.pos + dir;
      if (prox < 0 || j.pos >= FINAL) break;
      j.pos = prox;
      som("passo");
      desenharPeoes();
      await esperar(300);
    }
    await esperar(150);
  }

  async function jogar(n: number) {
    const j = jogadores[atual]!;
    await esperar(800);
    if (j.preso) {
      if (n !== 6) {
        await aviso("🧱", "Ainda na muralha", `${j.nome} tirou ${n}. Só sai da muralha de Jericó tirando 6.`);
        return proximo();
      }
      j.preso = false;
      som("premio");
      desenharPeoes();
      await aviso("🎉", "Saiu da muralha!", `${j.nome} tirou 6, saiu da muralha de Jericó e vai andar 6 casas.`);
    }
    await andar(j, n);
    await chegou(j, true);
  }

  // resolve a casa onde o peão parou; perguntas só valem depois do dado
  async function chegou(j: Jogador, peloDado: boolean, deNovo = false) {
    if (j.pos >= FINAL) return vitoria(j);
    if (peloDado && ehPergunta(j.pos)) return pergunta(j);
    if (deNovo) {
      estado = "esperando";
      atualizarPainel();
      return;
    }
    proximo();
  }

  function pergunta(j: Jogador) {
    if (!baralho.length) baralho = embaralhar(PERGUNTAS);
    const q = baralho.pop() as PerguntaTab;
    const certa = q.o[0];
    const opcoes = embaralhar([...q.o]);
    const c = el("div");
    c.innerHTML = `<div class="tb-kicker">Pergunta para ${esc(j.nome)}</div><p class="tb-pergunta">${esc(q.p)}</p>`;
    const lista = el("div", "tb-opcoes");
    let respondeu = false;
    opcoes.forEach((o) => {
      const b = el("button", "tb-opcao", esc(o));
      b.onclick = async () => {
        if (respondeu) return;
        respondeu = true;
        const acertou = o === certa;
        lista.querySelectorAll<HTMLButtonElement>("button").forEach((x) => {
          if (x.textContent === certa) x.classList.add("certa");
          else if (x === b) x.classList.add("errada");
        });
        som(acertou ? "certo" : "errado");
        const ref = el("p", "tb-ref", `${acertou ? "✅ Acertou!" : "❌ A resposta certa é: " + esc(certa)} · ${esc(q.ref)}`);
        c.append(ref);
        await esperar(1500);
        void carta(j, acertou ? PREMIOS[Math.floor(Math.random() * PREMIOS.length)]! : sortearPrenda());
      };
      lista.append(b);
    });
    c.append(lista);
    abrir(c);
  }

  async function carta(j: Jogador, k: Carta) {
    som(k.tipo === "premio" ? "premio" : "prenda");
    const c = el("div");
    c.innerHTML = `<div class="tb-kicker">${k.tipo === "premio" ? "Carta de prêmio" : "Carta de prenda"}</div>
      <div class="tb-carta ${k.tipo}"><div class="tb-emoji">${k.emoji}</div><h2>${esc(k.titulo)}</h2><p>${esc(k.texto)}</p></div>`;
    const b = el("button", "tb-btn", "OK");
    c.append(b);
    abrir(c);
    await new Promise<void>((ok) => { b.onclick = () => { som("clique"); fechar(); ok(); }; });
    const e = k.efeito;
    if (e.k === "andar") { await andar(j, e.n); return chegou(j, false); }
    if (e.k === "denovo") return chegou(j, false, true);
    if (e.k === "voltar") { await andar(j, -Math.min(e.n, j.pos)); return chegou(j, false); }
    if (e.k === "inicio") { j.pos = 0; desenharPeoes(); await esperar(400); return proximo(); }
    if (e.k === "preso") { j.preso = true; desenharPeoes(); await esperar(400); return proximo(); }
    j.deserto = 2; desenharPeoes(); await esperar(400); return proximo();
  }

  async function proximo() {
    if (!vivo || estado === "fim") return;
    // passa a vez; quem está no deserto perde a vez
    for (let tentativas = 0; tentativas < jogadores.length * 3; tentativas++) {
      atual = (atual + 1) % jogadores.length;
      const j = jogadores[atual]!;
      if (j.deserto > 0) {
        j.deserto -= 1;
        desenharPeoes();
        atualizarPainel();
        await aviso("🏜️", `${j.nome} está no deserto`, j.deserto > 0 ? "Perdeu esta vez. Falta mais 1 rodada no deserto." : "Perdeu esta vez. Na próxima rodada volta para a estrada.");
        if (j.deserto === 0) desenharPeoes();
        continue;
      }
      break;
    }
    estado = "esperando";
    desenharPeoes();
    atualizarPainel();
  }

  async function vitoria(j: Jogador) {
    estado = "fim";
    j.pos = FINAL;
    desenharPeoes();
    atualizarPainel();
    som("vitoria");
    const c = el("div");
    c.innerHTML = `<div class="tb-emoji">🏆</div><div class="tb-kicker">Fim de jogo</div><h2>${esc(j.nome)} chegou a Jerusalém!</h2>
      <p>"Alegrei-me quando me disseram: Vamos à casa do Senhor." <br><span class="tb-ref">SALMOS 122:1</span></p>`;
    const b = el("button", "tb-btn", "Jogar de novo");
    b.onclick = () => { som("clique"); telaConfig(); };
    c.append(b);
    abrir(c);
  }

  telaConfig();

  return () => {
    vivo = false;
    window.clearInterval(giro);
    timers.forEach((t) => window.clearTimeout(t));
    tb.remove();
  };
}
