// Faz o vídeo do post automático (fundo escuro, identidade do café) com um trecho de uma
// música do site e guarda no armazenamento do site. NÃO publica: no fim imprime o link
// público do vídeo (VIDEO_URL=...) e a legenda pronta (LEGENDA_JSON=...) para o Claude agendar
// no Metricool. O conteúdo vem do banco scripts/auto-post/conteudo.json (TURNO=manha ou noite).
// CHECAR=1 só confere se todas as referências do banco existem na Bíblia do site.
// Roda no GitHub Actions (.github/workflows/video-metricool.yml).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";
const WORK = path.resolve("work/metricool");
let SECONDS = 30; // 45 no vídeo de música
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

// buscas no Pixabay por turno (silhuetas, paisagens, café, oração) e por tema
const BUSCAS = {
  manha: ["sunrise", "morning fog", "sunrise mountains", "dawn sky", "sunrise sea", "morning light forest", "sunrise field"],
  noite: ["starry sky", "night sky milky way", "sunset sea", "moon night", "dusk sky", "night lake", "sunset clouds"],
};
const BUSCA_TEMA = {
  ansiedade: "rain drops", paz: "calm sea", descanso: "lake reflection", medo: "lighthouse",
  recomeço: "sunrise", esperança: "sunbeams clouds", força: "mountain summit", oração: "candle",
  amor: "sunset sky", consolo: "rain drops", cura: "sunbeams forest", gratidão: "wheat field sunset",
};
async function candidatos(q) {
  if (process.env.PIXABAY_KEY) {
    const u = `https://pixabay.com/api/?key=${encodeURIComponent(process.env.PIXABAY_KEY)}&q=${encodeURIComponent(q)}` +
      `&image_type=photo&orientation=vertical&safesearch=true&per_page=60&order=popular`;
    const r = await fetch(u);
    if (!r.ok) throw new Error(`Pixabay ${r.status}`);
    return ((await r.json()).hits ?? [])
      .filter((h) => h.imageHeight > h.imageWidth)
      .map((h) => ({ url: h.largeImageURL, fonte: h.pageURL }));
  }
  // Wikimedia Commons: sem chave; só fotos em domínio público ou CC0 (não exigem crédito)
  const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6" +
    `&gsrlimit=50&gsrsearch=${encodeURIComponent(`${q} filetype:bitmap incategory:Quality_images`)}` +
    "&prop=imageinfo&iiprop=url|size|extmetadata&iiurlheight=1920&iiextmetadatafilter=LicenseShortName";
  const r = await fetch(u, { headers: { "user-agent": "cafemusicaecristo-bot/1.0 (https://cafemusicaecristo.com.br)" } });
  if (!r.ok) throw new Error(`Commons ${r.status}`);
  const pages = Object.values((await r.json()).query?.pages ?? {});
  return pages
    .map((p) => ({ p, ii: p.imageinfo?.[0] }))
    .filter(({ ii }) => {
      const lic = ii?.extmetadata?.LicenseShortName?.value ?? "";
      return ii && ii.height >= 1000 && /^(cc0|public domain|pd)/i.test(lic);
    })
    .sort((a, b) => Number(b.ii.height > b.ii.width) - Number(a.ii.height > a.ii.width))
    .map(({ p, ii }) => ({ url: ii.thumburl || ii.url, fonte: `${ii.descriptionurl} (${ii.extmetadata.LicenseShortName.value})` }));
}

