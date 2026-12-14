// Postagem automática (Instagram): configuração, horário, escolha do conteúdo e chamadas à API do Instagram.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendAlert } from "./signup-alert.server";

const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

export type AutoConfig = {
  enabled: boolean;
  frequency: "daily" | "alternate";
  time: string; // HH:MM (Brasília)
  mode: "verse" | "phrases" | "alternate";
  phrases: string; // uma por linha: "texto | referência"
  style: "clean" | "cafe" | "alternar";
  musicMode: "none" | "fixed" | "random";
  songId: string;
  caption: string;
  igToken: string;
  igUserId: string;
  igUsername: string;
  tokenAt: string;
  force: boolean;
};

export const DEFAULT_CAPTION = "{texto}\n— {ref}\n\n☕ Café, Música e Cristo\n🎧 {site}\n\n#fé #jesus #versiculododia #louvor #cafemusicaecristo";

const DEFAULTS: AutoConfig = {
  enabled: false,
  frequency: "daily",
  time: "19:00",
  mode: "verse",
  phrases: "",
  style: "clean",
  musicMode: "random",
  songId: "",
  caption: DEFAULT_CAPTION,
  igToken: "",
  igUserId: "",
  igUsername: "",
  tokenAt: "",
  force: false,
};

export async function getConfig(): Promise<AutoConfig> {
  const { data } = await db.from("app_secrets").select("value").eq("key", "auto_post").maybeSingle();
  try {
    const cfg = { ...DEFAULTS, ...(data?.value ? (JSON.parse(data.value) as Partial<AutoConfig>) : {}) };
    // estilos antigos (papel, vinho) já não existem
    if (!["clean", "cafe", "alternar"].includes(cfg.style)) cfg.style = "clean";
    return cfg;
  } catch {
    return { ...DEFAULTS };
  }
}

export async function saveConfig(patch: Partial<AutoConfig>) {
  const cur = await getConfig();
  const next = { ...cur, ...patch };
  const { error } = await db.from("app_secrets").upsert({ key: "auto_post", value: JSON.stringify(next) }, { onConflict: "key" });
  if (error) throw new Error(error.message);
  return next;
}

// ---------------------------------------------------------------- horário (Brasília)

function brt(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const y = g("year");
  const m = g("month");
  const d = g("day");
  const minutes = (g("hour") % 24) * 60 + g("minute");
  const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const dayNum = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return { key, minutes, dayNum };
}

function parseTime(t: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  return m ? Number(m[1]) * 60 + Number(m[2]) : 19 * 60;
}

type LogRow = { slot: string; status: string; attempts: number; updated_at: string };

async function getLog(slot: string): Promise<LogRow | null> {
  const { data } = await db.from("auto_post_log").select("slot,status,attempts,updated_at").eq("slot", slot).maybeSingle();
  return (data as LogRow | null) ?? null;
}

function canRun(row: LogRow | null) {
  if (!row) return true;
  if (row.status === "ok" || row.status === "pronto") return false;
  if (row.status === "rodando") return Date.now() - new Date(row.updated_at).getTime() > 45 * 60 * 1000 && row.attempts < 3;
  return row.attempts < 3; // erro: tenta de novo até 3 vezes
}

/** Tem algo para postar agora? Devolve o "slot" (identificador único da postagem). */
export async function dueSlot(cfg: AutoConfig): Promise<{ slot: string; postIndex: number; manual: boolean } | null> {
  const t = brt();
  if (cfg.force) {
    return { slot: `manual-${Date.now()}`, postIndex: t.dayNum, manual: true };
  }
  if (!cfg.enabled) return null;
  if (cfg.frequency === "alternate" && t.dayNum % 2 !== 0) return null;
  const at = parseTime(cfg.time);
  if (t.minutes < at || t.minutes > at + 240) return null;
  const slot = `dia-${t.key}`;
  if (!canRun(await getLog(slot))) return null;
  return { slot, postIndex: cfg.frequency === "daily" ? t.dayNum : Math.floor(t.dayNum / 2), manual: false };
}

