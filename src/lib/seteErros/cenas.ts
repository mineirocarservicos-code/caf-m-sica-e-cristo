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

type Pessoa = { x: number; y: number; s: number; tunica: string; manto: string; veu?: string | undefined; cabelo?: string; barba?: boolean; bracos?: "abertos" | "baixo" | "cima" | "frente"; segura?: string };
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
    { id: "sol", x: 302, y: 96, r: 26, tam: "g", nome: "o tamanho do sol" },
    { id: "estrela", x: 60, y: 30, r: 14, tam: "p", nome: "a estrela" },
    { id: "vela", x: 266, y: 104, r: 20, tam: "g", nome: "a faixa da vela" },
    { id: "bandeira", x: 249, y: 48, r: 12, tam: "p", nome: "a bandeirinha" },
    { id: "pescador", x: 268, y: 140, r: 13, tam: "p", nome: "o chapéu do pescador" },
    { id: "peixes", x: 205, y: 172, r: 16, tam: "p", nome: "um peixe na rede" },
    { id: "remo", x: 305, y: 173, r: 22, tam: "g", nome: "o remo" },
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
    { id: "sentinela", x: 331, y: 50, r: 16, tam: "p", nome: "o guarda na torre" },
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


// ---------- bichos e peças extras ----------
function ovelha(x: number, y: number, s = 1, flip = false): string {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <ellipse cx="2" cy="1" rx="15" ry="3" fill="rgba(20,10,4,.3)"/>
    <path d="M-8 -6 V0 M-3 -6 V0 M5 -6 V0 M9 -6 V0" stroke="#3a3330" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#f3efe6"><circle cx="-8" cy="-11" r="6"/><circle cx="0" cy="-13" r="7"/><circle cx="8" cy="-11" r="6"/><circle cx="-3" cy="-7" r="6"/><circle cx="5" cy="-7" r="6"/></g>
    <ellipse cx="14" cy="-13" rx="4.6" ry="3.6" fill="#4a403a"/><circle cx="15.5" cy="-14" r=".8" fill="#fff"/>
    <ellipse cx="11.5" cy="-15.5" rx="2.4" ry="1.2" fill="#3a3330" transform="rotate(-30 11.5 -15.5)"/></g>`;
}
function leao(p: string, x: number, y: number, s: number, o: { flip?: boolean; juba?: string; cauda?: boolean; dorme?: boolean } = {}): string {
  const juba = o.juba ?? "#7a4518";
  return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})">
    <ellipse cx="0" cy="1" rx="30" ry="4" fill="rgba(10,5,2,.4)"/>
    <path d="M-20 -6 V0 M-12 -6 V0 M12 -6 V0 M20 -6 V0" stroke="#b57a35" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="0" cy="-12" rx="25" ry="11" fill="${u(p, "leao")}"/>
    <path d="M-24 -14 Q-38 -18 -40 -30" stroke="#b57a35" stroke-width="2.4" fill="none"/>
    ${o.cauda === false ? "" : `<ellipse cx="-40" cy="-31" rx="3.4" ry="4.4" fill="${juba}"/>`}
    <circle cx="22" cy="-22" r="13" fill="${juba}"/>
    <circle cx="25" cy="-21" r="8.4" fill="#d39a52"/>
    ${o.dorme ? `<path d="M21 -24 q3 2.6 6 0 M27.5 -24 q3 2.6 6 0" stroke="#2a1608" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : `<circle cx="24" cy="-24" r="2.6" fill="#fff6d8"/><circle cx="24.4" cy="-24" r="1.6" fill="#2a1608"/><circle cx="30.5" cy="-24" r="2.6" fill="#fff6d8"/><circle cx="30.9" cy="-24" r="1.6" fill="#2a1608"/>`}
    <path d="M26 -19 l2.4 2 l2.4 -2Z" fill="#3a1e0c"/><path d="M28.4 -17 v2" stroke="#3a1e0c" stroke-width=".8"/></g>`;
}
function estrela(x: number, y: number, r: number, cor = "#fff8e0"): string {
  return `<path transform="translate(${x} ${y})" d="M0 ${-r} L${r * 0.22} ${-r * 0.22} L${r} 0 L${r * 0.22} ${r * 0.22} L0 ${r} L${-r * 0.22} ${r * 0.22} L${-r} 0 L${-r * 0.22} ${-r * 0.22}Z" fill="${cor}"/>`;
}

// ---------- 5. Noite de Natal em Belém ----------
const BELEM: Cena = {
  id: "belem",
  titulo: "Noite de Natal em Belém",
  emoji: "⭐",
  difs: [
    { id: "raios", x: 300, y: 44, r: 26, tam: "g", nome: "os raios da estrela" },
    { id: "estrelinha", x: 64, y: 28, r: 12, tam: "p", nome: "uma estrelinha" },
    { id: "lua", x: 40, y: 76, r: 16, tam: "g", nome: "a lua" },
    { id: "janela", x: 70, y: 163, r: 12, tam: "p", nome: "a janela acesa" },
    { id: "telhado", x: 225, y: 112, r: 24, tam: "g", nome: "a cor do telhado" },
    { id: "lanterna", x: 172, y: 141, r: 13, tam: "p", nome: "a lanterna" },
    { id: "aureola", x: 226, y: 206, r: 12, tam: "p", nome: "a luz do menino Jesus" },
    { id: "maria", x: 190, y: 212, r: 18, tam: "g", nome: "o manto de Maria" },
    { id: "cajado", x: 282, y: 205, r: 20, tam: "g", nome: "o cajado de José" },
    { id: "ovelha", x: 340, y: 240, r: 18, tam: "g", nome: "uma ovelha" },
    { id: "palmeira", x: 378, y: 185, r: 22, tam: "g", nome: "a palmeira" },
    { id: "feno", x: 134, y: 230, r: 13, tam: "p", nome: "o fardo de feno" },
  ],
  svg: (m, p) => {
    const ceu = ([[20, 20], [64, 28], [110, 14], [150, 40], [196, 18], [240, 30], [350, 22], [380, 60], [130, 70], [90, 50], [220, 64], [370, 100]] as [number, number][]).map(([x, y], i) => (m.has("estrelinha") && x === 64) ? "" : x === 64 ? `<path d="M${x} ${y - 6} L${x + 1.8} ${y - 1.8} L${x + 6} ${y} L${x + 1.8} ${y + 1.8} L${x} ${y + 6} L${x - 1.8} ${y + 1.8} L${x - 6} ${y} L${x - 1.8} ${y - 1.8}Z" fill="#fff6d0"/>` : `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.4}" fill="#fff"/>`).join("");
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070c2a"/><stop offset=".7" stop-color="#26346a"/><stop offset="1" stop-color="#4b4f78"/></linearGradient>
        <radialGradient id="${p}brilho" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".3" stop-color="#ffe9a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
        <linearGradient id="${p}morro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a4c"/><stop offset="1" stop-color="#1a2230"/></linearGradient>
        <linearGradient id="${p}chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c4a3a"/><stop offset="1" stop-color="#3a2c20"/></linearGradient>
        <linearGradient id="${p}madeira" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4e2f17"/></linearGradient>
        <radialGradient id="${p}calor" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${ceu}
      ${m.has("lua") ? "" : `<circle cx="40" cy="76" r="13" fill="#f4efd2"/><circle cx="46" cy="72" r="12" fill="#121a3e"/>`}
      <circle cx="300" cy="44" r="40" fill="${u(p, "brilho")}"/>
      ${m.has("raios") ? estrela(300, 44, 12) : `${estrela(300, 44, 12)}<path d="M300 4 L302 40 L300 110 L298 40Z M262 44 L298 42 L338 44 L298 46Z" fill="#fff6d0" opacity=".85"/>`}
      <path d="M0 196 Q60 150 130 172 Q200 140 260 170 Q330 150 400 176 L400 210 L0 210Z" fill="${u(p, "morro")}"/>
      <g>${[[40, 158], [70, 154], [96, 162]].map(([x, y]) => `<rect x="${x! - 12}" y="${y}" width="24" height="20" fill="#3a3346"/>`).join("")}
        <rect x="36" y="164" width="5" height="6" fill="#ffd27a"/>${m.has("janela") ? `<rect x="67" y="160" width="5" height="6" fill="#1a1622"/>` : `<rect x="67" y="160" width="5" height="6" fill="#ffd27a"/>`}<rect x="94" y="168" width="5" height="6" fill="#ffd27a"/></g>
      <rect y="206" width="${VW}" height="74" fill="${u(p, "chao")}" filter="${u(p, "grao")}"/>
      <ellipse cx="225" cy="215" rx="110" ry="40" fill="${u(p, "calor")}"/>
      ${m.has("palmeira") ? "" : palmeira(376, 238, 0.85)}
      <g filter="${u(p, "sombra")}">
        <rect x="152" y="120" width="7" height="110" fill="${u(p, "madeira")}"/><rect x="292" y="120" width="7" height="110" fill="${u(p, "madeira")}"/>
        <rect x="160" y="128" width="132" height="80" fill="#2a1a10" opacity=".75"/>
        ${[168, 186, 204, 222, 240, 258, 276].map((x) => `<rect x="${x}" y="128" width="15" height="80" fill="${u(p, "madeira")}" opacity=".55"/>`).join("")}
        <path d="M138 126 L225 92 L312 126 L304 132 L225 101 L146 132Z" fill="${m.has("telhado") ? "#3f6b8a" : "#b08a4a"}"/>
        <path d="M146 132 L225 101 L304 132Z" fill="${m.has("telhado") ? "#2c4e66" : "#8a6a36"}"/>
        ${[160, 180, 200, 220, 240, 260, 280].map((x) => `<path d="M${x} ${126 - (x < 225 ? (x - 146) * 0.39 : (304 - x) * 0.39)} l-4 8" stroke="rgba(60,40,10,.5)" stroke-width="1"/>`).join("")}
      </g>
      ${m.has("lanterna") ? "" : `<g><path d="M172 128 V134" stroke="#2a1d12" stroke-width="1.2"/><path d="M167 134 H177 L175 148 H169Z" fill="#3a2a1a"/><rect x="169.5" y="137" width="5" height="9" fill="#ffd27a"/><circle cx="172" cy="141" r="13" fill="#ffd27a" opacity=".25"/></g>`}
      ${m.has("feno") ? "" : `<g filter="${u(p, "sombra")}"><rect x="120" y="222" width="28" height="16" rx="3" fill="#c9a24a"/><path d="M124 226 h20 M124 230 h20 M124 234 h20" stroke="#8f6e28" stroke-width=".8"/><path d="M128 222 v16 M140 222 v16" stroke="#6b4a1a" stroke-width="1.4"/></g>`}
      <g filter="${u(p, "sombra")}">
        <path d="M208 214 L244 214 L240 228 L212 228Z" fill="${u(p, "madeira")}"/>
        <path d="M206 212 Q226 204 246 212 L244 216 L208 216Z" fill="#d9b25a"/>
        ${m.has("aureola") ? "" : `<circle cx="226" cy="206" r="12" fill="#fff3b0" opacity=".45"/>`}
        <ellipse cx="226" cy="208" rx="9" ry="4.6" fill="#f4efe6"/><circle cx="219" cy="207" r="3.6" fill="${u(p, "pele")}"/>
      </g>
      ${pessoa(p, { x: 190, y: 236, s: 0.95, tunica: "#e8e0d0", manto: m.has("maria") ? "#8a3a5a" : "#2f5f9a", veu: m.has("maria") ? "#a04a6a" : "#3b6fb0", bracos: "frente" })}
      ${pessoa(p, { x: 268, y: 236, s: 1.05, tunica: "#8a6a3a", manto: "#5a3a22", veu: "#c9b48f", barba: true, bracos: "baixo", segura: m.has("cajado") ? "" : `<path d="M13 4 L13 -58 Q13 -66 7 -64" stroke="#6b4426" stroke-width="2.6" fill="none" stroke-linecap="round"/>` })}
      ${ovelha(98, 246, 1.05)}${m.has("ovelha") ? "" : ovelha(340, 250, 1, true)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 6. Davi e Golias ----------
const DAVI: Cena = {
  id: "davi",
  titulo: "Davi e Golias",
  emoji: "🪨",
  difs: [
    { id: "sol", x: 40, y: 36, r: 24, tam: "g", nome: "o sol" },
    { id: "nuvem", x: 160, y: 36, r: 28, tam: "g", nome: "a nuvem" },
    { id: "passaro", x: 236, y: 26, r: 12, tam: "p", nome: "um passarinho" },
    { id: "tenda", x: 52, y: 130, r: 16, tam: "p", nome: "a cor da tenda" },
    { id: "bandeira", x: 102, y: 112, r: 12, tam: "p", nome: "a bandeira" },
    { id: "arvore", x: 160, y: 137, r: 13, tam: "p", nome: "a árvore do monte" },
    { id: "pedras", x: 182, y: 248, r: 12, tam: "p", nome: "uma pedra do riacho" },
    { id: "davi", x: 96, y: 215, r: 18, tam: "g", nome: "a roupa de Davi" },
    { id: "funda", x: 119, y: 163, r: 12, tam: "p", nome: "a pedra da funda" },
    { id: "pluma", x: 288, y: 114, r: 15, tam: "g", nome: "a pluma do capacete" },
    { id: "lanca", x: 347, y: 26, r: 16, tam: "g", nome: "a ponta da lança" },
    { id: "escudo", x: 261, y: 176, r: 15, tam: "p", nome: "o desenho do escudo" },
  ],
  svg: (m, p) => {
    const pedras = [[170, 252], [182, 248], [194, 254], [206, 249]].filter((_, i) => !(m.has("pedras") && i === 1)).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" fill="#9a958e"/><ellipse cx="${x! - 1}" cy="${y! - 1}" rx="2" ry="1" fill="#d6d2cb"/>`).join("");
    const tenda = (x: number, y: number, cor: string) => `<path d="M${x - 18} ${y} L${x} ${y - 20} L${x + 18} ${y}Z" fill="${cor}"/><path d="M${x} ${y - 20} L${x + 18} ${y} L${x + 6} ${y}Z" fill="rgba(0,0,0,.18)"/><path d="M${x - 3} ${y} L${x} ${y - 9} L${x + 3} ${y}Z" fill="#2a1a10"/>`;
    const golias = `
      <path d="M-7.5 -44 Q0 -57 7.5 -44Z" fill="#b08a3a"/><path d="M-7.5 -44 H7.5" stroke="#7a5a1a" stroke-width="1.6"/>
      <path d="M0 -55 Q-8 -66 -16 -58 Q-8 -60 0 -53Z" fill="${m.has("pluma") ? "#2f6fb0" : "#b8322a"}"/>
      <path d="M21 -8 L23 -96" stroke="#6b4426" stroke-width="2.2"/>
      ${m.has("lanca") ? "" : `<path d="M23 -96 L20.5 -104 L23.5 -113 L26 -104Z" fill="#c9ccd2"/>`}
      <circle cx="-19" cy="-30" r="11" fill="#a07a2e"/><circle cx="-19" cy="-30" r="11" fill="${u(p, "volume")}"/>
      <circle cx="-19" cy="-30" r="8" fill="none" stroke="#e0bf6a" stroke-width="1.2"/>
      ${m.has("escudo") ? "" : estrela(-19, -30, 4.6, "#e0bf6a")}`;
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ea2d6"/><stop offset="1" stop-color="#e6dcc0"/></linearGradient>
        <linearGradient id="${p}vale" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a86e"/><stop offset="1" stop-color="#8a7a4a"/></linearGradient>
        <linearGradient id="${p}morroE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa66a"/><stop offset="1" stop-color="#6c7a44"/></linearGradient>
        <radialGradient id="${p}sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffd06a" stop-opacity="0"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${m.has("sol") ? "" : `<circle cx="40" cy="36" r="32" fill="${u(p, "sol")}"/><circle cx="40" cy="36" r="13" fill="#fff6d0"/>`}
      ${m.has("nuvem") ? "" : nuvem(160, 38, 0.95)}${nuvem(290, 72, 0.55)}
      ${passaro(214, 34)}${m.has("passaro") ? "" : passaro(236, 26, 0.85)}
      <path d="M0 150 Q60 110 130 130 Q170 140 190 160 L0 170Z" fill="${u(p, "morroE")}" filter="${u(p, "grao")}"/>
      <path d="M400 140 Q330 106 260 132 Q220 146 200 162 L400 172Z" fill="#a89a64" filter="${u(p, "grao")}"/>
      ${tenda(52, 140, m.has("tenda") ? "#b8322a" : "#f1ebe0")}${tenda(84, 134, "#f1ebe0")}
      <rect x="95" y="106" width="1.6" height="26" fill="#4a2c14"/>${m.has("bandeira") ? "" : `<path d="M96.6 108 L108 112 L96.6 116Z" fill="#2f5f9a"/>`}
      ${tenda(318, 136, "#a8322a")}${tenda(352, 130, "#a8322a")}
      ${m.has("arvore") ? "" : `<g transform="translate(160 146)"><rect x="-1.5" y="-4" width="3" height="10" fill="#4a3020"/><ellipse cx="0" cy="-9" rx="9" ry="7" fill="#556b30" filter="${u(p, "grao")}"/></g>`}
      <path d="M0 160 Q200 150 400 162 L400 280 L0 280Z" fill="${u(p, "vale")}" filter="${u(p, "grao")}"/>
      <path d="M0 250 Q100 236 200 250 Q300 262 400 246 L400 262 Q300 276 200 264 Q100 250 0 266Z" fill="#5d97c2" opacity=".85"/>
      <path d="M20 256 q20 -4 40 0 M150 252 q20 -4 40 0 M290 262 q20 -4 40 0" stroke="rgba(255,255,255,.5)" stroke-width="1" fill="none"/>
      <g filter="${u(p, "sombra")}">${pedras}</g>
      ${pessoa(p, { x: 96, y: 238, s: 1.05, tunica: m.has("davi") ? "#3d6fa8" : "#b07a3a", manto: "#7a4a22", cabelo: "#5a3216", bracos: "cima", segura: `<path d="M13 -54 Q20 -62 22 -70" stroke="#5a3a1a" stroke-width="1" fill="none"/>${m.has("funda") ? "" : `<circle cx="22" cy="-71" r="2.6" fill="#8f8a82"/>`}` })}
      ${pessoa(p, { x: 300, y: 238, s: 2.05, tunica: "#7d8088", manto: "#5a3a22", cabelo: "#2a1a10", barba: true, bracos: "abertos", segura: golias })}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 7. Daniel na cova dos leões ----------
const DANIEL: Cena = {
  id: "daniel",
  titulo: "Daniel na cova dos leões",
  emoji: "🦁",
  difs: [
    { id: "grade", x: 200, y: 30, r: 22, tam: "p", nome: "uma barra da grade" },
    { id: "lua", x: 186, y: 24, r: 10, tam: "p", nome: "a lua no buraco da cova" },
    { id: "planta", x: 236, y: 54, r: 14, tam: "p", nome: "a plantinha pendurada" },
    { id: "tocha", x: 40, y: 104, r: 16, tam: "g", nome: "o fogo da tocha" },
    { id: "rachadura", x: 346, y: 110, r: 14, tam: "p", nome: "a rachadura da parede" },
    { id: "daniel", x: 200, y: 214, r: 18, tam: "g", nome: "a roupa de Daniel" },
    { id: "brilho", x: 166, y: 176, r: 14, tam: "p", nome: "o brilho do anjo" },
    { id: "juba", x: 133, y: 213, r: 16, tam: "g", nome: "a juba do leão" },
    { id: "olho", x: 271, y: 211, r: 12, tam: "p", nome: "o olho do leão" },
    { id: "cauda", x: 342, y: 203, r: 12, tam: "p", nome: "a ponta do rabo" },
    { id: "leao", x: 330, y: 152, r: 24, tam: "g", nome: "o leão deitado" },
    { id: "pedra", x: 54, y: 258, r: 16, tam: "g", nome: "a pedra" },
  ],
  svg: (m, p) => {
    const barras = [188, 196, 204, 212].filter((x) => !(m.has("grade") && x === 204)).map((x) => `<rect x="${x - 1.2}" y="12" width="2.4" height="32" fill="#2a2420"/>`).join("");
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}cova" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3f36"/><stop offset="1" stop-color="#2a221c"/></linearGradient>
        <linearGradient id="${p}chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e5a44"/><stop offset="1" stop-color="#3f3226"/></linearGradient>
        <linearGradient id="${p}feixe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c4" stop-opacity=".05"/></linearGradient>
        <radialGradient id="${p}fogo" cx=".5" cy=".8" r=".7"><stop offset="0" stop-color="#fff3b0"/><stop offset=".4" stop-color="#ffb03a"/><stop offset="1" stop-color="#d9481e"/></radialGradient>
        <radialGradient id="${p}leao" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#e2ad63"/><stop offset="1" stop-color="#a06a2a"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "cova")}" filter="${u(p, "grao")}"/>
      ${[[60, 40, 70, 30], [300, 60, 90, 34], [120, 120, 60, 26], [260, 130, 70, 28], [20, 170, 60, 30], [340, 180, 60, 26]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w! / 2}" ry="${h! / 2}" fill="rgba(255,240,220,.05)"/><path d="M${x! - w! / 2} ${y} q${w! / 2} ${h! / 2} ${w} 0" stroke="rgba(0,0,0,.25)" fill="none"/>`).join("")}
      <ellipse cx="200" cy="28" rx="22" ry="17" fill="#1a2240"/>
      ${m.has("lua") ? "" : `<circle cx="186" cy="24" r="5" fill="#f4efd2"/>`}
      ${barras}
      <ellipse cx="200" cy="28" rx="22" ry="17" fill="none" stroke="#5a4a3e" stroke-width="4"/>
      ${m.has("planta") ? "" : `<path d="M222 34 Q232 44 236 60" stroke="#4d6b2a" stroke-width="1.4" fill="none"/>${[[228, 42], [233, 50], [236, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.8" fill="#6c8f3a" transform="rotate(40 ${x} ${y})"/>`).join("")}`}
      <path d="M182 40 L218 40 L262 250 L138 250Z" fill="${u(p, "feixe")}"/>
      ${m.has("rachadura") ? "" : `<path d="M340 96 L348 106 L342 114 L350 124" stroke="#140e0a" stroke-width="1.6" fill="none"/>`}
      <g><rect x="38" y="104" width="4" height="30" fill="#4a2c14" transform="rotate(-12 40 118)"/>${m.has("tocha") ? `<ellipse cx="38" cy="102" rx="4" ry="2" fill="#2a1a10"/>` : `<path d="M38 104 Q30 92 36 82 Q37 90 41 86 Q44 94 46 90 Q48 100 38 104Z" fill="${u(p, "fogo")}"/><circle cx="38" cy="94" r="26" fill="#ffb03a" opacity=".16"/>`}</g>
      <path d="M0 200 Q200 186 400 200 L400 280 L0 280Z" fill="${u(p, "chao")}" filter="${u(p, "grao")}"/>
      ${m.has("pedra") ? "" : `<g filter="${u(p, "sombra")}"><path d="M36 268 L42 250 L60 246 L74 254 L76 268Z" fill="#6f6157"/><path d="M42 250 L60 246 L66 252 L50 256Z" fill="#9a8a7d"/></g>`}
      ${m.has("leao") ? "" : leao(p, 330, 166, 0.85, { flip: true, dorme: true })}
      ${m.has("brilho") ? "" : `<g opacity=".9">${estrela(166, 176, 6)}${estrela(234, 168, 4)}${estrela(150, 196, 3)}</g>`}
      ${leao(p, 110, 236, 1.05, { juba: m.has("juba") ? "#e0a040" : "#7a4518" })}
      ${leao(p, 300, 238, 1.05, { flip: true, cauda: !m.has("cauda"), dorme: m.has("olho") })}
      ${pessoa(p, { x: 200, y: 244, s: 1.15, tunica: m.has("daniel") ? "#a8322a" : "#e8e0d0", manto: "#3d5fa8", veu: "#c9b48f", barba: true, bracos: "frente" })}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 8. Jonas e o grande peixe ----------
const JONAS: Cena = {
  id: "jonas",
  titulo: "Jonas e o grande peixe",
  emoji: "🐋",
  difs: [
    { id: "sol", x: 70, y: 46, r: 24, tam: "g", nome: "o sol" },
    { id: "nuvem", x: 196, y: 38, r: 26, tam: "g", nome: "a nuvem" },
    { id: "gaivota", x: 260, y: 56, r: 12, tam: "p", nome: "uma gaivota" },
    { id: "vela", x: 40, y: 104, r: 14, tam: "p", nome: "a vela do barco" },
    { id: "cupula", x: 352, y: 100, r: 13, tam: "p", nome: "a cúpula de Nínive" },
    { id: "esguicho", x: 130, y: 118, r: 18, tam: "g", nome: "o esguicho do peixe" },
    { id: "olho", x: 182, y: 170, r: 11, tam: "p", nome: "o olho do peixe" },
    { id: "barbatana", x: 128, y: 206, r: 14, tam: "p", nome: "a barbatana" },
    { id: "jonas", x: 302, y: 222, r: 18, tam: "g", nome: "a roupa de Jonas" },
    { id: "estrela", x: 250, y: 262, r: 12, tam: "p", nome: "a estrela-do-mar" },
    { id: "concha", x: 358, y: 266, r: 11, tam: "p", nome: "a concha" },
    { id: "palmeira", x: 372, y: 178, r: 22, tam: "g", nome: "a palmeira" },
  ],
  svg: (m, p) => `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa0d4"/><stop offset="1" stop-color="#f1dcb2"/></linearGradient>
        <linearGradient id="${p}mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8db8"/><stop offset="1" stop-color="#1a4a6e"/></linearGradient>
        <linearGradient id="${p}areia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8cf98"/><stop offset="1" stop-color="#c9a76c"/></linearGradient>
        <linearGradient id="${p}peixe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f6f8f"/><stop offset="1" stop-color="#2a3f56"/></linearGradient>
        <radialGradient id="${p}sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffd06a" stop-opacity="0"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${m.has("sol") ? "" : `<circle cx="70" cy="46" r="32" fill="${u(p, "sol")}"/><circle cx="70" cy="46" r="13" fill="#fff6d0"/>`}
      ${m.has("nuvem") ? "" : nuvem(196, 40, 0.9)}${nuvem(320, 30, 0.6)}
      ${passaro(232, 48)}${m.has("gaivota") ? "" : passaro(260, 56, 0.9)}
      <path d="M300 116 Q340 96 400 104 L400 126 L300 126Z" fill="#b59f7a"/>
      <g filter="${u(p, "grao")}"><rect x="318" y="100" width="22" height="18" fill="#d8c39b"/><rect x="342" y="104" width="22" height="14" fill="#cbb48a"/><rect x="366" y="98" width="18" height="20" fill="#e2d1ad"/>
        <path d="M344 104 A8 8 0 0 1 360 104Z" fill="${m.has("cupula") ? "#a9adb3" : "#c9922a"}"/></g>
      <rect y="120" width="${VW}" height="110" fill="${u(p, "mar")}"/>
      ${[132, 150, 172, 196, 218].map((y, i) => `<path d="M${-10 + i * 13} ${y} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.2"/>`).join("")}
      <g><path d="M28 118 L56 118 L52 124 L32 124Z" fill="#5a341a"/><rect x="41" y="94" width="1.6" height="24" fill="#3a2010"/>${m.has("vela") ? "" : `<path d="M42.6 96 L56 112 L42.6 112Z" fill="#f1ebe0"/>`}</g>
      ${m.has("esguicho") ? "" : `<g fill="#e9f6ff" opacity=".9"><path d="M134 146 Q128 128 120 116 Q132 124 134 112 Q138 124 148 116 Q140 128 136 146Z"/><circle cx="118" cy="112" r="3"/><circle cx="150" cy="112" r="3"/><circle cx="134" cy="104" r="3"/></g>`}
      <g filter="${u(p, "sombra")}">
        <path d="M60 176 Q70 140 140 146 Q196 150 204 178 Q196 204 140 206 Q84 208 60 176Z" fill="${u(p, "peixe")}"/>
        <path d="M70 186 Q120 206 196 188 Q170 204 130 204 Q90 202 70 186Z" fill="#c9d6de"/>
        ${[0, 1, 2, 3, 4].map((i) => `<path d="M${120 + i * 12} 192 v10" stroke="rgba(60,80,100,.5)" stroke-width="1"/>`).join("")}
        <path d="M62 176 Q36 156 28 146 Q34 172 30 200 Q40 188 62 180Z" fill="#3f5c78"/>
        ${m.has("barbatana") ? "" : `<path d="M118 196 Q122 214 138 220 Q132 204 132 194Z" fill="#3f5c78"/>`}
        <circle cx="182" cy="170" r="5.4" fill="#fff"/><circle cx="183" cy="170" r="3.4" fill="${m.has("olho") ? "#d4181b" : "#111"}"/>
        <path d="M196 184 Q186 188 176 186" stroke="#1d2d3e" stroke-width="1.4" fill="none"/>
      </g>
      <path d="M220 236 Q290 210 400 214 L400 280 L200 280Z" fill="${u(p, "areia")}" filter="${u(p, "grao")}"/>
      <path d="M210 238 Q290 214 400 218" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none"/>
      ${m.has("palmeira") ? "" : palmeira(374, 236, 0.85)}
      ${m.has("estrela") ? "" : `<path transform="translate(250 262) rotate(12)" d="M0 -8 L2.4 -2.4 L8 -2 L3.6 1.8 L5 8 L0 4.6 L-5 8 L-3.6 1.8 L-8 -2 L-2.4 -2.4Z" fill="#f08b2d"/>`}
      ${m.has("concha") ? "" : `<path d="M352 270 Q358 258 364 270Z" fill="#f4d0c4"/><path d="M355 270 L358 262 L361 270" stroke="#c99a8a" stroke-width=".8" fill="none"/>`}
      ${pessoa(p, { x: 302, y: 244, s: 1.1, tunica: m.has("jonas") ? "#3d8a5a" : "#b8a07a", manto: "#6a4a2a", cabelo: "#3a2416", barba: true, bracos: "cima" })}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`,
};

// ---------- 9. Travessia do Mar Vermelho ----------
const MARVERMELHO: Cena = {
  id: "marvermelho",
  titulo: "Travessia do Mar Vermelho",
  emoji: "🌊",
  difs: [
    { id: "sol", x: 200, y: 26, r: 18, tam: "g", nome: "o sol" },
    { id: "passaro", x: 190, y: 56, r: 12, tam: "p", nome: "um passarinho" },
    { id: "coluna", x: 209, y: 86, r: 24, tam: "g", nome: "a coluna de nuvem" },
    { id: "pessoa", x: 214, y: 138, r: 11, tam: "p", nome: "uma pessoa lá atrás" },
    { id: "peixe", x: 56, y: 120, r: 14, tam: "p", nome: "um peixe na parede de água" },
    { id: "tartaruga", x: 340, y: 160, r: 15, tam: "p", nome: "a tartaruga" },
    { id: "espuma", x: 320, y: 36, r: 22, tam: "g", nome: "a espuma da onda" },
    { id: "cajado", x: 220, y: 155, r: 18, tam: "g", nome: "o cajado de Moisés" },
    { id: "moises", x: 200, y: 222, r: 18, tam: "g", nome: "o manto de Moisés" },
    { id: "concha", x: 120, y: 262, r: 11, tam: "p", nome: "a concha" },
    { id: "carangueijo", x: 286, y: 258, r: 12, tam: "p", nome: "o caranguejo" },
    { id: "rocha", x: 152, y: 208, r: 14, tam: "g", nome: "a pedra no caminho" },
  ],
  svg: (m, p) => {
    const peixeEm = (x: number, y: number, cor: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="8" ry="4" fill="${cor}"/><path d="M7 0 L13 -4 L13 4Z" fill="${cor}"/><circle cx="-4" cy="-1" r="1" fill="#111"/></g>`;
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa5d6"/><stop offset="1" stop-color="#f1e1bd"/></linearGradient>
        <linearGradient id="${p}agua" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f3d66"/><stop offset=".75" stop-color="#2a76ad"/><stop offset="1" stop-color="#7fc3e6"/></linearGradient>
        <linearGradient id="${p}aguaD" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#0f3d66"/><stop offset=".75" stop-color="#2a76ad"/><stop offset="1" stop-color="#7fc3e6"/></linearGradient>
        <linearGradient id="${p}chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8bd88"/><stop offset="1" stop-color="#a88a5a"/></linearGradient>
        <radialGradient id="${p}sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffd06a" stop-opacity="0"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${m.has("sol") ? "" : `<circle cx="200" cy="26" r="24" fill="${u(p, "sol")}"/><circle cx="200" cy="26" r="9" fill="#fff6d0"/>`}
      ${passaro(180, 40)}${m.has("passaro") ? "" : passaro(190, 56, 0.85)}
      <path d="M180 130 L220 130 L330 280 L70 280Z" fill="${u(p, "chao")}" filter="${u(p, "grao")}"/>
      ${m.has("coluna") ? "" : `<g filter="${u(p, "suave")}" opacity=".85"><path d="M200 128 Q192 100 202 70 Q212 50 208 40 Q222 60 216 80 Q212 104 216 128Z" fill="#f4f1ea"/></g>`}
      <path d="M0 0 L0 280 L76 280 L176 132 L170 40 Q120 30 80 40 Q40 20 0 30Z" fill="${u(p, "agua")}"/>
      <path d="M400 0 L400 280 L324 280 L224 132 L230 40 Q280 30 320 40 Q360 20 400 30Z" fill="${u(p, "aguaD")}"/>
      <path d="M0 30 Q40 20 80 40 Q120 30 170 40" stroke="#e9f8ff" stroke-width="5" fill="none"/>
      <path d="M230 40 Q280 30 320 40 Q360 20 400 30" stroke="${m.has("espuma") ? "#2a76ad" : "#e9f8ff"}" stroke-width="5" fill="none"/>
      ${[[30, 70], [100, 60], [300, 70], [370, 50]].map(([x, y]) => `<path d="M${x} ${y} q8 -6 16 0" stroke="rgba(255,255,255,.35)" stroke-width="1.4" fill="none"/>`).join("")}
      ${m.has("peixe") ? "" : peixeEm(56, 120, "#f28c38")}${peixeEm(110, 180, "#f2cf3a", 0.9)}${peixeEm(300, 110, "#e2463d")}${peixeEm(350, 230, "#8b56c2", 0.9)}
      ${m.has("tartaruga") ? "" : `<g transform="translate(340 160)"><ellipse rx="11" ry="7" fill="#5a7a3a"/><path d="M-6 -3 h12 M-6 3 h12 M0 -7 v14" stroke="#3a5422" stroke-width="1"/><ellipse cx="-13" cy="0" rx="4" ry="3" fill="#7a9a5a"/><ellipse cx="-6" cy="8" rx="3" ry="2" fill="#7a9a5a"/><ellipse cx="6" cy="8" rx="3" ry="2" fill="#7a9a5a"/></g>`}
      ${[[192, 148, "#a8322a"], [214, 146, "#3d6fa8"], [204, 158, "#7a3a8a"]].filter(([x]) => !(m.has("pessoa") && x === 214)).map(([x, y, c]) => pessoa(p, { x: x as number, y: y as number, s: 0.34, tunica: c as string, manto: "#e2c78f", veu: "#efe3c8" })).join("")}
      ${m.has("rocha") ? "" : `<g filter="${u(p, "sombra")}"><path d="M138 216 L142 204 L156 200 L164 206 L166 216Z" fill="#8a7863"/></g>`}
      ${m.has("concha") ? "" : `<path d="M114 266 Q120 254 126 266Z" fill="#f4d0c4"/>`}
      ${m.has("carangueijo") ? "" : `<g transform="translate(286 260)"><ellipse rx="6" ry="4" fill="#d9481e"/><path d="M-6 -1 l-5 -4 M6 -1 l5 -4 M-4 3 l-4 3 M4 3 l4 3" stroke="#d9481e" stroke-width="1.6"/></g>`}
      ${pessoa(p, { x: 200, y: 252, s: 1.25, tunica: "#e8e0d0", manto: m.has("moises") ? "#2f7a4a" : "#a8322a", veu: "#c9b48f", barba: true, cabelo: "#d9d6cf", bracos: "cima", segura: m.has("cajado") ? "" : `<path d="M13 -54 L18 -98" stroke="#6b4426" stroke-width="2.4" stroke-linecap="round"/>` })}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

// ---------- 10. Zaqueu na figueira ----------
const ZAQUEU: Cena = {
  id: "zaqueu",
  titulo: "Zaqueu na figueira",
  emoji: "🌳",
  difs: [
    { id: "sol", x: 360, y: 36, r: 22, tam: "g", nome: "o sol" },
    { id: "nuvem", x: 250, y: 40, r: 26, tam: "g", nome: "a nuvem" },
    { id: "passaro", x: 300, y: 70, r: 12, tam: "p", nome: "um passarinho" },
    { id: "figos", x: 92, y: 96, r: 12, tam: "p", nome: "um figo" },
    { id: "zaqueu", x: 138, y: 100, r: 16, tam: "g", nome: "a roupa de Zaqueu" },
    { id: "bolsa", x: 168, y: 124, r: 11, tam: "p", nome: "a bolsa de moedas" },
    { id: "manto", x: 210, y: 215, r: 18, tam: "g", nome: "o manto de Jesus" },
    { id: "pessoa", x: 330, y: 222, r: 18, tam: "g", nome: "uma pessoa da multidão" },
    { id: "veu", x: 288, y: 198, r: 12, tam: "p", nome: "a cor do véu" },
    { id: "porta", x: 346, y: 158, r: 15, tam: "g", nome: "a porta da casa" },
    { id: "janela", x: 300, y: 128, r: 11, tam: "p", nome: "a janela" },
    { id: "palmeira", x: 30, y: 170, r: 22, tam: "g", nome: "a palmeira" },
  ],
  svg: (m, p) => {
    const figos = [[82, 92], [92, 96], [108, 86], [150, 84], [170, 96]].filter(([x]) => !(m.has("figos") && x === 92)).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#6b3b5f"/>`).join("");
    return `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
      ${defsBase(p, `
        <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ea2d6"/><stop offset="1" stop-color="#eadcbc"/></linearGradient>
        <linearGradient id="${p}chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4b680"/><stop offset="1" stop-color="#a7864f"/></linearGradient>
        <linearGradient id="${p}pedra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3cfa8"/><stop offset="1" stop-color="#b99d72"/></linearGradient>
        <radialGradient id="${p}copa" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7f9a4a"/><stop offset="1" stop-color="#3f5a26"/></radialGradient>
        <radialGradient id="${p}sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffd06a" stop-opacity="0"/></radialGradient>`)}
      <rect width="${VW}" height="${VH}" fill="${u(p, "ceu")}"/>
      ${m.has("sol") ? "" : `<circle cx="360" cy="36" r="30" fill="${u(p, "sol")}"/><circle cx="360" cy="36" r="12" fill="#fff6d0"/>`}
      ${m.has("nuvem") ? "" : nuvem(250, 42, 0.85)}${passaro(278, 62)}${m.has("passaro") ? "" : passaro(300, 70, 0.85)}
      <path d="M0 170 Q100 150 200 160 Q300 150 400 164 L400 280 L0 280Z" fill="${u(p, "chao")}" filter="${u(p, "grao")}"/>
      <g filter="${u(p, "grao")}">
        <rect x="270" y="104" width="120" height="70" fill="${u(p, "pedra")}"/>
        ${[114, 124, 134, 144, 154, 164].map((y) => `<path d="M270 ${y} h120" stroke="rgba(70,48,24,.2)" stroke-width=".7"/>`).join("")}
        <rect x="270" y="100" width="120" height="5" fill="#cdb48a"/>
        <rect x="292" y="120" width="16" height="16" rx="2" fill="#2e2015"/>${m.has("janela") ? `<rect x="292" y="120" width="16" height="16" rx="2" fill="#3d6fa8"/>` : ""}
        <path d="M334 174 L334 146 Q346 132 358 146 L358 174Z" fill="${m.has("porta") ? "#2c5c8c" : "#5a341a"}"/>
      </g>
      ${m.has("palmeira") ? "" : palmeira(30, 230, 0.95)}
      <g filter="${u(p, "sombra")}">
        <path d="M112 236 Q116 190 108 150 L124 150 Q126 190 132 236Z" fill="#6b4a2e"/>
        <path d="M114 160 Q90 140 76 120 M120 156 Q150 136 170 118 M116 150 Q118 120 128 104" stroke="#6b4a2e" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse cx="120" cy="92" rx="72" ry="40" fill="${u(p, "copa")}" filter="${u(p, "grao")}"/>
        <ellipse cx="80" cy="104" rx="30" ry="18" fill="#58743a"/><ellipse cx="168" cy="102" rx="30" ry="18" fill="#4f6c33"/><ellipse cx="124" cy="68" rx="34" ry="18" fill="#6f8a42"/>
        ${figos}
      </g>
      <path d="M118 120 Q140 118 160 116" stroke="#6b4a2e" stroke-width="6" stroke-linecap="round"/>
      ${pessoa(p, { x: 138, y: 118, s: 0.62, tunica: m.has("zaqueu") ? "#2f7a4a" : "#c9a24a", manto: "#7a3a2a", cabelo: "#2a1a10", barba: true, bracos: "abertos" })}
      ${m.has("bolsa") ? "" : `<g><path d="M168 116 V120" stroke="#4a2c14" stroke-width="1"/><path d="M162 128 Q162 120 168 120 Q174 120 174 128 Q168 132 162 128Z" fill="#8a5a2a"/><circle cx="168" cy="125" r="1.6" fill="#e0a94a"/></g>`}
      ${pessoa(p, { x: 210, y: 244, s: 1.15, tunica: "#f1ebe0", manto: m.has("manto") ? "#2f5f9a" : "#9b2c2c", cabelo: "#4a2e1a", barba: true, bracos: "cima" })}
      ${pessoa(p, { x: 288, y: 246, s: 1.05, tunica: "#3d6fa8", manto: "#e2c78f", veu: m.has("veu") ? "#a8322a" : "#efe3c8", bracos: "baixo" })}
      ${m.has("pessoa") ? "" : pessoa(p, { x: 330, y: 250, s: 1.1, tunica: "#7a5a3a", manto: "#4a6a3a", cabelo: "#2a1a10", barba: true, bracos: "frente" })}
      <rect width="${VW}" height="${VH}" fill="${u(p, "vinheta")}"/>
    </svg>`;
  },
};

export const CENAS: Cena[] = [ARCA, RUAS, GALILEIA, JERICO, BELEM, DAVI, DANIEL, JONAS, MARVERMELHO, ZAQUEU];