async function buscarFoto(turno, tema, dia) {
  const termos = [...BUSCAS[turno]];
  if (BUSCA_TEMA[tema]) termos.unshift(BUSCA_TEMA[tema]);
  let q = "";
  let hits = [];
  for (let k = 0; k < termos.length && !hits.length; k++) {
    q = termos[(dia + k) % termos.length];
    hits = await candidatos(q);
  }
  if (!hits.length) throw new Error("nenhuma foto encontrada");
  const arq = path.join(WORK, "foto.jpg");
  let h = null;
  for (let i = 0; i < Math.min(8, hits.length) && !h; i++) {
    const c = hits[(dia * 7 + i) % hits.length];
    const img = await fetch(c.url, { headers: { "user-agent": "cafemusicaecristo-bot/1.0 (https://cafemusicaecristo.com.br)" } }).catch(() => null);
    const ct = img?.headers.get("content-type") ?? "";
    if (!img?.ok || !ct.startsWith("image/")) continue;
    fs.writeFileSync(arq, Buffer.from(await img.arrayBuffer()));
    h = c;
  }
  if (!h) throw new Error("não consegui baixar a foto");
  const logo = await fetch(`${BASE}/icons/icon-512.png`);
  if (!logo.ok) throw new Error(`logo ${logo.status}`);
  fs.writeFileSync(path.join(WORK, "logo.png"), Buffer.from(await logo.arrayBuffer()));
  console.log(`Foto: "${q}" · ${h.fonte}`);
  return arq;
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
const slot = `metricool-${now.key}-${now.hm}${process.env.ITEM ? "-" + process.env.ITEM.replace(":", "") : ""}`;
const banco = JSON.parse(fs.readFileSync(new URL("./conteudo.json", import.meta.url), "utf8"));
// turnos: manha (6h, versículo/frase), tarde (12h, frase/versículo), noite (20h, música com letra)
const hora = Number(now.hm.slice(0, 2));
const turno = (process.env.TURNO || "").trim() || (hora < 10 ? "manha" : hora < 16 ? "tarde" : "noite");
if (!["manha", "tarde", "noite"].includes(turno)) throw new Error(`turno inválido: ${turno}`);
const [yy, mm, dd] = now.key.split("-").map(Number);
const dia = Math.floor(Date.UTC(yy, mm - 1, dd) / 86400000);
// a tarde usa a lista da manhã, com outro item que o das 6h (metade da lista à frente)
// ITEM="manha:5" ou "noite:12" escolhe um item fixo do banco (para fazer vários vídeos no mesmo dia)
const itemFixo = (process.env.ITEM || "").trim().match(/^(manha|noite):(\d+)$/);
// FEED EM FAIXAS DE 3: cada dia é de um tipo só, girando música (disco) → fundo preto → fundo claro.
// 15/12/2026 = dia de música. Assim cada linha do Instagram fica com 3 posts iguais.
const CICLO = ["musica", "cafe", "clean"][(((dia - Date.UTC(2026, 11, 15) / 86400000) % 3) + 3) % 3];
const lista = banco[itemFixo ? itemFixo[1] : turno === "noite" ? "noite" : "manha"];
const pos = itemFixo ? Number(itemFixo[2]) % lista.length
  : (dia + (turno === "tarde" ? Math.floor(lista.length / 2) : 0)) % lista.length;
const item = lista[pos];
// feed organizado: todos os posts do mesmo dia com o mesmo fundo, alternando dia escuro e dia claro
const estilo = (process.env.ESTILO || "").trim() || (CICLO === "clean" ? "clean" : "cafe");
console.log(`Turno: ${turno} · item ${pos + 1} de ${lista.length} · fundo ${estilo === "cafe" ? "escuro" : "claro"}`);
// MODO: "versiculo" (versículo/frase com trecho de música) ou "musica" (letra da música passando na tela).
// Padrão: manhã = versículo, noite = música.
const musica = ((process.env.MODO || "").trim() || (CICLO === "musica" ? "musica" : "versiculo")) === "musica";
const turnoIdx = ["manha", "tarde", "noite"].indexOf(turno);

// 1) música: uma das músicas publicadas no site (pode fixar pelo slug em SONG)
const listaMusicas = await (await fetch(`${BASE}/api/status-videos?todas=1`)).json();
const songs = (listaMusicas.songs ?? []).filter((s) => s.audio);
if (!songs.length) throw new Error("Nenhuma música publicada com áudio");
const want = (process.env.SONG || "").trim();
let song;
if (musica) {
  // só músicas com a letra sincronizada; gira uma por dia, em ordem
  const comLetra = songs.filter((s) => Array.isArray(s.cues) && s.cues.length >= 8).sort((a, b) => a.slug.localeCompare(b.slug));
  if (!comLetra.length) throw new Error("Nenhuma música com letra sincronizada");
  // 3 músicas diferentes no dia de música (6h, 12h e 20h)
  song = comLetra.find((s) => s.slug === want) ?? comLetra[(dia * 3 + turnoIdx) % comLetra.length];
  SECONDS = 179; // música inteira (Reels e TikTok aceitam até 3 min); se for maior, corta em 2:59
} else {
  song = songs.find((s) => s.slug === want) ?? songs[Math.floor(Math.random() * songs.length)];
}
const mp3 = path.join(WORK, "musica.mp3");
const ra = await fetch(song.audio);
if (!ra.ok) throw new Error(`música ${ra.status}`);
fs.writeFileSync(mp3, Buffer.from(await ra.arrayBuffer()));
const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).toString().trim()) || 0;
const cues = musica
  ? song.cues.filter((c) => typeof c.t === "number" && String(c.text ?? "").trim()).map((c) => ({ t: c.t, text: String(c.text).trim() })).sort((a, b) => a.t - b.t)
  : [];
