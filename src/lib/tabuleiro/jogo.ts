// Tabuleiro de Jerusalém: jogo de percurso com dado, perguntas da Bíblia, prêmios e prendas.
// Feito em DOM + SVG puro (sem dependências) para rodar leve no celular.
import { PERGUNTAS, type PerguntaTab } from "./perguntas";

export type SomTab = "dado" | "parar" | "passo" | "certo" | "errado" | "premio" | "prenda" | "vitoria" | "clique";
export type OpcoesTab = { som?: (s: SomTab) => void };

const FINAL = 34; // casa de Jerusalém (chegada)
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

// Casas do percurso: serpente de 6 fileiras, de baixo (saída) para cima (Jerusalém)
// (as 5 primeiras fileiras têm 6 casas; a última tem 4 e termina no meio, embaixo do portão)
function casas(): { x: number; y: number }[] {
  const ys = [446, 384, 322, 260, 198];
  const xs = [40, 96, 152, 208, 264, 320];
  const pts: { x: number; y: number }[] = [];
  ys.forEach((y, r) => {
    const fila = r % 2 === 0 ? xs : [...xs].reverse();
    fila.forEach((x) => pts.push({ x, y }));
  });
  [320, 273, 227, 180].forEach((x) => pts.push({ x, y: 136 }));
  pts.push({ x: 180, y: 96 }); // 34: portão de Jerusalém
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
.tb-mesa{position:relative;width:100%;aspect-ratio:${W}/${H};border-radius:24px;overflow:hidden;box-shadow:0 20px 50px -18px rgba(0,0,0,.8);background:#e9cf96}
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
.tb-dado{width:72px;height:72px;flex:none;border-radius:18px;border:0;padding:9px;background:linear-gradient(145deg,#fffdf6,#efe2c4);box-shadow:0 6px 0 #b89a62,0 10px 18px rgba(0,0,0,.45);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);cursor:pointer;transition:transform .08s}
.tb-dado:active{transform:translateY(3px);box-shadow:0 3px 0 #b89a62,0 6px 12px rgba(0,0,0,.4)}
.tb-dado.rolando{animation:tb-gira .35s linear infinite}
.tb-dado.parado{animation:tb-pula .45s ease-out}
.tb-dado.bloq{opacity:.45;pointer-events:none}
.tb-dado.chama{box-shadow:0 6px 0 #b89a62,0 0 0 4px var(--tb-vez,#e0a94a),0 10px 24px rgba(0,0,0,.45)}
.tb-pip{width:12px;height:12px;border-radius:50%;background:#2a1c10;align-self:center;justify-self:center;visibility:hidden}
.tb-pip.on{visibility:visible}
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
function svgTabuleiro(): string {
  const caminho = CASAS.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
  const palmeira = (x: number, y: number, s = 1) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 C2 -14 -2 -26 2 -40" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g fill="#3f8f3a"><path d="M2 -40 C-14 -46 -24 -38 -28 -30 C-16 -38 -6 -38 2 -40Z"/><path d="M2 -40 C18 -48 28 -40 32 -32 C20 -40 10 -40 2 -40Z"/>
      <path d="M2 -40 C-8 -56 -2 -62 6 -64 C0 -56 0 -48 2 -40Z"/><path d="M2 -40 C14 -54 24 -54 28 -50 C18 -50 8 -46 2 -40Z"/><path d="M2 -40 C-10 -52 -20 -52 -24 -48 C-14 -48 -6 -46 2 -40Z"/></g>
    </g>`;
  const banca = (x: number, y: number, c1: string, c2: string, carga: string) => `
    <g transform="translate(${x} ${y})">
      <rect x="-15" y="-6" width="30" height="16" rx="2" fill="#9a6b3e"/>
      <rect x="-13" y="-4" width="2.5" height="14" fill="#6e4a2a"/><rect x="10.5" y="-4" width="2.5" height="14" fill="#6e4a2a"/>
      <path d="M-18 -6 L18 -6 L14 -18 L-14 -18 Z" fill="${c1}"/>
      <path d="M-11 -6 L-6 -6 L-4 -18 L-8 -18 Z M1 -6 L6 -6 L5 -18 L1 -18 Z M12 -6 L17 -6 L13 -18 L10 -18 Z" fill="${c2}"/>
      <text x="0" y="6" font-size="11" text-anchor="middle">${carga}</text>
    </g>`;
  const casasSvg = CASAS.map((p, i) => {
    if (i === FINAL)
      return `<g transform="translate(${p.x} ${p.y})"><circle r="19" fill="url(#tb-ouro)" stroke="#fff" stroke-width="3"/><text y="7" font-size="20" text-anchor="middle">⭐</text></g>`;
    if (i === 0)
      return `<g transform="translate(${p.x} ${p.y})"><circle r="20" fill="#3aa356" stroke="#fff" stroke-width="3"/><text y="4" font-size="9" font-weight="900" fill="#fff" text-anchor="middle">INÍCIO</text></g>`;
    const q = ehPergunta(i);
    return `<g transform="translate(${p.x} ${p.y})">
      <circle r="18" fill="${q ? "url(#tb-ouro)" : "#fff6e3"}" stroke="${q ? "#8a5a10" : "#8a6a40"}" stroke-width="2.5"/>
      ${q ? `<text y="6" font-size="20" font-weight="900" fill="#5a3606" text-anchor="middle">?</text><text y="-9" font-size="7" font-weight="800" fill="#5a3606" text-anchor="middle">${i}</text>` : `<text y="5" font-size="13" font-weight="900" fill="#5a3a1a" text-anchor="middle">${i}</text>`}
    </g>`;
  }).join("");
  return `
  <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
    <defs>
      <linearGradient id="tb-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ee"/><stop offset="1" stop-color="#f7dfa6"/></linearGradient>
      <linearGradient id="tb-areia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d79f"/><stop offset="1" stop-color="#d9b06b"/></linearGradient>
      <radialGradient id="tb-ouro" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".6" stop-color="#f2c14e"/><stop offset="1" stop-color="#d1931c"/></radialGradient>
      <linearGradient id="tb-muro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8cf98"/><stop offset="1" stop-color="#c9a466"/></linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#tb-areia)"/>
    <rect width="${W}" height="118" fill="url(#tb-ceu)"/>
    <circle cx="300" cy="22" r="12" fill="#fff4c2" opacity=".9"/>
    <!-- montes ao fundo -->
    <path d="M0 104 Q40 78 80 98 Q120 74 170 96 Q220 72 260 94 Q310 70 360 92 L360 118 L0 118Z" fill="#c9a77a"/>
    <!-- Jerusalém: muralha, torres e o templo -->
    <g>
      <rect x="112" y="64" width="136" height="44" fill="url(#tb-muro)" stroke="#a5834c" stroke-width="1.5"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${113 + i * 11.3}" y="58" width="6" height="7" fill="#d8bb80"/>`).join("")}
      <rect x="102" y="50" width="20" height="58" fill="#dcc08a" stroke="#a5834c"/><rect x="238" y="50" width="20" height="58" fill="#dcc08a" stroke="#a5834c"/>
      <rect x="146" y="20" width="68" height="40" fill="#f3e6c6" stroke="#b08d55" stroke-width="1.5"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${151 + i * 11}" y="28" width="4" height="30" fill="#d7c294"/>`).join("")}
      <path d="M140 22 L180 6 L220 22Z" fill="#e7c37a" stroke="#b08d55"/>
      <rect x="166" y="78" width="28" height="30" rx="14" fill="#5b3b1d"/>
      <rect x="140" y="64" width="80" height="13" rx="3" fill="#7d5a2c"/>
      <text x="180" y="74" font-size="9" font-weight="900" fill="#fff3d6" text-anchor="middle">JERUSALÉM</text>
    </g>
    <!-- Muralha de Jericó (prisão) -->
    <g>
      <rect x="10" y="34" width="96" height="66" rx="10" fill="#b4874d" stroke="#7d5a2c" stroke-width="2"/>
      ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${14 + c * 15 + (r % 2) * 7}" y="${40 + r * 14}" width="13" height="11" rx="2" fill="#c99a5c"/>`).join("")).join("")}
      <rect x="10" y="22" width="96" height="16" rx="8" fill="#7d5a2c"/>
      <text x="58" y="33" font-size="8.5" font-weight="900" fill="#fff3d6" text-anchor="middle">MURALHA DE JERICÓ</text>
    </g>
    <!-- Deserto -->
    <g>
      <rect x="254" y="34" width="96" height="66" rx="10" fill="#f0c879" stroke="#b88a3a" stroke-width="2"/>
      <path d="M254 82 Q280 66 306 80 Q330 66 350 76 L350 100 L254 100Z" fill="#e2ac55"/>
      <text x="270" y="70" font-size="16">🌵</text><text x="326" y="66" font-size="14">☀️</text>
      <rect x="254" y="22" width="96" height="16" rx="8" fill="#b88a3a"/>
      <text x="302" y="33" font-size="9" font-weight="900" fill="#fff3d6" text-anchor="middle">DESERTO</text>
    </g>
    <!-- estrada de pedra -->
    <path d="${caminho}" fill="none" stroke="#9c7a4c" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${caminho}" fill="none" stroke="#d6bd8c" stroke-width="28" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${caminho}" fill="none" stroke="#c4a771" stroke-width="2" stroke-dasharray="3 7" stroke-linejoin="round"/>
    <!-- bancas do mercado e palmeiras -->
    ${banca(14, 416, "#d9442f", "#f6e7c8", "🍇")}${banca(346, 354, "#2f7fe0", "#f6e7c8", "🏺")}
    ${banca(14, 292, "#3aa356", "#f6e7c8", "🫒")}${banca(346, 230, "#e09a1f", "#f6e7c8", "🍞")}
    ${banca(14, 168, "#8a3fbf", "#f6e7c8", "🧵")}${banca(70, 146, "#d9442f", "#f6e7c8", "🐟")}${banca(122, 146, "#3aa356", "#f6e7c8", "🍯")}
    ${palmeira(18, 480, 0.7)}${palmeira(344, 486, 0.75)}${palmeira(346, 300, 0.6)}${palmeira(16, 234, 0.6)}${palmeira(346, 172, 0.55)}
    <text x="12" y="368" font-size="15">🐑</text><text x="334" y="420" font-size="16">🐪</text>
    ${casasSvg}
    <g id="tb-peoes"></g>
  </svg>`;
}

function svgPeao(cor: string, escura: string): string {
  return `<g><ellipse cx="0" cy="13" rx="10" ry="3.5" fill="rgba(0,0,0,.3)"/>
    <path d="M-9 12 Q-9 2 -4 -1 Q-7 -4 -7 -8 A7 7 0 1 1 7 -8 Q7 -4 4 -1 Q9 2 9 12 Z" fill="${cor}" stroke="${escura}" stroke-width="2"/>
    <circle cx="-2.5" cy="-10" r="2.4" fill="rgba(255,255,255,.7)"/></g>`;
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
  const pips: HTMLElement[] = [];
  for (let i = 0; i < 9; i++) { const p = el("div", "tb-pip"); pips.push(p); dado.append(p); }
  painel.append(vez, info, dado);
  tb.append(estilo, mesa, painel);
  raiz.append(tb);
  const camada = mesa.querySelector("#tb-peoes") as SVGGElement;

  let jogadores: Jogador[] = [];
  let atual = 0;
  let estado: "config" | "esperando" | "rolando" | "ocupado" | "fim" = "config";
  let face = 1;
  let giro = 0;
  let baralho = embaralhar(PERGUNTAS);
  let modal: HTMLElement | null = null;
  let vivo = true;

  const mostrarFace = (n: number) => { face = n; pips.forEach((p, i) => p.classList.toggle("on", PIPS[n]!.includes(i))); };
  mostrarFace(1);

  // posição de desenho de cada peão (casa, prisão ou deserto), com deslocamento quando dividem o lugar
  function pontoDo(j: Jogador, idx: number) {
    const juntos = jogadores.filter((o) => lugar(o) === lugar(j));
    const k = juntos.indexOf(j);
    const n = juntos.length;
    const base = j.preso ? PRISAO : j.deserto > 0 ? DESERTO : CASAS[Math.min(j.pos, FINAL)]!;
    const off = n <= 1 ? { x: 0, y: 0 } : { x: (k - (n - 1) / 2) * 13, y: (k % 2) * -6 };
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
    dado.classList.toggle("bloq", !(estado === "esperando" || estado === "rolando"));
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
    const cores = el("div", "tb-cores");
    const pintarCores = () => {
      cores.innerHTML = CORES.slice(0, qtd).map((k, i) => `<span><i style="background:${k.cor}"></i>Jogador ${i + 1}</span>`).join("");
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
      jogadores = CORES.slice(0, qtd).map((k, i) => ({ nome: `Jogador ${i + 1}`, cor: k.cor, escura: k.escura, pos: 0, preso: false, deserto: 0 }));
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
        <div><span>❓</span><span>Parou numa casa dourada com <b>?</b> (de 2 em 2 casas)? Responda a pergunta da Bíblia.</span></div>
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
      dado.classList.remove("parado", "chama");
      dado.classList.add("rolando");
      const passo = () => {
        let n = 1 + Math.floor(Math.random() * 6);
        if (n === face) n = (n % 6) + 1;
        mostrarFace(n);
      };
      passo();
      giro = window.setInterval(passo, 80);
      atualizarPainel();
    } else if (estado === "rolando") {
      window.clearInterval(giro);
      const n = 1 + Math.floor(Math.random() * 6);
      mostrarFace(n);
      dado.classList.remove("rolando");
      void dado.offsetWidth;
      dado.classList.add("parado");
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
    await esperar(450);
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
