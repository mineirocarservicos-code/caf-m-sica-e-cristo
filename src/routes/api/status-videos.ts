import { createFileRoute } from "@tanstack/react-router";
import { storyKey } from "@/lib/storyKey";

// Vídeos de Status já prontos, feitos pelo GitHub Actions (.github/workflows/videos-status.yml).
// GET  → lista as músicas que precisam de vídeo novo (dados públicos das músicas publicadas).
// POST → (só o GitHub deste projeto) pede endereços para enviar os arquivos e registra o vídeo pronto.

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

type Row = {
  id: string;
  slug: string;
  title: string;
  artist: string | null;
  audio_path: string | null;
  cover_path: string | null;
  lyrics: string | null;
  lyrics_sync: unknown;
  duration_seconds: number | null;
  story_video: { key?: string; bin?: string; idx?: string; autosync?: boolean } | null;
};

const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");

async function list(request: Request) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("songs")
    .select("id, slug, title, artist, audio_path, cover_path, lyrics, lyrics_sync, duration_seconds, story_video")
    .eq("is_published", true)
    .not("audio_path", "is", null);
  if (error) return json({ error: error.message }, 500);
  const origin = new URL(request.url).origin;
  const all = new URL(request.url).searchParams.get("todas") === "1";
  const songs = ((data ?? []) as unknown as Row[])
    .map((s) => ({ s, key: storyKey(s) }))
    .filter(({ s, key }) => {
      if (all || s.story_video?.key !== key) return true;
      // tem letra mas ainda não foi sincronizada: tenta sincronizar sozinho (uma vez)
      const synced = Array.isArray(s.lyrics_sync) && s.lyrics_sync.length > 0;
      return !synced && !!s.lyrics?.trim() && !s.story_video?.autosync;
    })
    .map(({ s, key }) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      artist: s.artist?.trim() || "Dani",
      audio: `${origin}/f/audio/${enc(s.audio_path!)}`,
      cover: s.cover_path ? `${origin}/f/covers/${enc(s.cover_path)}` : null,
      cues: Array.isArray(s.lyrics_sync) ? s.lyrics_sync : [],
      lyrics: s.lyrics ?? "",
      url: `${origin}/m/${s.slug}`,
      key,
    }));
  return json({ songs });
}

async function post(request: Request) {
  const { isFromOurGithub } = await import("@/lib/githubOidc.server");
  if (!(await isFromOurGithub(request))) return json({ error: "Não autorizado" }, 401);
  const body = (await request.json()) as {
    action?: string;
    songId?: string;
    key?: string;
    cues?: { t: number; text: string }[];
    triedSync?: boolean;
  };
  if (!body.songId || !body.key || !/^[a-z0-9]+$/.test(body.key)) return json({ error: "Dados inválidos" }, 400);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const bucket = supabaseAdmin.storage.from("audio");
  const bin = `status/${body.songId}/${body.key}.bin`;
  const idx = `status/${body.songId}/${body.key}.json`;

  if (body.action === "upload") {
    const a = await bucket.createSignedUploadUrl(bin, { upsert: true });
    const b = await bucket.createSignedUploadUrl(idx, { upsert: true });
    if (a.error || b.error) return json({ error: (a.error ?? b.error)?.message }, 500);
    return json({ bin: a.data.signedUrl, idx: b.data.signedUrl });
  }

  if (body.action === "done") {
    const { data: old } = await supabaseAdmin
      .from("songs")
      .select("id, slug, title, artist, audio_path, cover_path, lyrics_sync, story_video")
      .eq("id", body.songId)
      .maybeSingle();
    if (!old) return json({ error: "Música não encontrada" }, 404);
    const row = old as unknown as Row;
    const autosync = body.triedSync ? { autosync: true } : {};
    const update: Record<string, unknown> = { story_video: { key: body.key, bin, idx, ...autosync } };
    // letra sincronizada automaticamente: só grava se ainda não houver uma marcada à mão
    const hasManual = Array.isArray(row.lyrics_sync) && row.lyrics_sync.length > 0;
    if (!hasManual && Array.isArray(body.cues) && body.cues.length) {
      const cues = body.cues
        .filter((c) => typeof c?.t === "number" && typeof c?.text === "string")
        .map((c) => ({ t: Math.round(c.t * 100) / 100, text: c.text.slice(0, 300) }));
      update["lyrics_sync"] = cues;
      // a "impressão digital" passa a incluir a letra que acabou de ser usada no vídeo
      update["story_video"] = { key: storyKey({ ...row, lyrics_sync: cues }), bin, idx, ...autosync };
    }
    const { error } = await supabaseAdmin
      .from("songs")
      .update(update as never)
      .eq("id", body.songId);
    if (error) return json({ error: error.message }, 500);
    // apaga o vídeo antigo
    const prev = (old as { story_video?: { bin?: string; idx?: string } | null } | null)?.story_video;
    const remove = [prev?.bin, prev?.idx].filter((p): p is string => !!p && p !== bin && p !== idx);
    if (remove.length) await bucket.remove(remove);
    return json({ ok: true });
  }
  return json({ error: "Ação desconhecida" }, 400);
}

export const Route = createFileRoute("/api/status-videos")({
  server: { handlers: { GET: ({ request }) => list(request), POST: ({ request }) => post(request) } },
});