let start = dur > 0 && dur < SECONDS + 45 ? Math.max(0, Math.floor(dur) - SECONDS - 2) : 40;
let refrao = "";
if (musica) {
  // começa no refrão: a linha que mais se repete na letra (senão, um terço da música)
  const norm = (t) => t.toLowerCase().replace(/[^\p{L}\s]/gu, "").replace(/\s+/g, " ").trim();
  const conta = new Map();
  for (const c of cues) conta.set(norm(c.text), (conta.get(norm(c.text)) ?? 0) + 1);
  let melhor = null;
  for (const c of cues) {
    const n = conta.get(norm(c.text));
    if (n >= 2 && (!melhor || n > conta.get(norm(melhor.text)))) melhor = c;
  }
  const alvo = melhor ?? cues[Math.floor(cues.length / 3)];
  refrao = alvo.text;
  // música toda desde o começo; só se passar de 3 min é que corta no fim
  start = 0;
  if (dur > 0 && dur < SECONDS) SECONDS = Math.floor(dur);
  start = Math.round(start * 100) / 100;
}
console.log(`Música: ${song.title} (a partir de ${start}s)`);

// 2) quadros: o mesmo desenho do Estúdio, fundo escuro com a xícara
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
page.on("console", (m) => m.type() === "error" && console.log("  navegador:", m.text().slice(0, 200)));
await page.goto(`${BASE}/estudio-render`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.cmcReady === true, null, { timeout: 60000 });
if (process.env.CHECAR === "1") {
  let ruins = 0;
  for (const t of ["manha", "noite"]) for (const it of banco[t]) {
    try {
      const r = await page.evaluate((x) => window.cmcRef(x), it.ref);
      console.log(`ok ${t} ${it.ref} → ${r.ref} (${r.text.length} letras)`);
    } catch (e) {
      ruins++;
      console.log(`ERRO ${t} ${it.ref}: ${e.message}`);
    }
  }
  await browser.close();
  process.exit(ruins ? 1 : 0);
}
let v;
const footerTxt = BASE.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
if (musica) {
  v = { text: refrao, ref: `${song.title} · Dani Martins` };
} else if (item.tipo === "frase") {
  const base = await page.evaluate((x) => window.cmcRef(x), item.ref);
  v = { text: item.texto, ref: base.ref };
} else {
  v = await page.evaluate((x) => window.cmcRef(x), item.ref);
}
const footer = BASE.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
if (!musica) await page.evaluate((s) => window.cmcPrepare(s), { text: v.text, reference: v.ref, kicker: (process.env.KICKER || "").trim(), style: estilo, footer });
// FUNDO=foto: foto livre (Openverse ou Pixabay) com zoom lento e o texto por cima.
// Sem chave ou sem foto, volta para o fundo escuro com a xícara (o de sempre).
let foto = null;
if (!musica && (process.env.FUNDO || "") === "foto") {
  try {
    foto = await buscarFoto(turno, item.tema, dia);
  } catch (e) {
    console.log(`  sem foto (${e.message}); uso o fundo de sempre`);
  }
}
const frames = SECONDS * FPS;
if (foto) {
  const b64 = await page.evaluate(() => window.cmcLayer());
  fs.writeFileSync(path.join(WORK, "texto.png"), Buffer.from(b64, "base64"));
} else if (musica) {
  // DISCO TOCANDO: o mesmo desenho dos vídeos de Status do site (disco girando com a capa,
  // letra passando e barra de progresso), com a música inteira desde o começo.
  const DISCO = path.resolve("work/disco");
  if (!fs.existsSync(path.join(DISCO, "render.js"))) throw new Error("falta work/disco/render.js (bun build scripts/auto-post/disco-render.ts)");
  fs.writeFileSync(path.join(DISCO, "index.html"),
    `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"><style>body{font-family:Inter}</style></head><body><span style="font-weight:800">Café</span><script src="render.js"></script></body></html>`);
  let capa = null;
  if (song.cover) {
    try {
      const rc = await fetch(song.cover);
      if (rc.ok) { fs.writeFileSync(path.join(DISCO, "capa.img"), Buffer.from(await rc.arrayBuffer())); capa = "/capa.img"; }
    } catch (e) { console.log(`  capa não baixou: ${e.message}`); }
  }
  const tipo = (b) => b[0] === 0x89 ? "image/png" : b[0] === 0xff ? "image/jpeg" : b.subarray(8, 12).toString() === "WEBP" ? "image/webp" : "application/octet-stream";
  const http = await import("node:http");
  const srv = http.createServer((q, r) => {
    const f = path.join(DISCO, decodeURIComponent(q.url.split("?")[0]));
    if (!f.startsWith(DISCO) || !fs.existsSync(f)) return r.writeHead(404).end();
    const b = fs.readFileSync(f);
    r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript" : tipo(b) }).end(b);
  }).listen(8767);
  const dp = await browser.newPage();
  dp.on("console", (m) => m.type() === "error" && console.log("  disco:", m.text().slice(0, 200)));
  await dp.goto("http://127.0.0.1:8767/index.html");
  await dp.waitForFunction(() => typeof window.discoPrep === "function");
  await dp.evaluate((i) => window.discoPrep(i), {
    title: song.title, artist: song.artist || "Dani", coverUrl: capa, url: song.url || `${BASE}/m/${song.slug}`,
    cues, duration: dur || SECONDS, width: 720, height: 1280,
  });
  for (let i = 0; i < frames; i++) {
    const b64 = await dp.evaluate((t) => window.discoFrame(t), start + i / FPS);
    fs.writeFileSync(path.join(WORK, `f${String(i).padStart(4, "0")}.jpg`), Buffer.from(b64, "base64"));
  }
  srv.close();
} else {
  for (let i = 0; i < frames; i++) {
    const b64 = await page.evaluate((n) => window.cmcFrame(n), i);
    fs.writeFileSync(path.join(WORK, `f${String(i).padStart(4, "0")}.jpg`), Buffer.from(b64, "base64"));
  }
}
await browser.close();
console.log(musica ? `Música com letra: ${song.title} (${frames} quadros)` : `Versículo: ${v.ref}`);

