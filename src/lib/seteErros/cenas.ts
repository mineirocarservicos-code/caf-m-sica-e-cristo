// Cenas do jogo dos 7 erros, desenhadas em SVG (luz, sombra e textura, estilo ilustração de aventura).
// Cada cena desenha a imagem original; os ids em `muda` trocam um detalhe (é a imagem com os erros).
// Cada diferença tem um lugar (x, y, r) no desenho de 400 x 280 e um tamanho: g (fácil de ver) ou p (pequena).

export const VW = 400;
export const VH = 280;
export type Diferenca = { id: string; x: number; y: number; r: number; tam: "g" | "p"; nome: string };
export type Cena = { id: string; titulo: string; emoji: string; difs: Diferenca[]; svg: (muda: Set<string>, p: string) => string };

// ---------- peças comuns ----------
function defsBase(p: string, extra = ""): string {
  return `<defs>
    <filter id="${p}grao" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="5" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0" result="g"/>
      <feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".42" intercept=".7"/><feFuncG type="linear" slope=".42" intercept=".7"/><feFuncB type="linear" slope=".42" intercept=".7"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
      <feBlend in="SourceGraphic" in2="g2" mode="multiply" result="b"/>
      <feComposite in="b" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="${p}sombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-color="#1c1006" flood-opacity=".45"/></filter>
    <filter id="${p}suave"><feGaussianBlur stdDeviation="2.5"/></filter>
    <radialGradient id="${p}pele" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#d9a57c"/><stop offset="1" stop-color="#8f5d3b"/></radialGradient>
    <linearGradient id="${p}volume" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
    <radialGradient id="${p}vinheta" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0d03" stop-opacity=".42"/></radialGradient>
    ${extra}
  </defs>`;
}
const u = (p: string, id: string) => `url(#${p}${id})`;

