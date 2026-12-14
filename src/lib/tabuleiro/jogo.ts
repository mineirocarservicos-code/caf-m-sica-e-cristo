// Tabuleiro de Jerusalém: jogo de percurso com dado, perguntas da Bíblia, prêmios e prendas.
// Feito em DOM + SVG puro (sem dependências) para rodar leve no celular.
import { PERGUNTAS as PERGUNTAS_BASE, type PerguntaTab } from "./perguntas";
import { PERGUNTAS_MAIS } from "./perguntasMais";
import { PERGUNTAS_MAIS2 } from "./perguntasMais2";

const PERGUNTAS: PerguntaTab[] = [...PERGUNTAS_BASE, ...PERGUNTAS_MAIS, ...PERGUNTAS_MAIS2];

// guarda no aparelho as perguntas que já saíram: só repetem depois que o banco inteiro for usado
const CHAVE_VISTAS = "cmc-tb-vistas";
function lerVistas(): Set<string> {
  try { return new Set<string>(JSON.parse(localStorage.getItem(CHAVE_VISTAS) ?? "[]")); } catch { return new Set(); }
}
function gravarVistas(v: Set<string>) {
  try { localStorage.setItem(CHAVE_VISTAS, JSON.stringify([...v])); } catch { /* sem armazenamento */ }
}
function novoBaralhoPerguntas(): PerguntaTab[] {
  let vistas = lerVistas();
  let livres = PERGUNTAS.filter((q) => !vistas.has(q.p));
  if (livres.length < 8) { vistas = new Set(); gravarVistas(vistas); livres = [...PERGUNTAS]; }
  return livres;
}
import { botaoOuvir, pararFala, textoDoCartao } from "../falar";

export type SomTab = "dado" | "parar" | "passo" | "certo" | "errado" | "premio" | "prenda" | "vitoria" | "clique";
export type OpcoesTab = { som?: (s: SomTab) => void };

const FINAL = 27; // casa do portão de Jerusalém (chegada)
const W = 360;
const H = 500;
const CORES = [
  { nome: "Azul", cor: "#2f7fe0", escura: "#1b4f94" },
  { nome: "Vermelho", cor: "#e04a3f", escura: "#922a23" },
  { nome: "Verde", cor: "#3aa356", escura: "#21683a" },
  { nome: "Amarelo", cor: "#f2b705", escura: "#9a7300" },
];

type Jogador = { nome: string; cor: string; escura: string; pos: number; preso: boolean; tentativas: number; deserto: number };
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
  { tipo: "prenda", emoji: "🧱", titulo: "Preso na muralha de Jericó", texto: "Você só sai de lá quando tirar 6 no dado. Tem 3 tentativas: se não tirar, volta para o início.", efeito: { k: "preso" } },
  { tipo: "prenda", emoji: "🏜️", titulo: "Fique no deserto", texto: "Você fica 2 rodadas sem jogar, no deserto.", efeito: { k: "deserto" } },
];
// "Volte para o início" sai menos vezes que as outras prendas
const PESO_PRENDAS = [3, 3, 1, 2, 2];

const ehPergunta = (c: number) => c > 0 && c < FINAL && c % 2 === 0;

