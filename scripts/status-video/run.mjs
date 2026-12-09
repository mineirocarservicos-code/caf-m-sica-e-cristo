// Faz os vídeos de Status das músicas que mudaram e guarda no banco do site.
// Roda no GitHub Actions (.github/workflows/videos-status.yml).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";
const FPS = 24;
const W = 720;
const H = 1280;
// qualidade: até 1,8 Mbps, mas cada arquivo precisa caber em ~40 MB (limite do banco)
const bitrateFor = (secs) => Math.round(Math.max(700_000, Math.min(1_800_000, (38e6 * 8) / secs - 140_000)));
const WORK = path.resolve("work");
const ALL = process.env.TODAS === "true";

async function oidc() {
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!u || !t) throw new Error("Sem token do GitHub (falta permissions: id-token: write)");
  const r = await fetch(`${u}&audience=cafemusicaecristo`, { headers: { Authorization: `bearer ${t}` } });
  return (await r.json()).value;
}

async function api(body) {
  const r = await fetch(`${BASE}/api/status-videos`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${await oidc()}` },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`API ${r.status}: ${JSON.stringify(data)}`);
  return data;
}

async function download(url, file) {
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) throw new Error(`download ${r.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}

function sniffType(f, b) {
  if (f.endsWith(".html")) return "text/html; charset=utf-8";
  if (f.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (b[0] === 0x89 && b[1] === 0x50) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (b.subarray(0, 3).toString() === "GIF") return "image/gif";
  if (b.subarray(4, 12).toString().includes("ftypavif")) return "image/avif";
  const head = b.subarray(0, 300).toString().trimStart();
  if (head.startsWith("<svg") || head.startsWith("<?xml")) return "image/svg+xml";
  return "application/octet-stream";
}

// Quadros AAC (ADTS) → [{data (sem cabeçalho)}], config
function parseAdts(buf) {
  const frames = [];
  let i = 0;
  let asc = null;
  let sr = 44100;
  let ch = 2;
  const RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  while (i + 7 <= buf.length) {
    if (buf[i] !== 0xff || (buf[i + 1] & 0xf0) !== 0xf0) {
      i++;
      continue;
    }
    const protAbsent = buf[i + 1] & 1;
    const profile = (buf[i + 2] >> 6) & 3;
    const srIdx = (buf[i + 2] >> 2) & 0xf;
    const chCfg = ((buf[i + 2] & 1) << 2) | (buf[i + 3] >> 6);
    const len = ((buf[i + 3] & 3) << 11) | (buf[i + 4] << 3) | (buf[i + 5] >> 5);
    const hdr = protAbsent ? 7 : 9;
    if (!asc) {
      const objType = profile + 1;
      asc = Buffer.from([(objType << 3) | (srIdx >> 1), ((srIdx & 1) << 7) | (chCfg << 3)]);
      sr = RATES[srIdx];
      ch = chCfg;
    }
    frames.push(buf.subarray(i + hdr, i + len));
    i += len;
  }
  return { frames, asc, sr, ch };
}

const res = await fetch(`${BASE}/api/status-videos${ALL ? "?todas=1" : ""}`);
const { songs = [], error } = await res.json();
if (error) throw new Error(error);
console.log(`${songs.length} música(s) para fazer`);
if (!songs.length) process.exit(0);

fs.mkdirSync(WORK, { recursive: true });
fs.writeFileSync(
  path.join(WORK, "index.html"),
  `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<style>body{font-family:Inter}</style></head><body><span style="font-weight:800">Café</span><script src="render.js"></script></body></html>`,
);
const server = http
  .createServer((req, rsp) => {
    const f = path.join(WORK, decodeURIComponent(req.url.split("?")[0]));
    if (!f.startsWith(WORK) || !fs.existsSync(f)) {
      rsp.writeHead(404).end();
      return;
    }
    const buf = fs.readFileSync(f);
    // a capa precisa sair com o tipo certo (PNG, JPG, WebP ou SVG), senão o navegador não desenha
    rsp.writeHead(200, { "content-type": sniffType(f, buf) }).end(buf);
  })
  .listen(8766);

// Google Chrome (já vem no GitHub) tem o codificador H.264; o Chromium de teste não.
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
} catch {
  browser = await chromium.launch();
}
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log("  navegador:", m.text().slice(0, 200)));
await page.goto("http://127.0.0.1:8766/index.html");
await page.waitForFunction(() => typeof window.renderSong === "function");

let failures = 0;
for (const s of songs) {
  const t0 = Date.now();
  try {
    console.log(`▶ ${s.title}`);
    const mp3 = path.join(WORK, "a.mp3");
    await download(s.audio, mp3);
    let cover = null;
    if (s.cover) {
      try {
        await download(s.cover, path.join(WORK, "c.img"));
        cover = `/c.img?${Date.now()}`;
      } catch (e) {
        console.log(`  ⚠ capa não baixou: ${e instanceof Error ? e.message : e}`);
        cover = null;
      }
    }
    const duration = Number(
      execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).toString().trim(),
    );
    // letra sem sincronização? sincroniza sozinho ouvindo a música (Whisper)
    let cues = s.cues;
    let autoCues = null; // null = não tentou; [] = tentou e não achou
    if (!cues.length && s.lyrics && s.lyrics.trim()) {
      const lyr = path.join(WORK, "letra.txt");
      fs.writeFileSync(lyr, s.lyrics);
      const ta = Date.now();
      try {
        const out = execFileSync("python3", [path.resolve("scripts/status-video/align.py"), mp3, lyr, process.env.WHISPER_MODEL || "small"], {
          maxBuffer: 10 * 1024 * 1024,
          stdio: ["ignore", "pipe", "inherit"],
        }).toString();
        autoCues = JSON.parse(out.trim().split("\n").pop() || "[]");
        if (autoCues.length) cues = autoCues;
        console.log(`  letra sincronizada sozinha em ${((Date.now() - ta) / 1000).toFixed(0)} s: ${autoCues.length} frases`);
      } catch (e) {
        autoCues = [];
        console.log(`  não deu para sincronizar a letra: ${e instanceof Error ? e.message.slice(0, 200) : e}`);
      }
    }
    const aacFile = path.join(WORK, "a.aac");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-vn", "-ac", "2", "-ar", "44100", "-c:a", "aac", "-b:a", "128k", "-f", "adts", aacFile]);
    const aac = parseAdts(fs.readFileSync(aacFile));

    const v = await page.evaluate((inp) => window.renderSong(inp), {
      title: s.title,
      artist: s.artist,
      coverUrl: cover,
      url: s.url,
      cues,
      duration,
      fps: FPS,
      width: W,
      height: H,
      bitrate: bitrateFor(duration),
    });
    // bytes do vídeo, em pedaços
    const vbytes = Buffer.alloc(v.total);
    const STEP = 4 * 1024 * 1024;
    for (let o = 0; o < v.total; o += STEP) {
      const part = Buffer.from(await page.evaluate(([a, b]) => window.takeBytes(a, b), [o, Math.min(v.total, o + STEP)]), "base64");
      part.copy(vbytes, o);
    }
    const voff = [];
    let acc = 0;
    for (const z of v.sizes) {
      voff.push(acc);
      acc += z;
    }

    // monta o arquivo: um bloco por segundo (vídeo do segundo, depois o áudio do segundo)
    const secs = Math.ceil(v.sizes.length / FPS);
    const parts = [];
    const blocks = [];
    let offset = 0;
    let aj = 0;
    const aDur = 1024 / aac.sr;
    for (let sec = 0; sec < secs; sec++) {
      const vs = [];
      for (let i = sec * FPS; i < Math.min(v.sizes.length, (sec + 1) * FPS); i++) {
        vs.push(v.sizes[i]);
        parts.push(vbytes.subarray(voff[i], voff[i] + v.sizes[i]));
      }
      const ai = aj;
      const as = [];
      while (aj < aac.frames.length && aj * aDur < sec + 1) {
        as.push(aac.frames[aj].length);
        parts.push(aac.frames[aj]);
        aj++;
      }
      blocks.push({ o: offset, v: vs, a: as, ai });
      offset += vs.reduce((a, b) => a + b, 0) + as.reduce((a, b) => a + b, 0);
    }
    if (!v.keys.every((k, i) => (i % FPS === 0 ? k === 1 : true))) throw new Error("quadros-chave fora do lugar");
    const bin = Buffer.concat(parts);
    const index = {
      v: 1,
      fps: FPS,
      w: W,
      h: H,
      vcodec: v.codec,
      vdesc: v.desc,
      sr: aac.sr,
      ch: aac.ch,
      asc: aac.asc.toString("base64"),
      aframe: 1024,
      blocks,
    };

    const up = await api({ action: "upload", songId: s.id, key: s.key });
    for (const [url, data, type] of [
      [up.bin, bin, "application/octet-stream"],
      [up.idx, Buffer.from(JSON.stringify(index)), "application/json"],
    ]) {
      const r = await fetch(url, { method: "PUT", headers: { "content-type": type, "x-upsert": "true" }, body: data });
      if (!r.ok) throw new Error(`envio ${r.status}: ${(await r.text()).slice(0, 200)}`);
    }
    await api({
      action: "done",
      songId: s.id,
      key: s.key,
      triedSync: autoCues !== null,
      ...(autoCues?.length ? { cues: autoCues } : {}),
    });
    console.log(`  ✓ pronto em ${((Date.now() - t0) / 1000).toFixed(0)} s — ${(bin.length / 1e6).toFixed(1)} MB, ${cues.length} frases na letra`);
  } catch (e) {
    failures++;
    console.log(`  ✗ erro: ${e instanceof Error ? e.message : e}`);
  }
}
await browser.close();
server.close();
if (failures) process.exit(1);
