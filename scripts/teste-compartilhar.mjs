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
  await page.goto(BASE + "/musicas", { waitUntil: "networkidle", timeout: 45000 });
  const href = await page.locator('a[href^="/m/"]').first().getAttribute("href");
  log.push("musica: " + href);
  await page.goto(BASE + href, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1500);
  await page.locator('main button[aria-label="Compartilhar"]').first().click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "prints/compartilhar_1_aberto.jpg", type: "jpeg", quality: 75 });
  const t0 = Date.now();
  await page.locator('button:has-text("Compartilhar"):not([disabled])').last().waitFor({ timeout: 60000 });
  log.push(`video pronto em ${((Date.now() - t0) / 1000).toFixed(1)} s (conta 0,65 s de espera)`);
  await page.screenshot({ path: "prints/compartilhar_2_pronto.jpg", type: "jpeg", quality: 75 });
  // arrasta o trecho para a direita
  const bar = page.locator("div.touch-none").first();
  const box = await bar.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
  }
  await page.waitForTimeout(400);
  await page.screenshot({ path: "prints/compartilhar_3_arrastando.jpg", type: "jpeg", quality: 75 });
  await page.locator('button:has-text("Compartilhar"):not([disabled])').last().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "prints/compartilhar_4_novo_trecho.jpg", type: "jpeg", quality: 75 });
} catch (e) {
  log.push("ERRO " + String(e).slice(0, 400));
  await page.screenshot({ path: "prints/compartilhar_erro.jpg", type: "jpeg", quality: 75 }).catch(() => {});
}
await browser.close();
fs.writeFileSync("prints/compartilhar.txt", log.join("\n"));
console.log(log.join("\n"));
