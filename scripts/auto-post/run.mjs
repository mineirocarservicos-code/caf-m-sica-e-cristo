// Posta o vídeo do dia no Instagram. Roda no GitHub Actions (.github/workflows/postagem-automatica.yml).
// 1) pede ao site o que postar  2) desenha os quadros no navegador (mesmo desenho do Estúdio)
// 3) monta o MP4 com ffmpeg  4) envia e publica como Reels.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";
const WORK = path.resolve("work/auto");
const SECONDS = 50;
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const { job } = await api({ action: "claim" });
if (!job) {
  console.log("Nada para postar agora.");
  process.exit(0);
}
console.log(`Postagem ${job.slot} (${job.kind})`);

try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  page.on("console", (m) => m.type() === "error" && console.log("  navegador:", m.text().slice(0, 200)));
  await page.goto(`${BASE}/estudio-render`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.cmcReady === true, null, { timeout: 60000 });

  let { text, reference, kicker } = job;
  if (job.kind === "verse") {
    const v = await page.evaluate((k) => window.cmcVerse(k), job.dateKey);
    text = v.text;
    reference = v.ref;
    kicker = v.kicker;
  }
  if (!text) throw new Error("Sem texto para o vídeo");
  await page.evaluate(
    (s) => window.cmcPrepare(s),
    { text, reference, kicker, style: job.style, footer: job.footer },
  );

  const frames = SECONDS * FPS;
  for (let i = 0; i < frames; i++) {
    const b64 = await page.evaluate((n) => window.cmcFrame(n), i);
    fs.writeFileSync(path.join(WORK, `f${String(i).padStart(4, "0")}.jpg`), Buffer.from(b64, "base64"));
  }
  await browser.close();
  console.log(`  ${frames} quadros desenhados`);

  const out = path.join(WORK, "video.mp4");
  const args = ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(WORK, "f%04d.jpg")];
  if (job.music) {
    const mp3 = path.join(WORK, "musica.mp3");
    const r = await fetch(job.music.audio);
    if (!r.ok) throw new Error(`música ${r.status}`);
    fs.writeFileSync(mp3, Buffer.from(await r.arrayBuffer()));
    args.push("-ss", String(job.music.start), "-t", String(SECONDS), "-i", mp3);
  }
  if (!job.music) args.push("-f", "lavfi", "-t", String(SECONDS), "-i", "anullsrc=r=44100:cl=stereo");
  args.push("-t", String(SECONDS), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS));
  if (job.music) {
    args.push("-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-af", `afade=t=in:d=0.6,afade=t=out:st=${SECONDS - 1}:d=1`, "-shortest");
  } else {
    // sem música: faixa de áudio muda (o Instagram aceita melhor)
    args.push("-c:a", "aac", "-b:a", "64k", "-shortest");
  }
  args.push("-movflags", "+faststart", out);
  execFileSync("ffmpeg", args, { stdio: "inherit" });
  console.log(`  vídeo pronto: ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);

  const { url } = await api({ action: "upload", slot: job.slot });
  const put = await fetch(url, { method: "PUT", headers: { "content-type": "video/mp4", "x-upsert": "true" }, body: fs.readFileSync(out) });
  if (!put.ok) throw new Error(`envio ${put.status}: ${(await put.text()).slice(0, 200)}`);

  // versículo: o link abre a tela do devocional já com o estudo daquele versículo
  const link = job.kind === "verse" && reference ? `https://${job.footer}/versiculo-do-dia?v=${encodeURIComponent(reference)}` : `https://${job.footer}`;
  let caption = job.caption
    .replaceAll("{texto}", text)
    .replaceAll("{ref}", reference || "Café, Música e Cristo")
    .replaceAll("{site}", link);
  // o link do site sempre vai na descrição
  if (!caption.includes("cafemusicaecristo")) caption += `\n\n🔗 ${link}`;
  if (!job.instagram) {
    // sem Instagram conectado: deixa o vídeo pronto e avisa no celular
    await api({ action: "ready", slot: job.slot, caption, kind: job.kind });
    console.log("  ✓ vídeo pronto (aviso enviado)");
    process.exit(0);
  }
  const { container } = await api({ action: "start", slot: job.slot, caption });
  let finished = false;
  for (let i = 0; i < 40; i++) {
    await sleep(6000);
    const s = await api({ action: "status", container });
    console.log(`  Instagram: ${s.code}`);
    if (s.code === "FINISHED") {
      finished = true;
      break;
    }
    if (s.code === "ERROR" || s.code === "EXPIRED") throw new Error(`Instagram recusou o vídeo (${s.status || s.code})`);
  }
  if (!finished) throw new Error("O Instagram demorou demais para processar o vídeo");
  const { mediaId } = await api({ action: "publish", container });
  await api({ action: "done", slot: job.slot, mediaId, kind: job.kind });
  console.log(`  ✓ publicado (${mediaId})`);
} catch (e) {
  const msg = e instanceof Error ? e.message : String(e);
  console.log(`  ✗ erro: ${msg}`);
  await api({ action: "fail", slot: job.slot, error: msg }).catch(() => undefined);
  process.exit(1);
}
