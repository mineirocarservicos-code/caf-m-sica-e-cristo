// Leitura em voz alta das mensagens dos jogos, com a voz do próprio aparelho (Web Speech API, grátis).

export function podeFalar(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

// "Mateus 7:7" vira "Mateus capítulo 7, versículo 7"; "1 João 4:7" vira "Primeira de João..."
export function textoFalado(t: string): string {
  const ordinal: Record<string, string> = { "1": "Primeira de", "2": "Segunda de", "3": "Terceira de" };
  return t
    .replace(/\b([123]) (Samuel|Reis|Crônicas|Coríntios|Tessalonicenses|Timóteo|Pedro|João)\b/g, (_, n: string, l: string) => `${ordinal[n]} ${l}`)
    .replace(/(\d+):(\d+)/g, "capítulo $1, versículo $2")
    .replace(/[“”"]/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

let vozEscolhida: SpeechSynthesisVoice | null = null;
function voz(): SpeechSynthesisVoice | null {
  if (!podeFalar()) return null;
  if (vozEscolhida) return vozEscolhida;
  const vs = window.speechSynthesis.getVoices();
  const pt = vs.filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith("pt-br"));
  const outras = vs.filter((v) => v.lang?.toLowerCase().startsWith("pt"));
  const lista = pt.length ? pt : outras;
  // vozes mais naturais primeiro, quando existirem
  vozEscolhida = lista.find((v) => /natural|neural|google|luciana|francisca|thalita|antonio/i.test(v.name)) ?? lista[0] ?? null;
  return vozEscolhida;
}
if (podeFalar()) {
  try { window.speechSynthesis.onvoiceschanged = () => { vozEscolhida = null; }; } catch { /* ignora */ }
}

/** Lê o texto em voz alta (para o que estiver tocando antes). Chama `fim` quando termina. */
export function falar(texto: string, fim?: () => void): void {
  if (!podeFalar()) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(textoFalado(texto));
  u.lang = "pt-BR";
  const v = voz();
  if (v) u.voice = v;
  u.rate = 0.95;
  u.pitch = 1;
  u.onend = () => fim?.();
  u.onerror = () => fim?.();
  s.speak(u);
}

export function pararFala(): void {
  if (podeFalar()) window.speechSynthesis.cancel();
}

/** Botão "Ouvir" para as telas feitas sem React (Tabuleiro, 7 erros). */
export function botaoOuvir(texto: () => string, classe = ""): HTMLButtonElement | null {
  if (!podeFalar()) return null;
  const b = document.createElement("button");
  b.type = "button";
  b.className = classe;
  b.setAttribute("aria-label", "Ouvir a mensagem");
  const pintar = (tocando: boolean) => { b.textContent = tocando ? "⏹ Parar" : "🔊 Ouvir"; };
  let tocando = false;
  pintar(false);
  b.onclick = (e) => {
    e.stopPropagation();
    if (tocando) { pararFala(); tocando = false; pintar(false); return; }
    tocando = true;
    pintar(true);
    falar(texto(), () => { tocando = false; pintar(false); });
  };
  return b;
}

/** Junta o texto visível de um cartão (títulos, frases e opções), sem os botões de ação. */
export function textoDoCartao(card: HTMLElement, ignorar: string): string {
  const partes: string[] = [];
  const andar = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const t = (n.textContent ?? "").trim();
      if (t) partes.push(t);
      return;
    }
    if (!(n instanceof HTMLElement)) return;
    if (n.matches(ignorar) || n.matches("style,script,svg,input")) return;
    const bloco = getComputedStyle(n).display !== "inline";
    const antes = partes.length;
    n.childNodes.forEach(andar);
    // separa os blocos (título, frase, opção) com pausa na leitura
    if (bloco && partes.length > antes) {
      const ult = partes[partes.length - 1]!;
      if (!/[.!?:]$/.test(ult)) partes[partes.length - 1] = ult + ".";
    }
  };
  andar(card);
  return partes.join(" ").replace(/\s+([.,!?])/g, "$1");
}