// 3) MP4 vertical com o trecho da música
const out = path.join(WORK, "video.mp4");
const CTA_FINAL = path.resolve("scripts/cta/final-720x1280.png");
if (foto) {
  // tom da foto: amanhecer (quente) de manhã, noturno (frio) à noite; escurecida para o texto aparecer
  const tom = turno === "manha"
    ? "gblur=sigma=7,eq=brightness=-0.16:saturation=1.05,colorbalance=rs=0.08:gs=0.02:bs=-0.08"
    : "gblur=sigma=7,eq=brightness=-0.22:saturation=0.9,colorbalance=rs=-0.06:gs=-0.02:bs=0.10";
  const n = frames;
  const filtro = [
    `[0:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,` +
      `zoompan=z='1+0.12*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=720x1280:fps=${FPS},${tom},` +
      `drawbox=x=0:y=0:w=iw:h=ih:color=black@0.38:t=fill[bg]`,
    `[1:v]format=rgba[txt]`,
    `[2:v]scale=110:-1,format=rgba[logo]`,
    `[bg][txt]overlay=0:0[v1]`,
    `[v1][logo]overlay=118:H-h-128[v2]`,
    // chamada para seguir: tela final nos últimos 4 segundos
    `[4:v]format=rgba[fim];[v2][fim]overlay=0:0:enable='gte(t,${SECONDS - 4})',format=yuv420p[v]`,
  ].join(";");
  execFileSync("ffmpeg", [
    "-v", "error", "-y",
    "-loop", "1", "-framerate", String(FPS), "-i", foto,
    "-loop", "1", "-framerate", String(FPS), "-i", path.join(WORK, "texto.png"),
    "-i", path.join(WORK, "logo.png"),
    "-ss", String(start), "-t", String(SECONDS), "-i", mp3,
    "-loop", "1", "-i", CTA_FINAL,
    "-filter_complex", filtro, "-map", "[v]", "-map", "3:a",
    "-t", String(SECONDS),
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-r", String(FPS),
    "-c:a", "aac", "-b:a", "128k", "-ar", "44100",
    "-af", `afade=t=in:d=0.6,afade=t=out:st=${SECONDS - 1.5}:d=1.5`,
    "-movflags", "+faststart", out,
  ], { stdio: "inherit" });
} else execFileSync("ffmpeg", [
  "-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(WORK, "f%04d.jpg"),
  "-ss", String(start), "-t", String(SECONDS), "-i", mp3,
  "-loop", "1", "-i", CTA_FINAL,
  // chamada para seguir: tela final nos últimos 4 segundos
  "-filter_complex", `[2:v]format=rgba[fim];[0:v][fim]overlay=0:0:enable='gte(t,${SECONDS - 4})',format=yuv420p[v]`,
  "-t", String(SECONDS), "-map", "[v]", "-map", "1:a",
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

// legenda: gancho + texto do Daniel + convite para salvar/compartilhar + hashtags
const saudacao = turno === "manha"
  ? "Bom dia! Olá, graça e paz! 🙏☕ Que tudo dê certo pra você hoje."
  : turno === "tarde"
    ? "Boa tarde! Olá, graça e paz! 🙏☕ Faz uma pausa aqui com Deus, que o resto do seu dia vai ser mais leve."
    : "Boa noite! Olá, graça e paz! 🙏☕ Que a sua noite seja de paz e descanso em Deus.";
const tags = [
  "#cafemusicaecristo", "#versiculododia", "#palavradedeus", "#jesus", "#fé", "#devocional",
  turno === "manha" ? "#bomdia" : turno === "tarde" ? "#boatarde" : "#boanoite",
  banco.temaHashtag[item.tema] || "#esperança",
  "#musicagospel",
];
let legenda = [
  item.gancho,
  "👉 Curtiu? Toca em SEGUIR e recebe uma palavra de Deus e um louvor todo dia, de graça. 🙏",
  item.tipo === "versiculo" ? `“${v.text}” (${v.ref})` : `“${v.text.replace(/\*/g, "")}” Base: ${v.ref}`,
  `${saudacao} Se você está procurando um momento a sós com Deus, conheça o Café, Música e Cristo: música, leitura, devocional e área Kids, tudo num só lugar.`,
  "🌐 https://cafemusicaecristo.com.br (o link também está na bio)",
  "📌 Salve para ler de novo e envie para alguém que precisa ouvir isso hoje.",
  `🎧 Música: ${song.title}, de Dani Martins`,
  [...new Set(tags)].join(" "),
].join("\n\n");
let titulo = `${v.ref} | ${turno === "manha" ? "Palavra para o seu dia" : turno === "tarde" ? "Uma pausa com Deus" : "Palavra para a sua noite"} ☕`;
if (musica) {
  const ganchos = [
    "Coloca o fone e ouve até o fim. 🎧",
    "Essa música é para quem está precisando de um abraço de Deus hoje.",
    "Se essa letra falar com você, manda para alguém que precisa ouvir.",
    "Para terminar o dia em adoração. 🎶",
    "Ouve essa e me diz qual parte tocou seu coração.",
    "Às vezes a oração vem em forma de música.",
    "Desacelera, respira e deixa essa música ministrar a você.",
  ];
  legenda = [
    ganchos[dia % ganchos.length],
    "👉 Curtiu? Toca em SEGUIR e recebe uma palavra de Deus e um louvor todo dia, de graça. 🙏",
    `🎶 “${refrao}”`,
    `Boa noite! Olá, graça e paz! 🙏☕ Essa é "${song.title}", uma das músicas autorais do Café, Música e Cristo. Se você está procurando um momento a sós com Deus, aqui tem música, leitura, devocional e área Kids, tudo num só lugar.`,
    `🎧 Ouça a música completa: ${song.url}`,
    "🌐 https://cafemusicaecristo.com.br (o link também está na bio)",
    "📌 Salve para ouvir de novo e envie para alguém que precisa dessa música hoje.",
    "#cafemusicaecristo #musicagospel #louvor #adoração #musicacristã #jesus #boanoite #worship #danimartins",
  ].join("\n\n");
  titulo = `${song.title} | Dani Martins ☕ Café, Música e Cristo`;
}
const resumo = [
  `VIDEO_URL=${publico}`, `VERSICULO=${v.ref}`, `MUSICA=${song.title}`, `MUSICA_LINK=${song.url}`,
  `TURNO=${turno}`, `ESTILO=${estilo}`, `MODO=${musica ? "musica" : "versiculo"}`, `TITULO=${titulo}`, `LEGENDA_JSON=${JSON.stringify(legenda)}`,
];
console.log(resumo.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, resumo.map((l) => `- ${l}`).join("\n") + "\n");
fs.writeFileSync("resultado.txt", resumo.join("\n") + "\n");
