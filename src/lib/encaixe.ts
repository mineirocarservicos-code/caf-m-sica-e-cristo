// Rola a página para a pista e os botões dos jogos ficarem inteiros na tela do celular.
// Não muda tamanho de nada: só a rolagem.
// Em muitos Android (tela "de ponta a ponta") a barra de navegação do sistema fica POR CIMA
// do fim da página, sem o navegador avisar; por isso deixamos uma folga embaixo nesses aparelhos.
function folgaDeBaixo(): number {
  let seguro = 0;
  try {
    const sonda = document.createElement("div");
    sonda.style.cssText = "position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none";
    document.body.append(sonda);
    seguro = sonda.getBoundingClientRect().height;
    sonda.remove();
  } catch { /* sem suporte */ }
  const altura = window.visualViewport?.height ?? window.innerHeight;
  const android = /Android/i.test(navigator.userAgent);
  // a página ocupa a tela toda (sem barra do navegador embaixo): a barra do Android pode estar por cima
  const ponta = android && window.screen && altura >= window.screen.height - 40;
  return Math.max(seguro, ponta ? 52 : 0) + 10;
}

const TOPO = 64; // altura do cabeçalho fixo do site

export function encaixarNaTela(el: HTMLElement | null, suave = false): void {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const altura = window.visualViewport?.height ?? window.innerHeight;
  const limite = altura - folgaDeBaixo();
  let delta = r.bottom - limite; // quanto falta para o fim (botões) aparecer
  if (delta < 0) {
    // já cabe; se estiver escondido por cima, desce só até o topo aparecer
    if (r.top < TOPO) delta = r.top - TOPO;
    else return;
  }
  window.scrollBy({ top: delta, behavior: suave ? "smooth" : "auto" });
}

/** Encaixa ao abrir (de novo um pouco depois, porque o site restaura a rolagem ao trocar de página) e ao girar a tela. */
export function encaixeAutomatico(el: () => HTMLElement | null): () => void {
  const ts = [250, 800].map((ms) => window.setTimeout(() => encaixarNaTela(el()), ms));
  const giro = () => window.setTimeout(() => encaixarNaTela(el()), 300);
  window.addEventListener("orientationchange", giro);
  return () => {
    ts.forEach((t) => window.clearTimeout(t));
    window.removeEventListener("orientationchange", giro);
  };
}