export async function isDue() {
  const cfg = await getConfig();
  return !!(await dueSlot(cfg));
}

// ---------------------------------------------------------------- conteúdo

export type Job = {
  slot: string;
  dateKey: string;
  kind: "verse" | "phrase";
  text: string;
  reference: string;
  kicker: string;
  style: "clean" | "cafe";
  footer: string;
  caption: string;
  music: { audio: string; start: number; title: string } | null;
  instagram: boolean;
};

const STYLES = ["clean", "cafe"] as const;

export async function claim(origin: string): Promise<Job | null> {
  const cfg = await getConfig();
  const due = await dueSlot(cfg);
  if (!due) return null;
  const prev = await getLog(due.slot);
  const attempts = (prev?.attempts ?? 0) + 1;
  const { error } = await db
    .from("auto_post_log")
    .upsert({ slot: due.slot, status: "rodando", attempts, error: null, updated_at: new Date().toISOString() }, { onConflict: "slot" });
  if (error) throw new Error(error.message);
  if (cfg.force) await saveConfig({ force: false });
  await refreshTokenIfNeeded(cfg);

  const phrases = cfg.phrases
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let kind: "verse" | "phrase" = "verse";
  let text = "";
  let reference = "";
  if (cfg.mode === "phrases" || (cfg.mode === "alternate" && due.postIndex % 2 === 1)) {
    if (phrases.length) {
      const line = phrases[Math.floor(due.postIndex / (cfg.mode === "alternate" ? 2 : 1)) % phrases.length]!;
      const [a, b] = line.split("|").map((x) => x.trim());
      text = a ?? "";
      reference = b ?? "";
      kind = "phrase";
    }
  }
  const style: "clean" | "cafe" = cfg.style === "alternar" ? STYLES[due.postIndex % STYLES.length]! : cfg.style === "cafe" ? "cafe" : "clean";

  let music: Job["music"] = null;
  if (cfg.musicMode !== "none") {
    const { data } = await db
      .from("songs")
      .select("id,title,audio_path,duration_seconds")
      .eq("is_published", true)
      .not("audio_path", "is", null);
    const songs = (data ?? []) as { id: string; title: string; audio_path: string; duration_seconds: number | null }[];
    const pick = cfg.musicMode === "fixed" ? songs.find((s) => s.id === cfg.songId) : songs[Math.floor(Math.random() * songs.length)];
    if (pick) {
      const dur = pick.duration_seconds ?? 0;
      // no automático a música sempre começa no segundo 40 (se a música for curta, começa 51 s antes do fim)
      const start = dur > 0 && dur < 91 ? Math.max(0, Math.floor(dur) - 51) : 40;
      const signed = await supabaseAdmin.storage.from("audio").createSignedUrl(pick.audio_path, 3600);
      if (signed.data?.signedUrl) music = { audio: signed.data.signedUrl, start, title: pick.title };
    }
  }

  // o mesmo endereço que o site usa nos links (sem "www")
  const host = origin.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  return {
    slot: due.slot,
    dateKey: brt().key,
    kind,
    text,
    reference,
    kicker: kind === "verse" ? "Versículo do dia" : "Frase do dia",
    style,
    footer: host,
    caption: cfg.caption || DEFAULT_CAPTION,
    music,
    instagram: !!(cfg.igToken && cfg.igUserId),
  };
}

// ---------------------------------------------------------------- Instagram

const IG = "https://graph.instagram.com/v21.0";

