// Teste visual: abre as páginas no celular e no computador, guarda prints e erros do console.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:8080";
const PAGES = [
  "/", "/musicas", "/lancamentos", "/playlists", "/livro", "/biblia", "/biblia/joao/3?v=16&ate=16",
  "/versiculo-do-dia", "/devocional", "/podcast", "/blog", "/sobre", "/loja", "/livros", "/m/escuto-a-voz", "/admin",
];
fs.mkdirSync("prints", { recursive: true });
const report = [];
const browser = await chromium.launch();
for (const [label, viewport, mobile] of [["celular", { width: 390, height: 844 }, true], ["computador", { width: 1366, height: 860 }, false]]) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, locale: "pt-BR" });
  for (const path of PAGES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
    page.on("pageerror", (e) => errors.push("PAGEERROR " + String(e).slice(0, 300)));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname.slice(0, 80)}`);
    });
    let status = 0;
    try {
      const res = await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 45000 });
      status = res?.status() ?? 0;
      await page.waitForTimeout(2500);
    } catch (e) { errors.push("GOTO " + String(e).slice(0, 200)); }
    const loadingLeft = await page.locator("text=Carregando").count().catch(() => -1);
    const name = `${label}${path === "/" ? "_inicio" : path.replace(/[/?=&.]/g, "_")}.jpg`;
    await page.screenshot({ path: `prints/${name}`, fullPage: true, type: "jpeg", quality: 70 }).catch(() => {});
    report.push({ label, path, status, loadingLeft, errors });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync("prints/relatorio.json", JSON.stringify(report, null, 2));
for (const r of report) console.log(`${r.label.padEnd(10)} ${String(r.status).padEnd(4)} ${r.path.padEnd(28)} carregando:${r.loadingLeft} erros:${r.errors.length}${r.errors.length ? "\n   " + r.errors.slice(0, 3).join("\n   ") : ""}`);