type Pessoa = { x: number; y: number; s: number; tunica: string; manto: string; veu?: string; cabelo?: string; barba?: boolean; bracos?: "abertos" | "baixo" | "cima" | "frente"; segura?: string };
// Pessoa de roupa da época (túnica, manto e véu/cabelo), com volume e sombra
function pessoa(p: string, o: Pessoa): string {
  const br = o.bracos ?? "baixo";
  const braco = (lado: number) => {
    const fim = br === "abertos" ? [lado * 21, -41] : br === "cima" ? [lado * 13, -54] : br === "frente" ? [lado * 6, -24] : [lado * 11, -17];
    return `<path d="M${lado * 7.5} -33 L${fim[0]} ${fim[1]}" stroke="${o.tunica}" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="${fim[0]}" cy="${fim[1]}" r="2.6" fill="${u(p, "pele")}"/>`;
  };
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.s})">
    <ellipse cx="3" cy="1" rx="13" ry="3" fill="rgba(20,10,4,.35)"/>
    ${braco(-1)}${braco(1)}
    <path d="M-8 -36 Q-11 -18 -12.5 0 L12.5 0 Q11 -18 8 -36 Q0 -39 -8 -36Z" fill="${o.tunica}"/>
    <path d="M-8 -36 L1 -37 L12 -7 L8.5 0 L-3 -19Z" fill="${o.manto}"/>
    <path d="M-8 -36 Q-11 -18 -12.5 0 L12.5 0 Q11 -18 8 -36 Q0 -39 -8 -36Z" fill="${u(p, "volume")}"/>
    <path d="M-12.5 0 L12.5 0" stroke="rgba(0,0,0,.25)" stroke-width="1"/>
    <circle cx="0" cy="-43" r="6.6" fill="${u(p, "pele")}"/>
    ${o.barba ? `<path d="M-5 -42 Q-5 -34 0 -33 Q5 -34 5 -42 Q0 -39 -5 -42Z" fill="${o.cabelo ?? "#3a2416"}"/>` : ""}
    ${o.veu ? `<path d="M-7.6 -42 Q-8 -52 0 -52.5 Q8 -52 7.6 -42 L9.5 -33 L5.5 -35 L5.5 -44 Q0 -48 -5.5 -44 L-5.5 -35 L-9.5 -33Z" fill="${o.veu}"/><path d="M-7.6 -42 Q-8 -52 0 -52.5 Q8 -52 7.6 -42 L9.5 -33 L5.5 -35 L5.5 -44 Q0 -48 -5.5 -44 L-5.5 -35 L-9.5 -33Z" fill="${u(p, "volume")}"/>`
      : `<path d="M-6.8 -42 Q-7.5 -51 0 -51 Q7.5 -51 6.8 -42 L7.5 -36 L5 -38 L5.4 -45 Q0 -47 -5.4 -45 L-5 -38 L-7.5 -36Z" fill="${o.cabelo ?? "#3a2416"}"/>`}
    ${o.segura ?? ""}
  </g>`;
}
function nuvem(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".95">
    <ellipse cx="0" cy="4" rx="34" ry="9" fill="rgba(120,130,150,.25)"/>
    <ellipse cx="-14" cy="0" rx="16" ry="10" fill="#fbfbfd"/><ellipse cx="6" cy="-6" rx="18" ry="13" fill="#ffffff"/>
    <ellipse cx="22" cy="1" rx="14" ry="9" fill="#f1f3f8"/><ellipse cx="0" cy="4" rx="30" ry="7" fill="#e9ecf3"/></g>`;
}
function passaro(x: number, y: number, s = 1): string {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M-8 0 Q-4 -5 0 0 Q4 -5 8 0" fill="none" stroke="#2b2620" stroke-width="1.6" stroke-linecap="round"/>`;
}
function palmeira(x: number, y: number, s = 1): string {
  const folha = (a: number, c: string) => `<path transform="rotate(${a})" d="M0 0 Q14 -6 30 2 Q16 -1 0 3Z" fill="${c}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="6" cy="1" rx="14" ry="3" fill="rgba(20,10,4,.3)"/>
    <path d="M-2 0 Q2 -30 0 -62 L4 -62 Q6 -30 3 0Z" fill="#7b5634"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M-2.5 ${-8 - i * 8} L4 ${-10 - i * 8}" stroke="#5a3d22" stroke-width="1"/>`).join("")}
    <g transform="translate(2 -62)">${folha(-160, "#3f6b2e")}${folha(-200, "#4d7d36")}${folha(-20, "#4d7d36")}${folha(20, "#3f6b2e")}${folha(-110, "#5a8c3e")}${folha(-70, "#5a8c3e")}${folha(170, "#3f6b2e")}</g></g>`;
}

// ---------- 1. Arca de Noé ----------
const ARCA: Cena = {
  id: "arca",
  titulo: "Arca de Noé",
  emoji: "🌈",
  difs: [
    { id: "sol", x: 52, y: 52, r: 26, tam: "g", nome: "o sol" },
    { id: "nuvem", x: 230, y: 40, r: 30, tam: "g", nome: "a nuvem" },
    { id: "arco", x: 320, y: 100, r: 22, tam: "p", nome: "a cor do arco-íris" },
    { id: "neve", x: 372, y: 126, r: 20, tam: "p", nome: "a neve do monte" },
    { id: "ramo", x: 168, y: 73, r: 14, tam: "p", nome: "o raminho da pomba" },
    { id: "passaro", x: 104, y: 40, r: 14, tam: "p", nome: "um passarinho" },
    { id: "janela", x: 266, y: 126, r: 14, tam: "g", nome: "uma janela da arca" },
    { id: "porta", x: 214, y: 145, r: 15, tam: "g", nome: "a porta" },
    { id: "girafa", x: 166, y: 56, r: 13, tam: "p", nome: "os chifrinhos da girafa" },
    { id: "tromba", x: 318, y: 160, r: 17, tam: "g", nome: "a tromba do elefante" },
    { id: "noe", x: 114, y: 145, r: 18, tam: "g", nome: "a roupa de Noé" },
    { id: "peixe", x: 340, y: 236, r: 18, tam: "p", nome: "o peixinho pulando" },
  ],
  svg: (m, p) => {
    const cores = ["#e2463d", "#f08b2d", "#f2cf3a", "#4fb062", "#3b8fd3", "#4b5bc4", "#8b56c2"];
    const arco = cores.map((c, i) => (m.has("arco") && i === 3 ? "" : `<path d="M${170 + i * 6} 230 A${150 - i * 6} ${150 - i * 6} 0 0 1 ${470 - i * 6} 230" fill="none" stroke="${c}" stroke-width="6" opacity=".5"/>`)).join("");
    const tabuas = [168, 178, 188, 198, 207].map((y) => `<path d="M${92 + (y - 160) * 0.3} ${y} L${328 - (y - 160) * 0.55} ${y}" stroke="rgba(30,15,5,.35)" stroke-width="1"/>`).join("");
    const janelas = [155, 185, 235, 265].filter((x) => !(m.has("janela") && x === 265)).map((x) => `<rect x="${x - 7}" y="120" width="14" height="12" rx="2" fill="#2a170a"/><rect x="${x - 7}" y="120" width="14" height="3" fill="rgba(255,255,255,.12)"/>`).join("");
    const manchas = [[160, 96], [164, 84], [158, 106], [165, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#9a5b1f"/>`).join("");
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa7d6"/><stop offset=".65" stop-color="#cfe0e8"/><stop offset="1" stop-color="#f6e3bd"/></linearGradient>
        <linearGradient id="${p}mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b8fb8"/><stop offset="1" stop-color="#173e5c"/></linearGradient>
        <linearGradient id="${p}casco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6438"/><stop offset="1" stop-color="#4a2a12"/></linearGradient>
        <linearGradient id="${p}casa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c08a52"/><stop offset="1" stop-color="#8d5d30"/></linearGradient>
        <linearGradient id="${p}monte" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a39484"/><stop offset="1" stop-color="#6c5d4f"/></linearGradient>
        <radialGradient id="${p}sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffd06a" stop-opacity="0"/></radialGradient>
        <linearGradient id="${p}elef" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a7a9b0"/><stop offset="1" stop-color="#62656e"/></linearGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${m.has("sol") ? "" : `<circle cx="52" cy="52" r="34" fill="${u(p, "sol")}"/><circle cx="52" cy="52" r="14" fill="#fff6d0"/>`}
      ${arco}
      ${nuvem(80, 92, 0.8)}${m.has("nuvem") ? "" : nuvem(232, 40, 1)}
      ${passaro(124, 30)}${m.has("passaro") ? "" : passaro(104, 40, 0.8)}
      <path d="M300 210 L355 120 L372 134 L400 104 L400 210Z" fill="${u(p, "monte")}" filter="${u(p, "grao")}"/>
      ${m.has("neve") ? "" : `<path d="M343 140 L355 120 L366 129 L360 136 L352 131Z M366 129 L372 134 L389 115 L400 104 L400 118 L388 124 L378 136Z" fill="#f4f6f8"/>`}
      <rect y="196" width="${VW}" height="84" fill="${u(p, "mar")}"/>
      ${[205, 220, 240, 262].map((y, i) => `<path d="M${-10 + i * 17} ${y} q12 -5 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.4"/>`).join("")}
      ${m.has("peixe") ? `<g transform="translate(340 232) rotate(-30)"><ellipse rx="10" ry="5" fill="#f28c38"/><path d="M8 0 L16 -6 L16 6Z" fill="#f28c38"/><circle cx="-5" cy="-1" r="1.2" fill="#1a0d03"/></g><path d="M326 244 q6 -8 14 0" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/>` : ""}
      <ellipse cx="210" cy="216" rx="130" ry="8" fill="rgba(10,25,40,.45)"/>
      <g filter="${u(p, "sombra")}">
        <path d="M90 160 L330 160 Q322 204 292 215 L128 215 Q98 204 90 160Z" fill="${u(p, "casco")}"/>
        ${tabuas}
        <path d="M86 156 L334 156 L330 163 L90 163Z" fill="#6a3f1c"/>
        <rect x="140" y="112" width="140" height="46" fill="${u(p, "casa")}"/>
        ${[120, 130, 140, 150].map((y) => `<path d="M140 ${y} H280" stroke="rgba(40,20,5,.25)" stroke-width=".8"/>`).join("")}
        <path d="M128 116 L210 86 L292 116 L282 118 L210 93 L138 118Z" fill="#5b3216"/>
        <path d="M138 118 L210 93 L282 118Z" fill="#7a4520"/>
        ${janelas}
        <rect x="203" y="130" width="22" height="28" rx="2" fill="${m.has("porta") ? "#2f6b4a" : "#4a2a12"}"/>
        <rect x="203" y="130" width="22" height="28" rx="2" fill="${u(p, "volume")}"/>
      </g>
      <g>
        <path d="M156 116 L158 70 L166 70 L164 116Z" fill="#e8b552"/>
        ${manchas}
        <ellipse cx="170" cy="66" rx="10" ry="5.5" fill="#e8b552"/>
        <circle cx="175" cy="64" r="1.2" fill="#1a0d03"/>
        ${m.has("girafa") ? "" : `<path d="M164 61 L163 55 M168 61 L168 55" stroke="#7a4a1a" stroke-width="1.8" stroke-linecap="round"/><circle cx="163" cy="54.5" r="1.5" fill="#7a4a1a"/><circle cx="168" cy="54.5" r="1.5" fill="#7a4a1a"/>`}
      </g>
      <g>
        <ellipse cx="300" cy="146" rx="20" ry="14" fill="${u(p, "elef")}"/>
        <ellipse cx="288" cy="144" rx="9" ry="11" fill="#8f9299"/>
        <circle cx="305" cy="141" r="1.4" fill="#1a0d03"/>
        ${m.has("tromba") ? `<path d="M314 146 Q318 150 316 153" stroke="#7d8088" stroke-width="5" fill="none" stroke-linecap="round"/>` : `<path d="M314 146 Q324 158 318 170 Q316 174 320 176" stroke="#7d8088" stroke-width="5" fill="none" stroke-linecap="round"/>`}
        <path d="M309 152 L314 156" stroke="#f4efe6" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      ${pessoa(p, { x: 114, y: 160, s: 0.62, tunica: m.has("noe") ? "#6f4a8c" : "#8a6a3a", manto: "#5a3a22", cabelo: "#d9d6cf", barba: true, bracos: "cima" })}
      <g transform="translate(150 70)">
        <path d="M0 0 Q-10 -10 -18 -4 Q-10 -2 -6 4Z" fill="#ffffff"/><path d="M0 0 Q-4 -14 -14 -16 Q-8 -6 -6 4Z" fill="#eef1f5"/>
        <ellipse cx="2" cy="2" rx="9" ry="5" fill="#ffffff"/><circle cx="9" cy="0" r="3.6" fill="#ffffff"/><circle cx="10" cy="-0.5" r=".8" fill="#1a0d03"/>
        <path d="M12.5 0 L15.5 1 L12.5 2Z" fill="#e3a03a"/>
        ${m.has("ramo") ? "" : `<path d="M14 1 Q19 2 22 6" stroke="#4d6b2a" stroke-width="1" fill="none"/><ellipse cx="18" cy="2" rx="2.6" ry="1.2" fill="#6c8f3a" transform="rotate(20 18 2)"/><ellipse cx="21" cy="5" rx="2.6" ry="1.2" fill="#6c8f3a" transform="rotate(50 21 5)"/>`}
      </g>
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 2. Ruas de Jerusalém ----------
const RUAS: Cena = {
  id: "ruas",
  titulo: "Ruas de Jerusalém",
  emoji: "🏛️",
  difs: [
    { id: "cupula", x: 200, y: 70, r: 22, tam: "g", nome: "a cor da cúpula" },
    { id: "toldo", x: 70, y: 178, r: 30, tam: "g", nome: "o toldo da banca" },
    { id: "fruta", x: 52, y: 208, r: 13, tam: "p", nome: "uma laranja" },
    { id: "jarro", x: 345, y: 248, r: 22, tam: "g", nome: "o jarro" },
    { id: "orelha", x: 277, y: 178, r: 12, tam: "p", nome: "a orelha do burrinho" },
    { id: "janela", x: 340, y: 100, r: 16, tam: "p", nome: "a janela" },
    { id: "passaro", x: 140, y: 28, r: 14, tam: "p", nome: "um passarinho" },
    { id: "palmeira", x: 380, y: 30, r: 26, tam: "g", nome: "a palmeira" },
    { id: "lampiao", x: 112, y: 122, r: 14, tam: "p", nome: "o lampião" },
    { id: "porta", x: 300, y: 186, r: 20, tam: "g", nome: "a porta" },
    { id: "gato", x: 155, y: 236, r: 14, tam: "p", nome: "o gatinho" },
    { id: "cesto", x: 200, y: 165, r: 14, tam: "g", nome: "o cesto na cabeça" },
  ],
  svg: (m, p) => {
    const pedras = Array.from({ length: 9 }, (_, i) => {
      const y = 186 + i * i * 1.3 + i * 4;
      return `<path d="M${200 - (y - 160) * 2.3} ${y} L${200 + (y - 160) * 2.3} ${y}" stroke="rgba(70,48,24,.25)" stroke-width=".8"/>`;
    }).join("") + [-3, -2, -1, 0, 1, 2, 3].map((k) => `<path d="M${200 + k * 8} 172 L${200 + k * 70} 280" stroke="rgba(70,48,24,.18)" stroke-width=".8"/>`).join("");
    const listras = Array.from({ length: 7 }, (_, i) => `<path d="M${16 + i * 17} 168 L${33 + i * 17} 168 L${36 + i * 18} 190 L${18 + i * 18} 190Z" fill="${i % 2 ? "#f3e7cf" : m.has("toldo") ? "#2f6fb0" : "#b8322a"}"/>`).join("");
    const laranjas = [[40, 214], [48, 211], [56, 214], [44, 207], [52, 207]].filter((_, i) => !(m.has("fruta") && i === 4)).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#f08b2d"/><circle cx="${x! - 1.2}" cy="${y! - 1.2}" r="1.4" fill="#ffc38a"/>`).join("");
    const fiadas = (x: number, y: number, w: number, h: number) => Array.from({ length: Math.floor(h / 9) }, (_, i) => `<path d="M${x} ${y + 9 + i * 9} h${w}" stroke="rgba(70,48,24,.2)" stroke-width=".7"/>`).join("");
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c9fd4"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient>
        <linearGradient id="${p}rua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb48a"/><stop offset="1" stop-color="#9c8461"/></linearGradient>
        <linearGradient id="${p}pedra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3cfa8"/><stop offset="1" stop-color="#b99d72"/></linearGradient>
        <linearGradient id="${p}pedraE" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e3cfa8"/><stop offset="1" stop-color="#ad9168"/></linearGradient>
        <radialGradient id="${p}ouro" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e6b23e"/><stop offset="1" stop-color="#a87414"/></radialGradient>
        <radialGradient id="${p}cinza" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e9ecef"/><stop offset=".5" stop-color="#a9adb3"/><stop offset="1" stop-color="#6b7077"/></radialGradient>
        <radialGradient id="${p}barro" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#e09a62"/><stop offset="1" stop-color="#8a4a22"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${nuvem(260, 34, 0.7)}${passaro(120, 36)}${m.has("passaro") ? "" : passaro(142, 26, 0.85)}
      <g filter="${u(p, "grao")}">
        <rect x="150" y="96" width="100" height="80" fill="#d8c39b"/>
        <rect x="172" y="84" width="56" height="20" fill="#e6d6b4"/>
        <path d="M176 84 A24 24 0 0 1 224 84Z" fill="${m.has("cupula") ? u(p, "cinza") : u(p, "ouro")}"/>
        <rect x="198" y="52" width="4" height="10" fill="${m.has("cupula") ? "#8a8f96" : "#c9922a"}"/>
        <path d="M182 176 L182 140 A18 18 0 0 1 218 140 L218 176Z" fill="#3a2716"/>
        <path d="M178 138 A22 22 0 0 1 222 138" fill="none" stroke="#efe2c6" stroke-width="3"/>
      </g>
      ${m.has("palmeira") ? "" : palmeira(378, 96, 0.95)}
      <path d="M0 170 L200 172 L400 170 L400 280 L0 280Z" fill="${u(p, "rua")}" filter="${u(p, "grao")}"/>
      ${pedras}
      <g filter="${u(p, "grao")}">
        <path d="M0 30 L150 92 L150 180 L0 230Z" fill="${u(p, "pedraE")}"/>
        ${fiadas(0, 30, 150, 200)}
        <path d="M0 30 L150 92" stroke="rgba(255,248,230,.5)" stroke-width="2"/>
        <path d="M60 196 L60 150 Q72 136 84 148 L84 188Z" fill="#3a2716"/>
        <rect x="18" y="80" width="22" height="26" rx="10" fill="#2e2015"/>
        <path d="M400 30 L250 92 L250 180 L400 230Z" fill="${u(p, "pedra")}"/>
        ${fiadas(250, 30, 150, 200)}
        <path d="M400 30 L250 92" stroke="rgba(255,248,230,.5)" stroke-width="2"/>
        <path d="M288 214 L288 166 Q300 152 312 166 L312 206Z" fill="${m.has("porta") ? "#2c5c8c" : "#5a341a"}"/>
        <path d="M288 214 L288 166 Q300 152 312 166 L312 206Z" fill="${u(p, "volume")}"/>
        <rect x="330" y="88" width="22" height="26" rx="2" fill="#2e2015"/>
        <rect x="326" y="88" width="6" height="26" fill="${m.has("janela") ? "#2f7a4a" : "#3d6fa8"}"/>
        <rect x="350" y="88" width="6" height="26" fill="${m.has("janela") ? "#2f7a4a" : "#3d6fa8"}"/>
      </g>
      ${m.has("lampiao") ? "" : `<g><path d="M96 112 L112 112 L112 116" stroke="#2a1d12" stroke-width="2" fill="none"/><path d="M106 116 L118 116 L116 132 L108 132Z" fill="#3a2a1a"/><rect x="109" y="119" width="6" height="10" fill="#ffd27a"/><circle cx="112" cy="124" r="10" fill="#ffd27a" opacity=".25"/></g>`}
      <g filter="${u(p, "sombra")}">
        <rect x="14" y="216" width="112" height="8" fill="#7a4e2b"/>
        <rect x="20" y="224" width="6" height="34" fill="#5e3a1e"/><rect x="114" y="224" width="6" height="34" fill="#5e3a1e"/>
        <rect x="16" y="168" width="3" height="50" fill="#5e3a1e"/><rect x="121" y="168" width="3" height="50" fill="#5e3a1e"/>
        ${listras}
        ${laranjas}
        <ellipse cx="80" cy="212" rx="12" ry="7" fill="#4f8a3a"/><path d="M70 210 q10 -5 20 0" stroke="#86b856" stroke-width="1.4" fill="none"/>
        ${[[102, 208], [106, 213], [110, 208], [98, 213], [104, 203]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#6b3b8f"/>`).join("")}
      </g>
      <g filter="${u(p, "sombra")}">
        <ellipse cx="248" cy="232" rx="26" ry="4" fill="rgba(20,10,4,.3)"/>
        <ellipse cx="245" cy="210" rx="22" ry="12" fill="#8c7b6b"/>
        <path d="M228 214 L226 232 M234 216 L234 232 M256 216 L256 232 M262 214 L264 232" stroke="#6e5f51" stroke-width="4" stroke-linecap="round"/>
        <path d="M262 204 Q270 196 272 186 L280 190 Q278 202 268 210Z" fill="#8c7b6b"/>
        <ellipse cx="278" cy="192" rx="6" ry="5" fill="#9a8a7a"/><circle cx="279" cy="190" r="1" fill="#1a0d03"/>
        <path d="M270 186 L266 176 L272 183Z" fill="#7a6a5b"/>
        ${m.has("orelha") ? "" : `<path d="M274 185 L276 172 L279 184Z" fill="#7a6a5b"/>`}
        <path d="M232 200 L258 200 L262 214 L228 214Z" fill="#a8322a"/><rect x="226" y="208" width="12" height="12" rx="3" fill="#c8a36a"/>
      </g>
      ${pessoa(p, { x: 200, y: 232, s: 1.1, tunica: "#3d6fa8", manto: "#e2c78f", veu: "#efe3c8", bracos: "cima", segura: m.has("cesto") ? "" : `<path d="M-12 -55 L12 -55 L9 -63 L-9 -63Z" fill="#b88947"/><path d="M-11 -58 H11" stroke="#7a5a2a" stroke-width=".8"/><circle cx="-4" cy="-64" r="3" fill="#d6492c"/><circle cx="3" cy="-64" r="3" fill="#f08b2d"/>` })}
      ${m.has("gato") ? `<g transform="translate(155 240)"><ellipse cx="0" cy="0" rx="9" ry="5" fill="#d48a3a"/><circle cx="-8" cy="-5" r="4.2" fill="#d48a3a"/><path d="M-11 -8 L-11 -12 L-8 -9 M-6 -9 L-4.5 -12 L-4 -8" fill="#d48a3a" stroke="#d48a3a"/><path d="M8 0 Q15 -2 14 -9" stroke="#d48a3a" stroke-width="2" fill="none"/></g>` : ""}
      ${m.has("jarro") ? "" : `<g filter="${u(p, "sombra")}"><path d="M335 268 Q324 250 333 232 L336 226 L354 226 L357 232 Q366 250 355 268Z" fill="${u(p, "barro")}"/><rect x="334" y="221" width="22" height="6" rx="2" fill="#a85a2a"/><path d="M333 232 Q326 236 330 244 M357 232 Q364 236 360 244" stroke="#8a4a22" stroke-width="2" fill="none"/><path d="M332 246 H358" stroke="#f3d9b5" stroke-width="1.4" opacity=".6"/></g>`}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 3. Jesus no mar da Galileia ----------
const GALILEIA: Cena = {
  id: "galileia",
  titulo: "Jesus no mar da Galileia",
  emoji: "⛵",
  difs: [
    { id: "sol", x: 300, y: 118, r: 22, tam: "g", nome: "o tamanho do sol" },
    { id: "estrela", x: 60, y: 30, r: 14, tam: "p", nome: "a estrela" },
    { id: "vela", x: 266, y: 104, r: 20, tam: "g", nome: "a faixa da vela" },
    { id: "bandeira", x: 249, y: 48, r: 12, tam: "p", nome: "a bandeirinha" },
    { id: "pescador", x: 268, y: 140, r: 13, tam: "p", nome: "o chapéu do pescador" },
    { id: "peixes", x: 205, y: 172, r: 16, tam: "p", nome: "um peixe na rede" },
    { id: "remo", x: 296, y: 162, r: 16, tam: "g", nome: "o remo" },
    { id: "manto", x: 92, y: 214, r: 18, tam: "g", nome: "a cor do manto de Jesus" },
    { id: "fogo", x: 158, y: 246, r: 16, tam: "g", nome: "a fogueira" },
    { id: "gaivota", x: 150, y: 62, r: 14, tam: "p", nome: "uma gaivota" },
    { id: "arvore", x: 352, y: 104, r: 14, tam: "p", nome: "a arvorezinha do monte" },
    { id: "pedra", x: 30, y: 262, r: 18, tam: "g", nome: "a pedra" },
  ],
  svg: (m, p) => {
    const peixes = [[196, 170], [206, 176], [214, 168]].filter((_, i) => !(m.has("peixes") && i === 2)).map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="5" ry="2.4" fill="#b9c7cf"/><path d="M4 0 L8 -3 L8 3Z" fill="#9fb0ba"/></g>`).join("");
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3f73"/><stop offset=".45" stop-color="#c76a5a"/><stop offset=".8" stop-color="#f2a65a"/><stop offset="1" stop-color="#ffd48a"/></linearGradient>
        <linearGradient id="${p}lago" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e08b5a"/><stop offset=".2" stop-color="#7a5e7a"/><stop offset="1" stop-color="#233552"/></linearGradient>
        <linearGradient id="${p}areia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a6a"/><stop offset="1" stop-color="#7d5a3a"/></linearGradient>
        <radialGradient id="${p}sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6"/><stop offset=".5" stop-color="#ffcf6a"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
        <linearGradient id="${p}barco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a24"/><stop offset="1" stop-color="#3a200c"/></linearGradient>
        <linearGradient id="${p}vela" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6ead2"/><stop offset="1" stop-color="#c9b48f"/></linearGradient>
        <radialGradient id="${p}fogo" cx=".5" cy=".8" r=".7"><stop offset="0" stop-color="#fff3b0"/><stop offset=".4" stop-color="#ffb03a"/><stop offset="1" stop-color="#d9481e"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${m.has("estrela") ? "" : `<g transform="translate(60 30)"><path d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4Z" fill="#fff8e0"/><circle r="5" fill="#fff8e0" opacity=".25"/></g>`}
      <circle cx="300" cy="120" r="${m.has("sol") ? 26 : 44}" fill="${u(p, "sol")}"/><circle cx="300" cy="120" r="${m.has("sol") ? 9 : 17}" fill="#fff1c2"/>
      <path d="M0 122 Q60 96 120 112 Q170 98 220 114 Q300 96 360 108 Q380 104 400 110 L400 128 L0 128Z" fill="#5c4a62" filter="${u(p, "grao")}"/>
      ${m.has("arvore") ? "" : `<g transform="translate(352 106)"><rect x="-1" y="-2" width="2" height="6" fill="#3a2a2a"/><ellipse cx="0" cy="-5" rx="5" ry="4" fill="#3f4d46"/></g>`}
      <rect y="126" width="${VW}" height="110" fill="${u(p, "lago")}"/>
      <path d="M285 128 L315 128 L326 236 L274 236Z" fill="#ffcf7a" opacity=".22"/>
      ${[134, 146, 160, 178, 198, 220].map((y, i) => `<path d="M${20 + i * 30} ${y} h${30 + i * 8} M${240 - i * 10} ${y + 4} h${26 + i * 6}" stroke="rgba(255,220,170,.35)" stroke-width="1.2"/>`).join("")}
      ${passaro(196, 50, 1.1)}${m.has("gaivota") ? "" : passaro(150, 62, 1)}
      <g filter="${u(p, "sombra")}">
        <path d="M200 160 L310 160 Q302 178 286 182 L218 182 Q204 176 200 160Z" fill="${u(p, "barco")}"/>
        <path d="M200 160 L310 160" stroke="#a06a3a" stroke-width="2"/>
        <rect x="240" y="52" width="3" height="110" fill="#4a2c14"/>
        <path d="M243 58 Q290 90 286 150 L243 150Z" fill="${u(p, "vela")}"/>
        <path d="M243 96 Q284 104 288 112 L243 110Z" fill="${m.has("vela") ? "#2f6fb0" : "#a8322a"}" opacity=".9"/>
        <path d="M238 58 Q200 96 210 148 L238 148Z" fill="${u(p, "vela")}" opacity=".9"/>
        ${m.has("bandeira") ? "" : `<path d="M243 52 L256 48 L243 44Z" fill="#e0a94a"/>`}
        ${pessoa(p, { x: 222, y: 162, s: 0.55, tunica: "#8a6a3a", manto: "#5a3a22", cabelo: "#2a1a10", barba: true, bracos: "frente" })}
        ${pessoa(p, { x: 268, y: 162, s: 0.55, tunica: "#6b7d8a", manto: "#3a4a55", veu: m.has("pescador") ? undefined : "#c9a36a", cabelo: "#2a1a10", barba: true, bracos: "baixo" })}
        ${m.has("remo") ? "" : `<path d="M290 156 L318 186" stroke="#6a4020" stroke-width="2.4"/><ellipse cx="320" cy="189" rx="3.5" ry="7" transform="rotate(-40 320 189)" fill="#6a4020"/>`}
        <path d="M200 162 Q196 172 202 180 L218 182 Q212 170 214 162" fill="none" stroke="rgba(230,220,200,.75)" stroke-width="1"/>
        <path d="M198 164 L218 178 M204 162 L198 176 M212 164 L206 180" stroke="rgba(230,220,200,.5)" stroke-width=".7"/>
        ${peixes}
      </g>
      <path d="M0 228 Q100 214 200 228 Q300 240 400 230 L400 280 L0 280Z" fill="${u(p, "areia")}" filter="${u(p, "grao")}"/>
      ${m.has("pedra") ? "" : `<g filter="${u(p, "sombra")}"><path d="M8 272 L14 252 L32 246 L50 254 L54 272Z" fill="#6f6157"/><path d="M14 252 L32 246 L40 252 L24 258Z" fill="#9a8a7d"/></g>`}
      <g filter="${u(p, "sombra")}">
        <path d="M144 254 L172 254 M146 250 L170 258 M146 258 L170 250" stroke="#4a2c14" stroke-width="3" stroke-linecap="round"/>
        ${m.has("fogo") ? "" : `<path d="M158 252 Q148 240 156 228 Q158 238 162 234 Q166 242 168 236 Q172 246 158 252Z" fill="${u(p, "fogo")}"/><circle cx="158" cy="240" r="18" fill="#ffb03a" opacity=".18"/>`}
        <g transform="translate(150 248)"><ellipse rx="6" ry="2.4" fill="#c9b8a8"/></g>
      </g>
      ${pessoa(p, { x: 92, y: 250, s: 1.05, tunica: "#f1ebe0", manto: m.has("manto") ? "#2f5f9a" : "#9b2c2c", cabelo: "#4a2e1a", barba: true, bracos: "abertos" })}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 4. Muralhas de Jericó ----------
const JERICO: Cena = {
  id: "jerico",
  titulo: "Muralhas de Jericó",
  emoji: "🎺",
  difs: [
    { id: "corda", x: 254, y: 140, r: 22, tam: "g", nome: "o cordão vermelho de Raabe" },
    { id: "bandeira", x: 122, y: 24, r: 15, tam: "g", nome: "a cor da bandeira" },
    { id: "nuvem", x: 300, y: 36, r: 28, tam: "g", nome: "a nuvem" },
    { id: "palmeira", x: 360, y: 150, r: 26, tam: "g", nome: "a palmeira" },
    { id: "trombeta", x: 78, y: 205, r: 15, tam: "p", nome: "uma trombeta" },
    { id: "arca", x: 215, y: 194, r: 16, tam: "p", nome: "as asas dos querubins" },
    { id: "janela", x: 180, y: 102, r: 13, tam: "p", nome: "uma janelinha" },
    { id: "passaro", x: 60, y: 60, r: 13, tam: "p", nome: "um passarinho" },
    { id: "sentinela", x: 330, y: 74, r: 14, tam: "p", nome: "o guarda na torre" },
    { id: "rachadura", x: 150, y: 140, r: 14, tam: "p", nome: "a rachadura do muro" },
    { id: "veu", x: 292, y: 197, r: 14, tam: "g", nome: "a cor do véu do sacerdote" },
    { id: "pedra", x: 40, y: 262, r: 16, tam: "g", nome: "a pedra" },
  ],
  svg: (m, p) => {
    const fiadas = (x: number, y: number, w: number, h: number) => {
      let s = "";
      for (let i = 0, yy = y + 8; yy < y + h; yy += 8, i++) {
        s += `<path d="M${x} ${yy} h${w}" stroke="rgba(70,48,24,.28)" stroke-width=".7"/>`;
        for (let xx = x + (i % 2 ? 6 : 12); xx < x + w; xx += 14) s += `<path d="M${xx} ${yy - 8} v8" stroke="rgba(70,48,24,.22)" stroke-width=".6"/>`;
      }
      return s;
    };
    const ameias = (x: number, y: number, w: number) => Array.from({ length: Math.floor(w / 10) }, (_, i) => `<rect x="${x + 2 + i * 10}" y="${y - 6}" width="6" height="6.5" fill="#d9bf8e"/>`).join("");
    const torre = (x: number, w: number, top: number) => `<rect x="${x}" y="${top}" width="${w}" height="${160 - top}" fill="${u(p, "muro")}"/>${fiadas(x, top, w, 160 - top)}${ameias(x, top, w)}<path d="M${x + w} ${top} l6 -4 v${164 - top} l-6 4Z" fill="#9c7f55"/>`;
    const janelas = [[70, 96], [130, 96], [180, 96], [300, 104]].filter(([x]) => !(m.has("janela") && x === 180)).map(([x, y]) => `<rect x="${x! - 5}" y="${y}" width="10" height="13" rx="5" fill="#2e2015"/>`).join("");
    const sacerdote = (x: number, tromb: boolean, veu = "#efe6d2") => pessoa(p, { x, y: 236, s: 0.9, tunica: "#f1ebe0", manto: "#3d5fa8", veu, bracos: "frente", segura: tromb ? `<path d="M5 -26 Q16 -34 22 -46 L25 -44 Q20 -30 8 -23Z" fill="#d9b37a"/><path d="M22 -46 Q26 -50 28 -46" stroke="#a07a40" stroke-width="2" fill="none"/>` : "" });
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa5d6"/><stop offset=".7" stop-color="#e7d8b8"/><stop offset="1" stop-color="#f3d9a6"/></linearGradient>
        <linearGradient id="${p}muro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2c895"/><stop offset="1" stop-color="#b48f5c"/></linearGradient>
        <linearGradient id="${p}chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b77f"/><stop offset="1" stop-color="#a77f4c"/></linearGradient>
        <linearGradient id="${p}ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e6b23e"/><stop offset="1" stop-color="#9c6a10"/></linearGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${nuvem(140, 56, 0.7)}${m.has("nuvem") ? "" : nuvem(300, 36, 0.95)}
      ${passaro(84, 52)}${m.has("passaro") ? "" : passaro(60, 62, 0.85)}
      <path d="M0 160 Q120 132 220 150 Q320 130 400 152 L400 200 L0 200Z" fill="#c9a874"/>
      <g filter="${u(p, "grao")}">
        <rect x="20" y="84" width="340" height="80" fill="${u(p, "muro")}"/>
        ${fiadas(20, 84, 340, 80)}
        ${ameias(20, 84, 340)}
        ${torre(96, 34, 44)}${torre(310, 36, 56)}
        ${janelas}
        <rect x="246" y="104" width="12" height="14" rx="2" fill="#2e2015"/>
        <path d="M190 164 L190 132 A16 16 0 0 1 222 132 L222 164Z" fill="#3a2716"/>
      </g>
      ${m.has("rachadura") ? "" : `<path d="M146 128 L152 136 L147 142 L154 150" stroke="#5a3e1e" stroke-width="1.4" fill="none"/>`}
      ${m.has("corda") ? "" : `<path d="M252 118 Q256 140 252 162" stroke="#c4221b" stroke-width="2.6" fill="none"/><path d="M252 118 Q256 140 252 162" stroke="#ff7a6a" stroke-width=".8" fill="none"/>`}
      <rect x="112" y="16" width="2" height="30" fill="#4a2c14"/>
      <path d="M114 18 L132 24 L114 30Z" fill="${m.has("bandeira") ? "#2f7a4a" : "#a8322a"}"/>
      ${m.has("sentinela") ? "" : `<g transform="translate(330 58)"><rect x="-3" y="-10" width="6" height="12" rx="2" fill="#7a4a2a"/><circle cx="0" cy="-13" r="3.2" fill="${u(p, "pele")}"/><path d="M-3.4 -14 Q0 -19 3.4 -14Z" fill="#8a8f96"/><path d="M5 -18 L5 2" stroke="#5a3a22" stroke-width="1"/></g>`}
      ${m.has("palmeira") ? "" : palmeira(362, 196, 0.85)}
      ${palmeira(24, 200, 0.7)}
      <path d="M0 190 Q200 178 400 192 L400 280 L0 280Z" fill="${u(p, "chao")}" filter="${u(p, "grao")}"/>
      ${m.has("pedra") ? "" : `<g filter="${u(p, "sombra")}"><path d="M22 270 L28 254 L46 250 L60 258 L62 272Z" fill="#8a7863"/><path d="M28 254 L46 250 L52 256 L36 260Z" fill="#b2a08a"/></g>`}
      ${sacerdote(64, !m.has("trombeta"))}${sacerdote(116, true)}
      <g filter="${u(p, "sombra")}">
        <path d="M168 218 L262 218" stroke="#7a4a20" stroke-width="3"/>
        <rect x="196" y="204" width="38" height="20" fill="${u(p, "ouro")}"/>
        <rect x="194" y="200" width="42" height="5" fill="#f2cf6a"/>
        ${m.has("arca") ? `<circle cx="204" cy="196" r="3" fill="${u(p, "ouro")}"/><circle cx="226" cy="196" r="3" fill="${u(p, "ouro")}"/>` : `<path d="M204 200 Q198 186 214 190 Q206 194 214 200Z M226 200 Q232 186 216 190 Q224 194 216 200Z" fill="${u(p, "ouro")}"/>`}
      </g>
      ${pessoa(p, { x: 182, y: 240, s: 0.9, tunica: "#f1ebe0", manto: "#7a3a8a", veu: "#efe6d2", bracos: "frente" })}
      ${pessoa(p, { x: 250, y: 240, s: 0.9, tunica: "#f1ebe0", manto: "#7a3a8a", veu: "#efe6d2", bracos: "frente" })}
      ${sacerdote(292, true, m.has("veu") ? "#2f6fb0" : "#efe6d2")}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

export const CENAS: Cena[] = [ARCA, RUAS, GALILEIA, JERICO];