async function ig(path: string, token: string, init?: { method?: string; body?: Record<string, string> }) {
  const res = await fetch(`${IG}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
    ...(init?.body ? { body: JSON.stringify(init.body) } : {}),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: { message?: string } };
  if (!res.ok || json.error) throw new Error(json.error?.message ?? `Instagram respondeu ${res.status}`);
  return json;
}

export async function testInstagram(token: string) {
  const me = await ig("/me?fields=user_id,username,account_type", token);
  return { id: String(me["user_id"] ?? me["id"] ?? ""), username: String(me["username"] ?? "") };
}

async function refreshTokenIfNeeded(cfg: AutoConfig) {
  const age = cfg.tokenAt ? Date.now() - new Date(cfg.tokenAt).getTime() : Infinity;
  if (!cfg.igToken || age < 7 * 86400000) return;
  try {
    const res = await fetch(
      `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(cfg.igToken)}`,
    );
    const j = (await res.json()) as { access_token?: string };
    if (j.access_token) await saveConfig({ igToken: j.access_token, tokenAt: new Date().toISOString() });
  } catch {
    /* tenta de novo na próxima vez */
  }
}

export async function uploadUrl(slot: string, ext = "mp4") {
  const tipo = ["mp4", "jpg", "png"].includes(ext) ? ext : "mp4";
  if (!/^[A-Za-z0-9:_-]{3,80}$/.test(slot)) throw new Error("Nome inválido.");
  const path = `auto/${slot}.${tipo}`;
  const r = await supabaseAdmin.storage.from("audio").createSignedUploadUrl(path, { upsert: true });
  if (r.error) throw new Error(r.error.message);
  return r.data.signedUrl;
}

export async function igStart(slot: string, caption: string) {
  const cfg = await getConfig();
  if (!cfg.igToken || !cfg.igUserId) throw new Error("Instagram não conectado.");
  const signed = await supabaseAdmin.storage.from("audio").createSignedUrl(`auto/${slot}.mp4`, 3600);
  if (!signed.data?.signedUrl) throw new Error("Vídeo não encontrado.");
  const r = await ig(`/${cfg.igUserId}/media`, cfg.igToken, {
    method: "POST",
    body: { media_type: "REELS", video_url: signed.data.signedUrl, caption: caption.slice(0, 2200), share_to_feed: "true" },
  });
  return String(r["id"]);
}

export async function igStatus(container: string) {
  const cfg = await getConfig();
  const r = await ig(`/${container}?fields=status_code,status`, cfg.igToken);
  return { code: String(r["status_code"] ?? ""), status: String(r["status"] ?? "") };
}

export async function igPublish(container: string) {
  const cfg = await getConfig();
  const r = await ig(`/${cfg.igUserId}/media_publish`, cfg.igToken, { method: "POST", body: { creation_id: container } });
  return String(r["id"]);
}

export async function finish(slot: string, ok: boolean, info: { mediaId?: string; error?: string; kind?: string }, origin: string) {
  await db
    .from("auto_post_log")
    .update({
      status: ok ? "ok" : "erro",
      media_id: info.mediaId ?? null,
      error: info.error ? info.error.slice(0, 500) : null,
      kind: info.kind ?? null,
      ...(ok ? { video_path: `auto/${slot}.mp4` } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("slot", slot);
  const row = await getLog(slot);
  if (ok) {
    await sendAlert("Postado no Instagram ✅", "O vídeo de hoje foi publicado no seu Instagram.", `${origin}/admin/estudio`).catch(() => undefined);
  } else if ((row?.attempts ?? 0) >= 3) {
    await sendAlert("Não consegui postar ⚠️", `Erro: ${info.error ?? "desconhecido"}`, `${origin}/admin/estudio`).catch(() => undefined);
  }
}

/** Vídeo pronto (sem Instagram conectado): guarda a legenda e avisa no celular. */
export async function ready(slot: string, caption: string, kind: string, origin: string) {
  await db
    .from("auto_post_log")
    .update({
      status: "pronto",
      kind,
      caption: caption.slice(0, 2200),
      video_path: `auto/${slot}.mp4`,
      error: null,
      updated_at: new Date().toISOString(),
    })
    .eq("slot", slot);
  await sendAlert("Vídeo de hoje pronto ☕", "Toque para compartilhar no Instagram e no TikTok.", `${origin}/admin/estudio?aba=auto`).catch(() => undefined);
}

/** Últimos vídeos prontos, com link temporário para ver, baixar e compartilhar. */
export async function readyVideos() {
  const { data } = await db
    .from("auto_post_log")
    .select("slot,status,caption,video_path,updated_at")
    .not("video_path", "is", null)
    .order("updated_at", { ascending: false })
    .limit(7);
  const rows = (data ?? []) as { slot: string; status: string; caption: string | null; video_path: string; updated_at: string }[];
  const out: { slot: string; url: string; caption: string; at: string; posted: boolean }[] = [];
  for (const r of rows) {
    const s = await supabaseAdmin.storage.from("audio").createSignedUrl(r.video_path, 3600);
    if (s.data?.signedUrl) out.push({ slot: r.slot, url: s.data.signedUrl, caption: r.caption ?? "", at: r.updated_at, posted: r.status === "ok" });
  }
  return out;
}

export async function recentLog() {
  const { data } = await db
    .from("auto_post_log")
    .select("slot,status,attempts,error,kind,updated_at")
    .order("updated_at", { ascending: false })
    .limit(10);
  return (data ?? []) as { slot: string; status: string; attempts: number; error: string | null; kind: string | null; updated_at: string }[];
}

// ---------------------------------------------------------------- comentários do Instagram
// O Claude (tarefa de hora em hora, pelo GitHub) lê os comentários novos e responde cada um.
// Usa a mesma chave do Instagram conectada no Estúdio (Automático > conectar Instagram).

export type Comentario = {
  id: string;
  texto: string;
  usuario: string;
  quando: string;
  post: { id: string; legenda: string; link: string };
};

export async function comentariosPendentes(maxPosts = 12): Promise<Comentario[]> {
  const cfg = await getConfig();
  if (!cfg.igToken || !cfg.igUserId) throw new Error("Instagram não conectado.");
  await refreshTokenIfNeeded(cfg);
  const token = (await getConfig()).igToken;
  const eu = (cfg.igUsername || "").toLowerCase();
  const media = await ig(`/${cfg.igUserId}/media?fields=id,caption,permalink,timestamp,comments_count&limit=${maxPosts}`, token);
  const lista = (media["data"] as { id: string; caption?: string; permalink?: string; comments_count?: number }[] | undefined) ?? [];
  const out: Comentario[] = [];
  for (const m of lista) {
    if (!m.comments_count) continue;
    const c = await ig(`/${m.id}/comments?fields=id,text,username,timestamp,replies{username}&limit=50`, token);
    const coms = (c["data"] as { id: string; text?: string; username?: string; timestamp?: string; replies?: { data?: { username?: string }[] } }[] | undefined) ?? [];
    for (const x of coms) {
      const quem = (x.username || "").toLowerCase();
      if (!x.text || (eu && quem === eu)) continue;
      // já respondido pela conta? pula
      if ((x.replies?.data ?? []).some((r) => (r.username || "").toLowerCase() === eu)) continue;
      out.push({
        id: x.id,
        texto: x.text.slice(0, 1000),
        usuario: x.username || "",
        quando: x.timestamp || "",
        post: { id: m.id, legenda: (m.caption || "").slice(0, 300), link: m.permalink || "" },
      });
    }
  }
  return out;
}

export async function responderComentario(id: string, mensagem: string) {
  const cfg = await getConfig();
  if (!cfg.igToken) throw new Error("Instagram não conectado.");
  if (!/^\d+$/.test(id)) throw new Error("Comentário inválido.");
  const texto = mensagem.trim().slice(0, 900);
  if (!texto) throw new Error("Resposta vazia.");
  const r = await ig(`/${id}/replies`, cfg.igToken, { method: "POST", body: { message: texto } });
  return String(r["id"] ?? "");
}
