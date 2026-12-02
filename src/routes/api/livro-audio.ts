import { createFileRoute } from "@tanstack/react-router";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BOOK_VOICE, audioFile, bookAudioKey } from "@/lib/bookAudio";

// a tabela books é nova e ainda não está nos tipos gerados pelo Lovable
const admin = async () =>
  (await import("@/integrations/supabase/client.server")).supabaseAdmin as unknown as SupabaseClient;

// Narração do e-book, feita pelo GitHub Actions (.github/workflows/narracao-livro.yml).
// GET  → livros que precisam de narração nova (o texto mudou ou ainda não tem).
// POST → (só o GitHub deste projeto) endereços para enviar os áudios e registrar o resultado.

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

type Row = { id: string; title: string; text_path: string | null; audio: { key?: string; dir?: string } | null };

async function list(request: Request) {
  const supabaseAdmin = await admin();
  const { data, error } = await supabaseAdmin.from("books").select("id, title, text_path, audio");
  if (error) return json({ error: error.message }, 500);
  const origin = new URL(request.url).origin;
  const all = new URL(request.url).searchParams.get("todos") === "1";
  const books = ((data ?? []) as unknown as Row[])
    .filter((b) => !!b.text_path)
    .map((b) => ({ b, key: bookAudioKey(b.text_path!) }))
    .filter(({ b, key }) => all || b.audio?.key !== key)
    .map(({ b, key }) => ({
      id: b.id,
      title: b.title,
      text: `${origin}/f/covers/${b.text_path!.split("/").map(encodeURIComponent).join("/")}`,
      voice: BOOK_VOICE,
      key,
    }));
  return json({ books });
}

async function post(request: Request) {
  const { isFromOurGithub } = await import("@/lib/githubOidc.server");
  if (!(await isFromOurGithub(request))) return json({ error: "Não autorizado" }, 401);
  const body = (await request.json()) as { action?: string; bookId?: string; key?: string; pages?: number[] };
  if (!body.bookId || !body.key || !/^[a-z0-9]+$/.test(body.key)) return json({ error: "Dados inválidos" }, 400);
  const supabaseAdmin = await admin();
  const bucket = supabaseAdmin.storage.from("covers");
  const dir = `livros/${body.bookId}/audio-${body.key}`;

  if (body.action === "upload") {
    const pages = (body.pages ?? []).filter((n) => Number.isInteger(n) && n > 0 && n < 2000);
    const urls: Record<string, string> = {};
    for (const n of pages) {
      const r = await bucket.createSignedUploadUrl(audioFile(dir, n), { upsert: true });
      if (r.error) return json({ error: r.error.message }, 500);
      urls[n] = r.data.signedUrl;
    }
    return json({ urls });
  }

  if (body.action === "done") {
    const { data: old } = await supabaseAdmin.from("books").select("audio").eq("id", body.bookId).maybeSingle();
    const pages = (body.pages ?? []).map((v) => (v ? 1 : 0));
    const { error } = await supabaseAdmin
      .from("books")
      .update({ audio: { key: body.key, dir, voice: BOOK_VOICE, pages } } as never)
      .eq("id", body.bookId);
    if (error) return json({ error: error.message }, 500);
    // apaga a narração antiga
    const prevDir = (old as { audio?: { dir?: string } | null } | null)?.audio?.dir;
    if (prevDir && prevDir !== dir) {
      const { data: files } = await bucket.list(prevDir, { limit: 2000 });
      const paths = (files ?? []).map((f) => `${prevDir}/${f.name}`);
      for (let i = 0; i < paths.length; i += 100) await bucket.remove(paths.slice(i, i + 100));
    }
    return json({ ok: true });
  }
  return json({ error: "Ação desconhecida" }, 400);
}

export const Route = createFileRoute("/api/livro-audio")({
  server: { handlers: { GET: ({ request }) => list(request), POST: ({ request }) => post(request) } },
});
