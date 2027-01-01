// Jogo dos 7 erros: duas imagens iguais, menos 7 detalhes. Toque onde estiver diferente e o erro é circulado.
// Feito em DOM + SVG puro (sem dependências), igual ao Tabuleiro, para rodar leve no celular.
import { CENAS, VH, VW, type Cena, type Diferenca } from "./cenas";
import { botaoOuvir, pararFala, textoDoCartao } from "../falar";

export type SomErros = "certo" | "errado" | "dica" | "vitoria" | "derrota" | "clique" | "tique";
export type OpcoesErros = { som?: (s: SomErros) => void };

type Nivel = "facil" | "medio" | "dificil";
const NIVEIS: Record<Nivel, { nome: string; tempo: number; dicas: number; multa: number; folga: number; prefere: "g" | "p" | null }> = {
  facil: { nome: "Fácil", tempo: 180, dicas: 3, multa: 0, folga: 1.35, prefere: "g" },
  medio: { nome: "Médio", tempo: 120, dicas: 1, multa: 3, folga: 1.2, prefere: null },
  dificil: { nome: "Difícil", tempo: 75, dicas: 0, multa: 5, folga: 1.05, prefere: "p" },
};
const TOTAL = 7;

const CSS = `
.se{--se-ouro:#e0a94a;position:relative;font-family:Inter,system-ui,sans-serif;color:#fff8ea;user-select:none;-webkit-user-select:none}
.se *{box-sizing:border-box}
.se-topo{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.se-tempo{flex:1;min-width:0;position:relative;height:38px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);overflow:hidden}
.se-barra{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#6f9a2e,#a8c94a);transition:width .25s linear}
.se-barra.pouco{background:linear-gradient(90deg,#c2412f,#ff7a5a)}
.se-tempo b{position:relative;display:flex;height:100%;align-items:center;justify-content:center;gap:6px;font-weight:900;font-size:15px;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.se-cont{height:38px;padding:0 12px;border-radius:999px;display:flex;align-items:center;gap:6px;font-weight:900;font-size:15px;background:rgba(224,169,74,.18);border:1px solid rgba(224,169,74,.5);color:#ffe3a6;white-space:nowrap}
.se-dica{height:38px;min-width:38px;padding:0 10px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font:800 14px Inter,system-ui,sans-serif;display:flex;align-items:center;gap:4px;cursor:pointer}
.se-dica[disabled]{opacity:.35}
.se-quadro{position:relative;width:100%;aspect-ratio:${VW}/${VH};border-radius:18px;overflow:hidden;box-shadow:0 14px 30px -12px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.12);touch-action:manipulation;cursor:crosshair}
.se-quadro svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.se-legenda{display:flex;align-items:center;gap:6px;margin:8px 2px 4px;font-size:11px;font-weight:900;letter-spacing:.1em;color:#ffe3a6}
.se-legenda i{width:7px;height:7px;border-radius:50%;background:currentColor;display:inline-block}
.se-ok{animation:se-pop .35s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:center}
@keyframes se-pop{from{transform:scale(0)}to{transform:scale(1)}}
.se-circ{fill:none;stroke:#ff3b30;stroke-width:3.6;stroke-linecap:round;animation:se-risca .45s ease-out both}
.se-circ-b{fill:none;stroke:#fff;stroke-width:6.5;opacity:.85;animation:se-risca .45s ease-out both}
.se-circ.falta{stroke:#ffd24a;stroke-width:1.8;stroke-dasharray:5 4;animation:none}
@keyframes se-risca{from{stroke-dashoffset:var(--c)}to{stroke-dashoffset:0}}
.se-x{transform-box:view-box;stroke:#ff3b30;stroke-width:4;stroke-linecap:round;animation:se-some .7s ease-out forwards}
@keyframes se-some{0%{opacity:0;transform:scale(.4)}25%{opacity:1;transform:scale(1.1)}70%{opacity:1}100%{opacity:0}}
.se-pista{fill:rgba(255,226,120,.25);stroke:#ffe27a;stroke-width:2.5;stroke-dasharray:5 4;animation:se-pisca 1s ease-in-out 3}
@keyframes se-pisca{0%,100%{opacity:.2}50%{opacity:1}}
.se-multa{position:absolute;z-index:3;font:900 16px Inter,system-ui,sans-serif;color:#ff6b5a;text-shadow:0 2px 6px rgba(0,0,0,.7);pointer-events:none;animation:se-sobe .9s ease-out forwards}
@keyframes se-sobe{from{opacity:1;transform:translate(-50%,-50%)}to{opacity:0;transform:translate(-50%,-160%)}}
.se-fundo{position:fixed;inset:0;z-index:60;background:rgba(10,6,3,.84);display:flex;align-items:center;justify-content:center;padding:14px}
.se-ouvir{position:sticky;top:0;float:right;margin:-6px -6px 0 6px;z-index:2;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.14);color:#fff;font:800 13px Inter,system-ui,sans-serif;cursor:pointer}
.se-card{width:100%;max-width:400px;max-height:90svh;overflow-y:auto;border-radius:26px;background:linear-gradient(170deg,#3a2716,#1d1309);border:1px solid rgba(224,169,74,.45);box-shadow:0 30px 60px rgba(0,0,0,.6);padding:18px;text-align:center;animation:se-entra .28s ease-out}
@keyframes se-entra{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
.se-card h2{margin:4px 0 6px;font-size:22px;font-weight:900;line-height:1.15}
.se-card p{margin:6px 0;font-size:14px;line-height:1.45;color:rgba(255,248,234,.85)}
.se-kicker{font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:var(--se-ouro)}
.se-h3{margin:14px 0 8px;font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:var(--se-ouro);text-align:left}
.se-cenas{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.se-cena{position:relative;border:2px solid rgba(255,255,255,.14);border-radius:14px;overflow:hidden;padding:0;background:#000;cursor:pointer;aspect-ratio:${VW}/${VH}}
.se-cena svg{width:100%;height:100%;display:block}
.se-cena span{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 5px;background:linear-gradient(transparent,rgba(0,0,0,.8));font:800 11px Inter,system-ui,sans-serif;color:#fff}
.se-cena.on{border-color:var(--se-ouro);box-shadow:0 0 0 2px rgba(224,169,74,.4)}
.se-sorte{grid-column:1/-1;min-height:42px;border-radius:14px;border:2px dashed rgba(255,255,255,.2);background:rgba(255,255,255,.05);color:#fff;font:800 13px Inter,system-ui,sans-serif;cursor:pointer}
.se-sorte.on{border-color:var(--se-ouro);border-style:solid;background:rgba(224,169,74,.15)}
.se-niveis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.se-nivel{border:2px solid rgba(255,255,255,.14);border-radius:14px;background:rgba(255,255,255,.06);color:#fff;padding:9px 4px;cursor:pointer;font:800 14px Inter,system-ui,sans-serif}
.se-nivel small{display:block;margin-top:2px;font-size:11px;font-weight:700;color:rgba(255,248,234,.65)}
.se-nivel.on{border-color:var(--se-ouro);background:rgba(224,169,74,.2)}
.se-btn{display:flex;width:100%;min-height:52px;align-items:center;justify-content:center;margin-top:14px;border:0;border-radius:999px;background:#7e9a2e;color:#fff;font:900 17px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 20px -8px rgba(0,0,0,.6)}
.se-btn.sec{margin-top:8px;background:rgba(255,255,255,.1);font-size:15px}
.se-estrelas{font-size:34px;letter-spacing:4px;margin:4px 0}
.se-lista{text-align:left;margin:8px 0 0;padding:0;list-style:none}
.se-lista li{display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:14px;background:rgba(255,255,255,.06);margin-top:6px;font-size:13.5px;line-height:1.4}
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", html = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}
function embaralhar<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}
const mmss = (s: number) => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
const NS = "http://www.w3.org/2000/svg";

export function montarSeteErros(raiz: HTMLElement, opcoes: OpcoesErros = {}): () => void {
  const som = (s: SomErros) => { try { opcoes.som?.(s); } catch { /* sem som */ } };
  let vivo = true;
  let cena: Cena = CENAS[0]!;
  let escolhaCena: string = "sorte";
  let nivel: Nivel = "facil";
  let alvo: Diferenca[] = [];
  let achados = new Set<string>();
  let restante = 0;
  let ultimo = 0;
  let rodando = false;
  let dicas = 0;
  let travaErro = 0;
  let ultimoTique = -1;
  let timer = 0;
  let modal: HTMLElement | null = null;
  const marcas = new Map<string, SVGGElement>();

  const se = el("div", "se");
  const estilo = el("style");
  estilo.textContent = CSS;
  const topo = el("div", "se-topo");
  const tempo = el("div", "se-tempo");
  const barra = el("div", "se-barra");
  const tempoTxt = el("b", "", "⏱ 0:00");
  tempo.append(barra, tempoTxt);
  const cont = el("div", "se-cont", "🔍 0/7");
  const dicaBtn = el("button", "se-dica", "💡 0");
  dicaBtn.type = "button";
  dicaBtn.setAttribute("aria-label", "Dica");
  const misturaBtn = el("button", "se-dica", "🔀");
  misturaBtn.type = "button";
  misturaBtn.setAttribute("aria-label", "Embaralhar os erros");
  misturaBtn.title = "Embaralhar: novos 7 erros na mesma cena";
  topo.append(tempo, cont, dicaBtn, misturaBtn);
  const q1 = el("div", "se-quadro");
  const q2 = el("div", "se-quadro");
  // as legendas ficam fora das imagens, para não tampar nenhum pedaço do cenário
  const leg1 = el("div", "se-legenda", "<i></i>ORIGINAL");
  const leg2 = el("div", "se-legenda", "<i></i>ACHE OS 7 ERROS AQUI OU NA DE CIMA");
  se.append(estilo, topo, leg1, q1, leg2, q2);
  raiz.append(se);

  const camada = (q: HTMLElement) => q.querySelector<SVGSVGElement>("svg.se-camada")!;
  function desenharCena() {
    const muda = new Set(alvo.map((d) => d.id));
    marcas.clear();
    q1.innerHTML = `${cena.svg(new Set(), "a_")}<svg class="se-camada" viewBox="0 0 ${VW} ${VH}"></svg>`;
    q2.innerHTML = `${cena.svg(muda, "b_")}<svg class="se-camada" viewBox="0 0 ${VW} ${VH}"></svg>`;
  }

  function atualizarTopo() {
    const total = NIVEIS[nivel].tempo;
    barra.style.width = `${Math.max(0, (restante / total) * 100)}%`;
    barra.classList.toggle("pouco", restante <= 15);
    tempoTxt.textContent = `⏱ ${mmss(restante)}`;
    cont.textContent = `🔍 ${achados.size}/${TOTAL}`;
    dicaBtn.textContent = `💡 ${dicas}`;
    dicaBtn.disabled = !rodando || dicas <= 0;
    misturaBtn.disabled = !!modal;
  }

  // Acerto: um selinho verde pequeno com ✓, só na imagem que a pessoa tocou, na beirada do erro (não tampa o cenário)
  function marcaAcerto(q: HTMLElement, d: Diferenca) {
    marcas.get(d.id)?.remove();
    const s = camada(q);
    const k = Math.min(d.r, 16) * 0.72;
    let x = d.x + k, y = d.y - k;
    x = Math.max(9, Math.min(VW - 9, x));
    y = Math.max(9, Math.min(VH - 9, y));
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<g class="se-ok"><circle cx="${x}" cy="${y}" r="8" fill="#2fa84f" stroke="#fff" stroke-width="2"/><path d="M${x - 3.6} ${y + 0.2} L${x - 1} ${y + 2.8} L${x + 3.8} ${y - 2.6}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    s.append(g);
    marcas.set(d.id, g);
  }
  // Fim do tempo: mostra onde estavam os que faltaram (contorno fino), só na imagem de baixo
  function marcaFalta(d: Diferenca) {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<circle class="se-circ falta" cx="${d.x}" cy="${d.y}" r="${d.r + 2}"/>`;
    camada(q2).append(g);
  }

  function marcaErro(q: HTMLElement, x: number, y: number, ev: { clientX: number; clientY: number }) {
    const s = camada(q);
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<path class="se-x" style="transform-origin:${x}px ${y}px" d="M${x - 9} ${y - 9} L${x + 9} ${y + 9} M${x + 9} ${y - 9} L${x - 9} ${y + 9}"/>`;
    s.append(g);
    setTimeout(() => g.remove(), 800);
    const multa = NIVEIS[nivel].multa;
    if (multa > 0) {
      const r = q.getBoundingClientRect();
      const m = el("div", "se-multa", `−${multa}s`);
      m.style.left = `${ev.clientX - r.left}px`;
      m.style.top = `${ev.clientY - r.top}px`;
      q.append(m);
      setTimeout(() => m.remove(), 950);
    }
  }

  function toque(q: HTMLElement, ev: PointerEvent) {
    if (!rodando || modal) return;
    const r = q.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * VW;
    const y = ((ev.clientY - r.top) / r.height) * VH;
    const folga = NIVEIS[nivel].folga;
    let melhor: Diferenca | null = null;
    let md = Infinity;
    for (const d of alvo) {
      if (achados.has(d.id)) continue;
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist <= d.r * folga + 4 && dist < md) { md = dist; melhor = d; }
    }
    // tocar num erro já marcado desmarca (sem multa)
    let marcado: Diferenca | null = null;
    let mm = Infinity;
    for (const d of alvo) {
      if (!achados.has(d.id)) continue;
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist <= d.r * folga + 4 && dist < mm) { mm = dist; marcado = d; }
    }
    if (marcado && mm <= md) {
      achados.delete(marcado.id);
      marcas.get(marcado.id)?.remove();
      marcas.delete(marcado.id);
      som("clique");
      atualizarTopo();
      return;
    }
    if (melhor) {
      achados.add(melhor.id);
      // a marca fica sempre só na imagem de baixo, mesmo tocando na de cima
      marcaAcerto(q2, melhor);
      som("certo");
      try { navigator.vibrate?.(30); } catch { /* sem vibração */ }
      atualizarTopo();
      if (achados.size >= TOTAL) fim(true);
      return;
    }
    const agora = performance.now();
    if (agora - travaErro < 350) return;
    travaErro = agora;
    marcaErro(q, x, y, ev);
    som("errado");
    restante = Math.max(0, restante - NIVEIS[nivel].multa);
    atualizarTopo();
    if (restante <= 0) fim(false);
  }
  q1.addEventListener("pointerdown", (e) => toque(q1, e));
  q2.addEventListener("pointerdown", (e) => toque(q2, e));

  misturaBtn.onclick = () => {
    if (modal) return;
    som("clique");
    comecar(true);
  };

  dicaBtn.onclick = () => {
    if (!rodando || dicas <= 0) return;
    const falta = alvo.filter((d) => !achados.has(d.id));
    const d = falta[Math.floor(Math.random() * falta.length)];
    if (!d) return;
    dicas -= 1;
    som("dica");
    const s = camada(q2);
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<circle class="se-pista" cx="${d.x}" cy="${d.y}" r="${d.r + 10}"/>`;
    s.append(g);
    setTimeout(() => g.remove(), 3100);
    atualizarTopo();
  };

  function tick() {
    if (!vivo) return;
    const agora = performance.now();
    if (document.hidden) { ultimo = agora; return; }
    if (rodando) {
      restante -= (agora - ultimo) / 1000;
      const s = Math.ceil(restante);
      if (s <= 10 && s > 0 && s !== ultimoTique) { ultimoTique = s; som("tique"); }
      if (restante <= 0) { restante = 0; atualizarTopo(); fim(false); }
      else atualizarTopo();
    }
    ultimo = agora;
  }

  function onHide() {
    // sai do app: o relógio para e volta quando a pessoa retorna
    ultimo = performance.now();
  }

  function abrir(conteudo: HTMLElement) {
    fechar();
    const f = el("div", "se-fundo");
    const c = el("div", "se-card");
    c.append(conteudo);
    // botão para ouvir a mensagem (menos na tela de escolher cenário e nível)
    if (!conteudo.querySelector(".se-cenas")) {
      const ouvir = botaoOuvir(() => textoDoCartao(c, ".se-btn,.se-ouvir"), "se-ouvir");
      if (ouvir) c.prepend(ouvir);
    }
    f.append(c);
    document.body.append(f);
    modal = f;
  }
  function fechar() {
    pararFala();
    modal?.remove();
    modal = null;
  }

  // Distância mínima entre dois erros: as marcas (círculo de toque e selinho verde) nunca se encostam
  const afastamento = (a: Diferenca, b: Diferenca, k: number) => (a.r + b.r) * 1.35 + 26 * k;
  const longe = (d: Diferenca, esc: Diferenca[], k: number) => esc.every((o) => Math.hypot(o.x - d.x, o.y - d.y) >= afastamento(o, d, k));

  function escolherDiferencas(evitar: Set<string> = new Set()) {
    const pref = NIVEIS[nivel].prefere;
    // fácil: 5 grandes + 2 pequenas; difícil: 5 pequenas + 2 grandes; médio: mistura
    for (const k of [1, 0.8, 0.6, 0.4, 0.2]) {
      for (let t = 0; t < 60; t++) {
        const mix = embaralhar(cena.difs);
        // as que não saíram na rodada anterior vêm primeiro (embaralhar troca o máximo possível)
        const todas = t < 30 ? [...mix.filter((d) => !evitar.has(d.id)), ...mix.filter((d) => evitar.has(d.id))] : mix;
        const esc: Diferenca[] = [];
        if (pref) for (const d of todas) if (esc.length < 5 && d.tam === pref && longe(d, esc, k)) esc.push(d);
        for (const d of todas) if (esc.length < TOTAL && !esc.includes(d) && (!pref || d.tam !== pref) && longe(d, esc, k)) esc.push(d);
        for (const d of todas) if (esc.length < TOTAL && !esc.includes(d) && longe(d, esc, k)) esc.push(d);
        if (esc.length >= TOTAL) { alvo = embaralhar(esc); return; }
      }
    }
    alvo = embaralhar(cena.difs).slice(0, TOTAL);
  }

  function comecar(mesmaCena = false) {
    const antes = new Set(alvo.map((d) => d.id));
    if (!mesmaCena) cena = escolhaCena === "sorte" ? CENAS[Math.floor(Math.random() * CENAS.length)]! : CENAS.find((c) => c.id === escolhaCena) ?? CENAS[0]!;
    escolherDiferencas(mesmaCena ? antes : new Set());
    achados = new Set();
    restante = NIVEIS[nivel].tempo;
    dicas = NIVEIS[nivel].dicas;
    ultimoTique = -1;
    desenharCena();
    fechar();
    ultimo = performance.now();
    rodando = true;
    atualizarTopo();
  }

  function fim(ganhou: boolean) {
    if (!rodando) return;
    rodando = false;
    atualizarTopo();
    if (!ganhou) for (const d of alvo) if (!achados.has(d.id)) marcaFalta(d);
    som(ganhou ? "vitoria" : "derrota");
    const total = NIVEIS[nivel].tempo;
    const usado = Math.round(total - restante);
    const estrelas = !ganhou ? 0 : restante / total >= 0.5 ? 3 : restante / total >= 0.25 ? 2 : 1;
    setTimeout(() => {
      if (!vivo) return;
      const c = el("div");
      const faltam = alvo.filter((d) => !achados.has(d.id));
      c.innerHTML = ganhou
        ? `<div class="se-kicker">${cena.titulo} · ${NIVEIS[nivel].nome}</div><h2>${estrelas === 3 ? "Parabéns! Você achou os 7 erros!" : estrelas === 2 ? "Muito bem, achou os 7 erros!" : "Achou os 7, mas no limite do tempo!"}</h2>
           <div class="se-estrelas">${"⭐".repeat(estrelas)}${"☆".repeat(3 - estrelas)}</div>
           <p>Tempo: <b>${mmss(usado)}</b> de ${mmss(total)}</p>
           <p style="color:#ffe3a6">"Busquem, e encontrarão." Mateus 7:7</p>`
        : `<div class="se-kicker">${cena.titulo} · ${NIVEIS[nivel].nome}</div><h2>${achados.size >= 5 ? "Quase! O tempo acabou" : "Não foi dessa vez"}</h2>
           <p>O tempo acabou e você achou <b>${achados.size} de 7</b>. ${achados.size >= 5 ? "Faltou pouco!" : "Olhe com calma e tente de novo, ou comece pelo nível Fácil."}</p><p>Os que faltaram estão marcados em amarelo na imagem de baixo:</p>
           <ul class="se-lista">${faltam.map((d) => `<li>🟡 ${d.nome}</li>`).join("")}</ul>`;
      const de = el("button", "se-btn", "🔀 Embaralhar: novos 7 erros");
      de.type = "button";
      de.onclick = () => { som("clique"); comecar(true); };
      const outro = el("button", "se-btn sec", ganhou ? "Outro cenário ou nível" : "Ver a imagem / mudar o nível");
      outro.type = "button";
      outro.onclick = () => { som("clique"); if (ganhou) telaConfig(); else fechar(); };
      c.append(de, outro);
      abrir(c);
      if (!ganhou) {
        // depois de olhar as respostas, um botão volta para o menu
        outro.onclick = () => { som("clique"); fechar(); mostrarVoltar(); };
      }
    }, ganhou ? 650 : 900);
  }

  function mostrarVoltar() {
    const c = el("div");
    c.innerHTML = `<p style="margin:0">Veja nas imagens onde estavam os erros que faltaram.</p>`;
    const b = el("button", "se-btn", "Escolher cenário e nível");
    b.type = "button";
    b.onclick = () => { som("clique"); telaConfig(); };
    c.append(b);
    setTimeout(() => { if (vivo && !rodando && !modal) abrir(c); }, 3500);
  }

  function telaRegras(voltar: () => void) {
    const c = el("div");
    c.innerHTML = `<div class="se-kicker">Como jogar</div><h2>Jogo dos 7 erros</h2>
      <ul class="se-lista">
        <li>🖼️ <span>As duas imagens são iguais, menos em <b>7 detalhes</b>. A de cima é a original.</span></li>
        <li>👆 <span>Toque no lugar diferente (em qualquer uma das imagens). Acertou: aparece um <b style="color:#5fd07a">✓ verde</b> pequeno do lado do erro, na imagem de baixo.</span></li>
        <li>🔀 <span><b>Embaralhar</b> troca os 7 erros da mesma cena e começa de novo.</span></li>
        <li>⏱️ <span>Ache tudo antes do tempo acabar. <b>Fácil</b> 3 minutos, <b>Médio</b> 2 minutos, <b>Difícil</b> 1 minuto e 15.</span></li>
        <li>❌ <span>Toque errado: no Médio perde 3 segundos e no Difícil perde 5.</span></li>
        <li>💡 <span>Dicas: 3 no Fácil e 1 no Médio. A dica pisca em volta de um erro.</span></li>
        <li>⭐ <span>Quanto mais tempo sobrar, mais estrelas você ganha.</span></li>
      </ul>`;
    const b = el("button", "se-btn", "Entendi!");
    b.type = "button";
    b.onclick = () => { som("clique"); voltar(); };
    c.append(b);
    abrir(c);
  }

  function telaConfig() {
    rodando = false;
    const c = el("div");
    c.innerHTML = `<div style="font-size:44px">🔍</div><div class="se-kicker">Jogo dos 7 erros</div><h2>Ache as diferenças</h2>
      <p>Cenas da Bíblia com 7 detalhes diferentes. Ache todos antes do tempo acabar!</p>
      <div class="se-h3">Cenário</div>`;
    const grade = el("div", "se-cenas");
    const pintar = () => grade.querySelectorAll<HTMLElement>("[data-c]").forEach((b) => b.classList.toggle("on", b.dataset["c"] === escolhaCena));
    CENAS.forEach((cn) => {
      const b = el("button", "se-cena", `${cn.svg(new Set(), `m_${cn.id}_`)}<span>${cn.emoji} ${cn.titulo}</span>`);
      b.type = "button";
      b.dataset["c"] = cn.id;
      b.onclick = () => { escolhaCena = cn.id; som("clique"); pintar(); };
      grade.append(b);
    });
    const sorte = el("button", "se-sorte", "🎲 Sortear um cenário");
    sorte.type = "button";
    sorte.dataset["c"] = "sorte";
    sorte.onclick = () => { escolhaCena = "sorte"; som("clique"); pintar(); };
    grade.append(sorte);
    pintar();
    const h3 = el("div", "se-h3", "Nível");
    const niveis = el("div", "se-niveis");
    (Object.keys(NIVEIS) as Nivel[]).forEach((k) => {
      const b = el("button", `se-nivel${k === nivel ? " on" : ""}`, `${NIVEIS[k].nome}<small>${mmss(NIVEIS[k].tempo)} min</small>`);
      b.type = "button";
      b.onclick = () => {
        nivel = k;
        som("clique");
        niveis.querySelectorAll("button").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
      };
      niveis.append(b);
    });
    const ir = el("button", "se-btn", "▶ Começar");
    ir.type = "button";
    ir.onclick = () => { som("clique"); comecar(); };
    const regras = el("button", "se-btn sec", "Como jogar");
    regras.type = "button";
    regras.onclick = () => { som("clique"); telaRegras(() => telaConfig()); };
    c.append(grade, h3, niveis, ir, regras);
    abrir(c);
  }

  // imagem de fundo enquanto escolhe
  alvo = [];
  desenharCena();
  restante = NIVEIS[nivel].tempo;
  atualizarTopo();
  telaConfig();
  timer = window.setInterval(tick, 200);
  document.addEventListener("visibilitychange", onHide);

  return () => {
    vivo = false;
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onHide);
    fechar();
    se.remove();
  };
}
