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
  lyrics_sync: unknown;
  duration_seconds: number | null;
  story_video: { key?: string; bin?: string; idx?: string } | null;
};

const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");

async function list(request: Request) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("songs")
    .select("id, slug, title, artist, audio_path, cover_path, lyrics_sync, duration_seconds, story_video")
    .eq("is_published", true)
    .not("audio_path", "is", null);
  if (error) return json({ error: error.message }, 500);
  const origin = new URL(request.url).origin;
  const all = new URL(request.url).searchParams.get("todas") === "1";
  const songs = ((data ?? []) as unknown as Row[])
    .map((s) => ({ s, key: storyKey(s) }))
    .filter(({ s, key }) => all || s.story_video?.key !== key)
    .map(({ s, key }) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      artist: s.artist?.trim() || "Dani",
      audio: `${origin}/f/audio/${enc(s.audio_path!)}`,
      cover: s.cover_path ? `${origin}/f/covers/${enc(s.cover_path)}` : null,
      cues: Array.isArray(s.lyrics_sync) ? s.lyrics_sync : [],
      url: `${origin}/m/${s.slug}`,
      key,
    }));
  return json({ songs });
}

async function post(request: Request) {
  const { isFromOurGithub } = await import("@/lib/githubOidc.server");
  if (!(await isFromOurGithub(request))) return json({ error: "Não autorizado" }, 401);
  const body = (await request.json()) as { action?: string; songId?: string; key?: string };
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
    const { data: old } = await supabaseAdmin.from("songs").select("story_video").eq("id", body.songId).maybeSingle();
    const { error } = await supabaseAdmin
      .from("songs")
      .update({ story_video: { key: body.key, bin, idx } } as never)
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
