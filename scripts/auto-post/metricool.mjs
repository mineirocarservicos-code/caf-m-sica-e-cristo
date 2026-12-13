// Faz o vídeo do versículo do dia (fundo escuro, identidade do café) com um trecho de uma
// música do site e guarda no armazenamento do site. NÃO publica: no fim imprime o link
// público do vídeo (VIDEO_URL=...) para o Claude agendar no Metricool (Instagram e TikTok).
// Roda no GitHub Actions (.github/workflows/video-metricool.yml).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";
const WORK = path.resolve("work/metricool");
const SECONDS = 30;
const FPS = 24;

async function oidc() {
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!u || !t) throw new Error("Sem token do GitHub (falta permissions: id-token: write)");
  const r = await fetch(`${u}&audience=cafemusicaecristo`, { headers: { Authorization: `bearer ${t}` } });
  return (await r.json()).value;
}

async function api(body) {
  const r = await fetch(`${BASE}/api/postagem-auto`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${await oidc()}` },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`API ${r.status}: ${data.error ?? JSON.stringify(data)}`);
  return data;
}

function brtNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t)?.value ?? "00";
  return { key: `${g("year")}-${g("month")}-${g("day")}`, hm: `${g("hour") % 24}`.padStart(2, "0") + g("minute") };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const now = brtNow();
const slot = `metricool-${now.key}-${now.hm}`;

// 1) música: uma das músicas publicadas no site (pode fixar pelo slug em SONG)
const lista = await (await fetch(`${BASE}/api/status-videos?todas=1`)).json();
const songs = (lista.songs ?? []).filter((s) => s.audio);
if (!songs.length) throw new Error("Nenhuma música publicada com áudio");
const want = (process.env.SONG || "").trim();
const song = songs.find((s) => s.slug === want) ?? songs[Math.floor(Math.random() * songs.length)];
const mp3 = path.join(WORK, "musica.mp3");
const ra = await fetch(song.audio);
if (!ra.ok) throw new Error(`música ${ra.status}`);
fs.writeFileSync(mp3, Buffer.from(await ra.arrayBuffer()));
const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).toString().trim()) || 0;
const start = dur > 0 && dur < SECONDS + 45 ? Math.max(0, Math.floor(dur) - SECONDS - 2) : 40;
console.log(`Música: ${song.title} (a partir de ${start}s)`);

// 2) quadros: o mesmo desenho do Estúdio, fundo escuro com a xícara
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
page.on("console", (m) => m.type() === "error" && console.log("  navegador:", m.text().slice(0, 200)));
await page.goto(`${BASE}/estudio-render`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.cmcReady === true, null, { timeout: 60000 });
const v = await page.evaluate((k) => window.cmcVerse(k), now.key);
const footer = BASE.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
await page.evaluate((s) => window.cmcPrepare(s), { text: v.text, reference: v.ref, kicker: v.kicker, style: "cafe", footer });
const frames = SECONDS * FPS;
for (let i = 0; i < frames; i++) {
  const b64 = await page.evaluate((n) => window.cmcFrame(n), i);
  fs.writeFileSync(path.join(WORK, `f${String(i).padStart(4, "0")}.jpg`), Buffer.from(b64, "base64"));
}
await browser.close();
console.log(`Versículo: ${v.ref}`);

// 3) MP4 vertical com o trecho da música
const out = path.join(WORK, "video.mp4");
execFileSync("ffmpeg", [
  "-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(WORK, "f%04d.jpg"),
  "-ss", String(start), "-t", String(SECONDS), "-i", mp3,
  "-t", String(SECONDS), "-map", "0:v", "-map", "1:a",
  "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS),
  "-c:a", "aac", "-b:a", "128k", "-ar", "44100",
  "-af", `afade=t=in:d=0.6,afade=t=out:st=${SECONDS - 1.5}:d=1.5`,
  "-movflags", "+faststart", out,
], { stdio: "inherit" });
console.log(`Vídeo: ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);

// 4) guarda no armazenamento do site e confere o link público
const { url } = await api({ action: "upload", slot });
const put = await fetch(url, { method: "PUT", headers: { "content-type": "video/mp4", "x-upsert": "true" }, body: fs.readFileSync(out) });
if (!put.ok) throw new Error(`envio ${put.status}: ${(await put.text()).slice(0, 200)}`);
const publico = `${BASE}/f/audio/auto/${slot}.mp4`;
const chk = await fetch(publico, { method: "GET", headers: { Range: "bytes=0-1023" } });
if (!chk.ok) throw new Error(`link público não abriu (${chk.status})`);

const resumo = [`VIDEO_URL=${publico}`, `VERSICULO=${v.ref}`, `MUSICA=${song.title}`, `MUSICA_LINK=${song.url}`];
console.log(resumo.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, resumo.map((l) => `- ${l}`).join("\n") + "\n");
fs.writeFileSync("resultado.txt", resumo.join("\n") + "\n");
