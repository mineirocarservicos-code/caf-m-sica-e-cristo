// Tira prints do site de verdade, no tamanho de celular, para montar o carrossel.
import { chromium } from "playwright";
import fs from "node:fs";
const BASE = "https://cafemusicaecristo.com.br";
const paginas = { inicio: "/", musicas: "/musicas", devocional: "/devocional-do-dia", versiculo: "/versiculo-do-dia", criar: "/criar", jogos: "/jogos" };
fs.mkdirSync("work/carrossel", { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
for (const [nome, caminho] of Object.entries(paginas)) {
  const p = await ctx.newPage();
  try {
    await p.goto(BASE + caminho, { waitUntil: "networkidle", timeout: 60000 });
  } catch (e) { console.log("demorou:", nome); }
  await p.waitForTimeout(3500);
  // fecha avisos/pop-ups que possam cobrir a tela
  for (const t of ["Fechar", "Agora não", "Depois", "Aceitar", "OK", "Entendi"]) {
    const bt = p.getByRole("button", { name: t }).first();
    if (await bt.isVisible().catch(() => false)) await bt.click().catch(() => {});
  }
  await p.keyboard.press("Escape").catch(() => {});
  await p.waitForTimeout(800);
  await p.screenshot({ path: `work/carrossel/${nome}.png` });
  console.log("print", nome);
  await p.close();
}
await b.close();
