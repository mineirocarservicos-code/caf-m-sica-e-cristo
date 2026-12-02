// Teste do "Compartilhar no Status": abre uma música no celular, toca em compartilhar,
// arrasta o trecho e confere se o vídeo fica pronto. Prints em prints/compartilhar_*.jpg.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:8080";
fs.mkdirSync("prints", { recursive: true });

// áudio de teste (40 s), usado no lugar do arquivo real (no teste não há chave do banco)
function wav() {
  const sr = 44100, n = sr * 40, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { const s = Math.round(Math.sin((i / sr) * 2 * Math.PI * 330) * 6000); b.writeInt16LE(s, 44 + i * 4); b.writeInt16LE(s, 46 + i * 4); }
  return b;
}
const audio = wav();
const log = [];
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: "pt-BR" });
const page = await ctx.newPage();
page.on("console", (m) => { if (m.type() === "error") log.push("console: " + m.text().slice(0, 200)); });
page.on("pageerror", (e) => log.push("PAGEERROR " + String(e).slice(0, 300)));
await page.route("**/f/audio/**", (r) => r.fulfill({ status: 200, contentType: "audio/wav", body: audio }));
try {
  // cabeçalho, rodapé e menu do celular
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 45000 });
  await page.screenshot({ path: "prints/menu_0_inicio.jpg", type: "jpeg", quality: 75 });
  await page.locator('header button[aria-label="Abrir menu"]').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "prints/menu_1_aberto.jpg", type: "jpeg", quality: 75 });
  await page.locator('button[aria-label="Fechar menu"]').last().click();
  await page.locator('nav[aria-label="Navegação"] >> text=Livros').click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "prints/menu_2_livros.jpg", type: "jpeg", quality: 75 });
  await page.goto(BASE + "/musicas", { waitUntil: "networkidle", timeout: 45000 });
  const href = await page.locator('a[href^="/m/"]').first().getAttribute("href");
  log.push("musica: " + href);
  await page.goto(BASE + href, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1500);
  await page.locator('main button[aria-label="Compartilhar"]').first().click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "prints/compartilhar_1_aberto.jpg", type: "jpeg", quality: 75 });
  // toca em Compartilhar: agora baixa o trecho e monta o vídeo
  const t0 = Date.now();
  await page.locator('button:has-text("Compartilhar")').last().click();
  await page.locator('text=/Vídeo salvo|Toque em Enviar|Vai como imagem|Não foi possível/').first().waitFor({ timeout: 60000 });
  log.push(`video montado em ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  log.push("aviso: " + (await page.locator("p.text-center.text-sm").first().textContent()));
  await page.screenshot({ path: "prints/compartilhar_2_pronto.jpg", type: "jpeg", quality: 75 });
} catch (e) {
  log.push("ERRO " + String(e).slice(0, 400));
  await page.screenshot({ path: "prints/compartilhar_erro.jpg", type: "jpeg", quality: 75 }).catch(() => {});
}
await browser.close();
fs.writeFileSync("prints/compartilhar.txt", log.join("\n"));
console.log(log.join("\n"));