// Casas do percurso: caminho contínuo de pedra em serpente, de baixo (saída) até o portão de Jerusalém.
// Fileiras retas de blocos quadrados ligadas por curvas em "U" feitas de casas em fatia (como num tabuleiro de verdade).
type Casa = { x: number; y: number; d: string };
const RI = 20; // raio de dentro da curva
const RO = 60; // raio de fora da curva (largura do caminho = 40)
const XL = 70;
const XR = 290;
const CW = 44; // largura dos blocos retos
function ptCurva(cx: number, cy: number, r: number, a: number) {
  const t = (a * Math.PI) / 180;
  return { x: +(cx + r * Math.cos(t)).toFixed(2), y: +(cy + r * Math.sin(t)).toFixed(2) };
}
function casas(): Casa[] {
  const pts: Casa[] = [];
  const reta = (y: number, dir: 1 | -1, n = 5) => {
    for (let k = 0; k < n; k++) {
      const x = dir > 0 ? XL + CW * (k + 0.5) : XR - CW * (k + 0.5);
      pts.push({ x, y, d: `M${x - CW / 2 + 1} ${y - 19}h${CW - 2}v38h${-(CW - 2)}Z` });
    }
  };
  const curva = (cx: number, cy: number, lado: 1 | -1) => {
    for (let m = 0; m < 3; m++) {
      const a0 = 90 - lado * 60 * m;
      const a1 = 90 - lado * 60 * (m + 1);
      const g0 = a0 - lado * 1.2;
      const g1 = a1 + lado * 1.2;
      const s = lado > 0 ? 0 : 1;
      const o0 = ptCurva(cx, cy, RO - 1, g0), o1 = ptCurva(cx, cy, RO - 1, g1);
      const i0 = ptCurva(cx, cy, RI + 1, g0), i1 = ptCurva(cx, cy, RI + 1, g1);
      const c = ptCurva(cx, cy, 40, (a0 + a1) / 2);
      pts.push({ x: c.x, y: c.y, d: `M${o0.x} ${o0.y}A${RO - 1} ${RO - 1} 0 0 ${s} ${o1.x} ${o1.y}L${i1.x} ${i1.y}A${RI + 1} ${RI + 1} 0 0 ${1 - s} ${i0.x} ${i0.y}Z` });
    }
  };
  reta(450, 1);
  curva(XR, 410, 1);
  reta(370, -1);
  curva(XL, 330, -1);
  reta(290, 1);
  curva(XR, 250, 1);
  reta(210, -1, 3);
  pts.push({ x: 180, y: 170, d: "M159 152h42v37h-42Z" }); // 27: portão de Jerusalém
  return pts;
}
const CASAS = casas();
// eixo do caminho (para desenhar a base de pedra escura por baixo das casas)
const EIXO = `M${XL} 450H${XR}A40 40 0 0 0 ${XR} 370H${XL}A40 40 0 0 1 ${XL} 290H${XR}A40 40 0 0 0 ${XR} 210H158`;
const PRISAO = { x: 78, y: 216 };
const DESERTO = { x: 314, y: 132 };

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
.tb-mesa{position:relative;width:100%;aspect-ratio:${W}/${H};border-radius:24px;overflow:hidden;box-shadow:0 20px 50px -18px rgba(0,0,0,.8);background:#cdb07f}
.tb-mesa svg{display:block;width:100%;height:100%}
.tb-mesa .tb-camada{position:absolute;inset:0}
.tb.tb-full{display:flex;flex-direction:column;justify-content:center}
.tb.tb-full .tb-mesa{width:min(100%,calc((100svh - 130px) * ${W} / ${H}));margin:0 auto;border-radius:16px;box-shadow:none}
.tb.tb-full .tb-painel{margin:8px 0 0;gap:8px}
.tb.tb-full .tb-vez{padding:6px 10px;gap:8px;border-radius:14px}
.tb.tb-full .tb-vez-cor{width:22px;height:22px;border-width:2px}
.tb.tb-full .tb-vez-nome{font-size:14px}
.tb.tb-full .tb-vez-dica{font-size:11px;margin-top:0}
@media (orientation:landscape){
.tb.tb-full{flex-direction:row;align-items:center;justify-content:center;gap:12px}
.tb.tb-full .tb-mesa{width:min(calc(100% - 210px),calc((100svh - 48px) * ${W} / ${H}));margin:0;flex:none}
.tb.tb-full .tb-painel{flex:1;min-width:170px;max-width:230px;flex-direction:column;align-items:stretch;margin:0}
.tb.tb-full .tb-vez{flex:none}
.tb.tb-full .tb-dado{align-self:flex-end}
}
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
.tb-fundo{position:fixed;inset:0;z-index:60;background:rgba(10,6,3,.82);display:flex;align-items:center;justify-content:center;padding:16px}
.tb-ouvir{position:sticky;top:0;float:right;margin:-6px -6px 0 6px;z-index:2;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.14);color:#fff;font:800 13px Inter,system-ui,sans-serif;cursor:pointer}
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

// ---------- desenho do tabuleiro (cenário de Israel antigo, estilo aventura) ----------
const COR_PEDRA = "#c9ae84"; // todas as casas comuns: a mesma pedra do deserto
const COR_PERGUNTA = "#9e4b2b"; // casas de pergunta: barro/terracota
// números "aleatórios" fixos, para o cenário sair sempre igual
function sorteador(semente: number) {
  let s = semente;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function oliveira(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="9" cy="2" rx="20" ry="5" fill="rgba(50,32,14,.28)"/>
    <path d="M-2 2 C-1 -6 -5 -10 -2 -16 M1 2 C2 -6 5 -9 3 -17" stroke="#4a3622" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <g filter="url(#tb-folhas)">
      <ellipse cx="-8" cy="-22" rx="11" ry="8" fill="#56603a"/>
      <ellipse cx="8" cy="-24" rx="12" ry="9" fill="#5f6a40"/>
      <ellipse cx="0" cy="-31" rx="12" ry="8" fill="#6c774a"/>
      <ellipse cx="-3" cy="-26" rx="7" ry="5" fill="#7f8a5a"/>
      <ellipse cx="10" cy="-30" rx="5" ry="4" fill="#8b9564"/>
    </g></g>`;
}
function cipreste(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="6" cy="1" rx="9" ry="3" fill="rgba(50,32,14,.28)"/>
    <path d="M0 0 C-7 -10 -6 -30 0 -44 C6 -30 7 -10 0 0Z" fill="url(#tb-cipreste)" filter="url(#tb-folhas)"/></g>`;
}
function pedra(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="3" cy="3" rx="10" ry="3" fill="rgba(50,32,14,.3)"/>
    <path d="M-9 3 L-7 -4 L-2 -8 L5 -7 L9 -2 L8 3Z" fill="url(#tb-rocha)"/>
    <path d="M-7 -4 L-2 -8 L5 -7 L1 -3Z" fill="rgba(255,240,215,.25)"/></g>`;
}
function placa(x: number, y: number, txt: string): string {
  const w = txt.length * 5.6 + 14;
  return `<g transform="translate(${x} ${y})">
    <rect x="${-w / 2}" y="-8" width="${w}" height="15" rx="2.5" fill="rgba(36,22,10,.82)" stroke="rgba(226,196,140,.6)" stroke-width=".8"/>
    <text y="2.6" font-family="Georgia,'Times New Roman',serif" font-size="7.6" font-weight="700" letter-spacing="1.1" fill="#efdcb5" text-anchor="middle">${txt}</text></g>`;
}
// fiadas de pedra de um muro
function fiadas(x: number, y: number, w: number, h: number, alt = 6, cor = "rgba(70,48,24,.32)"): string {
  let r = "";
  for (let yy = y + alt, i = 0; yy < y + h; yy += alt, i++) {
    r += `<path d="M${x} ${yy}h${w}" stroke="${cor}" stroke-width=".6"/>`;
    for (let xx = x + (i % 2 ? 5 : 10); xx < x + w; xx += 11) r += `<path d="M${xx} ${yy - alt}v${alt}" stroke="${cor}" stroke-width=".5"/>`;
  }
  return r;
}
function ameias(x: number, y: number, w: number, cor: string): string {
  let r = "";
  for (let xx = x + 1; xx + 5 <= x + w; xx += 9) r += `<rect x="${xx}" y="${y - 5}" width="5" height="5.5" fill="${cor}"/>`;
  return r;
}

function svgTabuleiro(): string {
  const rnd = sorteador(7);
  // pedrinhas e moitas espalhadas na areia
  let cascalho = "";
  for (let i = 0; i < 140; i++) {
    const x = rnd() * W, y = 70 + rnd() * (H - 70), r = 0.5 + rnd() * 1.3;
    cascalho += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(2)}" ry="${(r * 0.7).toFixed(2)}" fill="${rnd() > 0.5 ? "#9c8058" : "#ead6b0"}" opacity=".7"/>`;
  }
  let moitas = "";
  const lugaresMoita = [[18, 470], [342, 476], [180, 412], [120, 328], [238, 336], [200, 250], [26, 262], [340, 330], [336, 196], [212, 488], [96, 490]];
  for (const [x, y] of lugaresMoita) moitas += `<g filter="url(#tb-folhas)"><ellipse cx="${x! + 3}" cy="${y! + 2}" rx="7" ry="2.5" fill="rgba(50,32,14,.25)"/><ellipse cx="${x}" cy="${y! - 2}" rx="6" ry="4" fill="#6d6b3e"/><ellipse cx="${x! - 2}" cy="${y! - 4}" rx="3" ry="2.4" fill="#8a8653"/></g>`;

  // casas do caminho
  const casasSvg = CASAS.map((c, i) => {
    const q = ehPergunta(i);
    const fim = i === FINAL;
    const cor = fim ? "#e4d8bc" : q ? COR_PERGUNTA : COR_PEDRA;
    return `<path d="${c.d}" fill="${cor}"/>`;
  }).join("");
  const gravado = (x: number, y: number, txt: string, tam: number, claro: boolean) =>
    `<text x="${x}" y="${y + 0.8}" font-size="${tam}" fill="${claro ? "rgba(40,16,4,.55)" : "rgba(255,244,222,.55)"}" text-anchor="middle">${txt}</text>
     <text x="${x}" y="${y}" font-size="${tam}" fill="${claro ? "#f3dfb8" : "#5b4126"}" text-anchor="middle">${txt}</text>`;
  const textos = CASAS.map((c, i) => {
    if (i === 0) return gravado(c.x, c.y + 3, "INÍCIO", 8.4, false);
    if (i === FINAL) return gravado(c.x, c.y + 3, "CHEGADA", 7, false);
    if (ehPergunta(i)) return gravado(c.x, c.y + 3, "?", 17, true) + gravado(c.x, c.y + 15, String(i), 6.5, true);
    return gravado(c.x, c.y + 6, String(i), 16, false);
  }).join("");

  // muro e torres de Jerusalém
  const muro = `
    <rect x="96" y="104" width="168" height="47" fill="url(#tb-calcario)"/>
    ${fiadas(96, 104, 168, 47)}
    <rect x="96" y="104" width="168" height="3" fill="rgba(255,246,226,.35)"/>
    ${ameias(96, 104, 168, "#cdb68c")}
    <rect x="96" y="146" width="168" height="5" fill="rgba(60,40,20,.25)"/>`;
  const torre = (x: number) => `
    <rect x="${x}" y="86" width="22" height="65" fill="url(#tb-calcario)"/>
    <path d="M${x + 22} 86 l6 -4 v65 l-6 4Z" fill="#9c8259"/>
    ${fiadas(x, 86, 22, 65)}
    ${ameias(x, 86, 22, "#d6c096")}
    <rect x="${x + 8}" y="98" width="5" height="9" rx="2.5" fill="#2e2216"/>`;
  const casario = (() => {
    const r2 = sorteador(11);
    let s = "";
    const tons = ["#c8b089", "#bea57c", "#d4bf98", "#b39a71", "#cbb48d"];
    for (let i = 0; i < 16; i++) {
      const w = 10 + r2() * 12, h = 10 + r2() * 14, x = 100 + i * 10.2 + r2() * 4, y = 104 - h + 4;
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${tons[i % 5]}"/>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="1.6" fill="rgba(255,246,226,.45)"/>
        <rect x="${(x + w - 3).toFixed(1)}" y="${y.toFixed(1)}" width="3" height="${h.toFixed(1)}" fill="rgba(60,40,20,.2)"/>
        ${r2() > 0.4 ? `<rect x="${(x + 3).toFixed(1)}" y="${(y + 4).toFixed(1)}" width="2.2" height="3.2" fill="#3a2a1a"/>` : ""}`;
    }
    return s;
  })();
  // Templo, no alto do monte
  const templo = `
    <path d="M112 102 L118 80 L200 80 L206 102Z" fill="#b59b70"/>
    ${fiadas(115, 80, 88, 22, 5.5, "rgba(70,48,24,.25)")}
    <rect x="132" y="56" width="52" height="26" fill="url(#tb-templo)"/>
    <path d="M184 56 l6 -3 v26 l-6 3Z" fill="#b8a888"/>
    <rect x="146" y="38" width="26" height="20" fill="url(#tb-templo)"/>
    <path d="M172 38 l5 -3 v20 l-5 3Z" fill="#b8a888"/>
    <rect x="146" y="36" width="26" height="3" fill="#c9a24a"/>
    <rect x="132" y="54" width="52" height="3" fill="#c9a24a"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${135 + i * 7}" y="61" width="2.4" height="19" fill="rgba(120,100,70,.45)"/>`).join("")}
    <path d="M154 58 v-9 a5 5 0 0 1 10 0 v9Z" fill="#3b2a18"/>
    <path d="M155.5 58 v-8 a3.5 3.5 0 0 1 7 0 v8Z" fill="#c9a24a" opacity=".55"/>`;
  // portão (a chegada fica bem na frente dele)
  const portao = `
    <rect x="158" y="94" width="44" height="57" fill="url(#tb-calcario)"/>
    <path d="M202 94 l6 -4 v57 l-6 4Z" fill="#9c8259"/>
    ${fiadas(158, 94, 44, 57)}
    ${ameias(158, 94, 44, "#d6c096")}
    <path d="M167 151 V128 a13 13 0 0 1 26 0 V151Z" fill="#241911"/>
    <path d="M167 151 V128 a13 13 0 0 1 13 -13 V151Z" fill="#5d3e22"/>
    <path d="M193 151 V128 a13 13 0 0 0 -8 -12 L185 151Z" fill="#4c321b"/>
    ${[171, 175, 179].map((x) => `<path d="M${x} 151 V${x === 171 ? 128 : 121}" stroke="rgba(0,0,0,.35)" stroke-width=".7"/>`).join("")}
    <path d="M165 128 a15 15 0 0 1 30 0" fill="none" stroke="#e8d6ae" stroke-width="2"/>`;

  // muralha de Jericó em ruínas
  const jerico = (() => {
    const r3 = sorteador(5);
    let s = `<ellipse cx="80" cy="200" rx="70" ry="10" fill="rgba(60,40,20,.18)"/>`;
    const alturas = [26, 31, 18, 9, 22, 30, 14, 5, 20, 27];
    alturas.forEach((h, i) => {
      const x = 18 + i * 12.5;
      s += `<rect x="${x}" y="${196 - h}" width="13" height="${h}" fill="${i % 2 ? "#b1946a" : "#bb9f74"}"/>
        <rect x="${x}" y="${196 - h}" width="13" height="2" fill="rgba(255,240,215,.35)"/>
        ${fiadas(x, 196 - h, 13, h, 5.5, "rgba(60,40,20,.35)")}`;
    });
    for (let i = 0; i < 16; i++) {
      const x = 16 + r3() * 128, y = 198 + r3() * 32, w = 3 + r3() * 6;
      s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${w.toFixed(1)} -1 l1 ${(w * 0.6).toFixed(1)} l${(-w).toFixed(1)} 1Z" fill="${r3() > 0.5 ? "#a78a60" : "#8f7550"}"/>`;
    }
    return s;
  })();

  // deserto ao fundo, à direita
  const deserto = `
    <path d="M262 112 Q290 92 318 104 Q340 94 360 100 V156 H262Z" fill="url(#tb-duna)"/>
    <path d="M268 140 Q300 116 336 132 Q350 126 360 128 V160 H268Z" fill="#d9b67c"/>
    <path d="M300 104 Q318 112 318 104 Q330 114 360 112" fill="none" stroke="rgba(120,80,40,.25)" stroke-width="1"/>
    <path d="M326 124 q3 -6 6 -1 q3 -4 5 0 l2 4 h-14Z" fill="#5a4630" opacity=".55"/>`;

  return `
  <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Georgia,'Times New Roman',serif" font-weight="700">
    <defs>
      <linearGradient id="tb-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb0c2"/><stop offset=".6" stop-color="#d8cfb6"/><stop offset="1" stop-color="#e8d3a8"/></linearGradient>
      <linearGradient id="tb-chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9bf90"/><stop offset="1" stop-color="#c3a173"/></linearGradient>
      <linearGradient id="tb-calcario" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ddc8a0"/><stop offset="1" stop-color="#b4986c"/></linearGradient>
      <linearGradient id="tb-templo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3ecdc"/><stop offset="1" stop-color="#d3c6a6"/></linearGradient>
      <linearGradient id="tb-duna" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7c891"/><stop offset="1" stop-color="#b98f5a"/></linearGradient>
      <linearGradient id="tb-rocha" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a89070"/><stop offset="1" stop-color="#6a573f"/></linearGradient>
      <linearGradient id="tb-cipreste" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#55633a"/><stop offset="1" stop-color="#2f3b22"/></linearGradient>
      <radialGradient id="tb-vinheta" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1806" stop-opacity=".45"/></radialGradient>
      <filter id="tb-grao" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
        <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4" result="n"/>
        <feColorMatrix in="n" type="saturate" values="0" result="g"/>
        <feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".5" intercept=".66"/><feFuncG type="linear" slope=".5" intercept=".66"/><feFuncB type="linear" slope=".5" intercept=".66"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
        <feBlend in="SourceGraphic" in2="g2" mode="multiply" result="b"/>
        <feComposite in="b" in2="SourceGraphic" operator="in"/>
      </filter>
      <filter id="tb-manchas" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
        <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="3" seed="9"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .15  0 0 0 -2.2 1.25"/>
      </filter>
      <filter id="tb-folhas" x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="2" result="t"/>
        <feDisplacementMap in="SourceGraphic" in2="t" scale="5"/>
      </filter>
      <filter id="tb-laje" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
        <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="13" result="ruido"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="borda"/>
        <feComposite in="borda" in2="ruido" operator="arithmetic" k2="1" k3=".35" result="relevo"/>
        <feDiffuseLighting in="relevo" surfaceScale="3.2" diffuseConstant="1" lighting-color="#fff" result="luz"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="luz" operator="arithmetic" k1="1.28" result="pedra"/>
        <feComposite in="pedra" in2="SourceAlpha" operator="in"/>
      </filter>
      <filter id="tb-sombra" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.2" flood-color="#2a1806" flood-opacity=".45"/></filter>
    </defs>

    <!-- céu, montes e chão de areia -->
    <rect width="${W}" height="${H}" fill="url(#tb-chao)" filter="url(#tb-grao)"/>
    <rect width="${W}" height="${H}" filter="url(#tb-manchas)" opacity=".5"/>
    <rect width="${W}" height="96" fill="url(#tb-ceu)"/>
    <path d="M0 70 Q40 50 80 62 Q130 44 180 58 Q240 42 290 60 Q330 50 360 58 V100 H0Z" fill="#b5a281" opacity=".75"/>
    <path d="M0 84 Q50 68 100 80 Q160 70 210 82 Q270 66 320 80 Q340 76 360 78 V112 H0Z" fill="#c9b08a"/>
    <path d="M0 96 Q90 84 180 98 Q270 86 360 96 V130 H0Z" fill="url(#tb-chao)"/>
    <rect x="0" y="90" width="${W}" height="${H - 90}" fill="#cfb386" opacity=".35" filter="url(#tb-grao)"/>
    ${cascalho}

    ${deserto}
    ${oliveira(30, 106, 0.9)}${cipreste(66, 104, 0.8)}${oliveira(58, 132, 0.8)}${cipreste(82, 140, 0.6)}

    <!-- Jerusalém -->
    <g filter="url(#tb-grao)">
      ${templo}
      ${casario}
      ${muro}
      ${torre(90)}${torre(250)}
      ${portao}
    </g>
    ${cipreste(102, 156, 0.62)}${oliveira(240, 160, 0.7)}

    <!-- Muralha de Jericó -->
    <g filter="url(#tb-grao)">${jerico}</g>

    <!-- caminho de pedra -->
    <path d="${EIXO}" fill="none" stroke="rgba(42,24,8,.35)" stroke-width="48" transform="translate(1.5 3)" filter="url(#tb-sombra)"/>
    <path d="M180 232 V150" stroke="rgba(42,24,8,.3)" stroke-width="46" transform="translate(1.5 3)"/>
    <path d="${EIXO}" fill="none" stroke="#6e5638" stroke-width="44"/>
    <path d="M180 230 V151" stroke="#6e5638" stroke-width="44"/>
    <g filter="url(#tb-laje)">${casasSvg}</g>
    <g filter="url(#tb-grao)">${textos}</g>

    ${moitas}
    ${pedra(340, 494, 1.1)}${pedra(52, 400, 0.8)}${pedra(240, 494, 0.8)}${pedra(150, 252, 0.7)}${pedra(344, 290, 0.8)}${pedra(214, 180, 0.7)}
    ${oliveira(30, 470, 0.7)}${oliveira(330, 346, 0.7)}${oliveira(18, 498, 0.7)}${cipreste(22, 262, 0.55)}

    ${placa(180, 12, "JERUSALÉM")}
    ${placa(80, 158, "MURALHA DE JERICÓ")}
    ${placa(312, 92, "DESERTO")}
    <rect width="${W}" height="${H}" fill="url(#tb-vinheta)"/>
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
  // arte parada numa camada e peões em outra, por cima (o celular não redesenha o cenário a cada passo)
  const mesa = el("div", "tb-mesa", svgTabuleiro() + `<svg class="tb-camada" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><g id="tb-peoes"></g></svg>`);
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
  let baralho = embaralhar(novoBaralhoPerguntas());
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
      estado === "esperando" ? (j.preso ? `Preso: precisa tirar 6 (tentativa ${j.tentativas + 1} de 3)` : "Toque no dado para rolar") : "…";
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
    // botão para ouvir a mensagem em voz alta (menos na tela de escolher jogadores)
    if (!conteudo.querySelector(".tb-nomes")) {
      const ouvir = botaoOuvir(() => textoDoCartao(card, ".tb-btn,.tb-ouvir"), "tb-ouvir");
      if (ouvir) card.prepend(ouvir);
    }
    fundo.append(card);
    tb.append(fundo);
    modal = fundo;
    return card;
  }
  function fechar() { pararFala(); modal?.remove(); modal = null; }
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
      <p>Uma aventura pela estrada até Jerusalém. Responda as perguntas da Bíblia, ganhe prêmios e fuja das prendas!</p><p style="font-size:12px;opacity:.7">📚 ${PERGUNTAS.length} perguntas no baralho</p>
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
      jogadores = CORES.slice(0, qtd).map((k, i) => ({ nome: (nomes[i] ?? "").trim() || `Jogador ${i + 1}`, cor: k.cor, escura: k.escura, pos: 0, preso: false, tentativas: 0, deserto: 0 }));
      atual = 0;
      baralho = embaralhar(novoBaralhoPerguntas());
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
        <div><span>❓</span><span>Parou numa casa cor de barro com <b>?</b> (de 2 em 2 casas)? Responda a pergunta da Bíblia.</span></div>
      </div>
      <div class="tb-h3">Acertou: carta de prêmio</div>
      <div class="tb-lista">
        <div><span>👣</span><span>Ande mais 1, 2 ou 3 casas.</span></div>
        <div><span>🎲</span><span>Jogue o dado de novo.</span></div>
      </div>
      <div class="tb-h3">Errou: carta de prenda</div>
      <div class="tb-lista">
        <div><span>↩️</span><span>Volte 2 ou 3 casas, ou volte para o início.</span></div>
        <div><span>🧱</span><span><b>Muralha de Jericó:</b> seu peão fica preso e só sai quando você tirar <b>6</b>. Tirou 6, sai e anda 6 casas. São <b>3 tentativas</b>: se não tirar 6, volta para o início.</span></div>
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
  // o dado para sozinho depois de alguns segundos (e nunca repete o número anterior)
  let timerDado: ReturnType<typeof setTimeout> | null = null;
  let ultimoDado = 0;
  function pararDado() {
    if (timerDado) { clearTimeout(timerDado); timerDado = null; }
    if (estado !== "rolando" || !vivo) return;
    let n = 1 + Math.floor(Math.random() * 6);
    while (n === ultimoDado) n = 1 + Math.floor(Math.random() * 6);
    ultimoDado = n;
    cubo.classList.remove("rolando");
    void cubo.offsetWidth;
    mostrarFace(n);
    som("parar");
    estado = "ocupado";
    atualizarPainel();
    void jogar(n);
  }
  dado.onclick = () => {
    if (estado === "esperando") {
      estado = "rolando";
      som("dado");
      dado.classList.remove("chama");
      cubo.classList.add("rolando");
      atualizarPainel();
      timerDado = setTimeout(pararDado, 1500 + Math.random() * 1500);
    } else if (estado === "rolando") {
      pararDado();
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
        j.tentativas += 1;
        if (j.tentativas >= 3) {
          // 3 tentativas sem tirar 6: volta para o início do jogo
          j.preso = false;
          j.tentativas = 0;
          j.pos = 0;
          desenharPeoes();
          await aviso("↩️", "Voltou para o início", `${j.nome} tirou ${n} e não conseguiu o 6 em 3 tentativas. Volta para o começo da estrada.`);
          return proximo();
        }
        await aviso("🧱", "Ainda na muralha", `${j.nome} tirou ${n}. Só sai da muralha de Jericó tirando 6. Tentativa ${j.tentativas} de 3.`);
        return proximo();
      }
      j.preso = false;
      j.tentativas = 0;
      som("premio");
      desenharPeoes();
      await aviso("🎉", "Saiu da muralha!", `${j.nome} tirou 6, saiu da muralha de Jericó e vai andar 6 casas.`);
    }
    await andar(j, n);
    await chegou(j, true);
  }

  // resolve a casa onde o peão parou; caiu numa casa "?" (pelo dado ou por uma carta que mexeu no peão): tem pergunta
  async function chegou(j: Jogador, _peloDado: boolean, deNovo = false) {
    if (j.pos >= FINAL) return vitoria(j);
    if (!deNovo && ehPergunta(j.pos)) return pergunta(j);
    if (deNovo) {
      estado = "esperando";
      atualizarPainel();
      return;
    }
    proximo();
  }

  function pergunta(j: Jogador) {
    if (!baralho.length) baralho = embaralhar(novoBaralhoPerguntas());
    const q = baralho.pop() as PerguntaTab;
    const vistas = lerVistas();
    vistas.add(q.p);
    gravarVistas(vistas);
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
    if (e.k === "preso") { j.preso = true; j.tentativas = 0; desenharPeoes(); await esperar(400); return proximo(); }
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
    if (timerDado) clearTimeout(timerDado);
    window.clearInterval(giro);
    timers.forEach((t) => window.clearTimeout(t));
    tb.remove();
  };
}
