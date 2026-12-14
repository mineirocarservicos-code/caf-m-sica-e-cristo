import { createFileRoute } from "@tanstack/react-router";

// Mapa do site para o Google: páginas fixas + músicas, playlists, produtos e conteúdos publicados.
const ORIGIN = "https://cafemusicaecristo.com.br";

const STATIC = [
  "/",
  "/musicas",
  "/lancamentos",
  "/playlists",
  "/livro",
  "/biblia",
  "/versiculo-do-dia",
  "/livros",
  "/planos",
  "/devocional",
  "/podcast",
  "/blog",
  "/sobre",
  "/recomendo",
];

function url(loc: string, lastmod?: string | null) {
  return `<url><loc>${ORIGIN}${loc}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}</url>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
        const pick = async (table: string, prefix: string) => {
          const { data } = await db.from(table).select("slug, updated_at").eq("is_published", true);
          return ((data ?? []) as { slug: string; updated_at: string }[]).map((r) => url(`${prefix}${r.slug}`, r.updated_at));
        };
        const parts = await Promise.all([
          pick("songs", "/m/"),
          pick("playlists", "/p/"),
          pick("products", "/recomendo/"),
          pick("posts", "/blog/"),
          pick("devotionals", "/devocional/"),
        ]);
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[
          ...STATIC.map((s) => url(s)),
          ...parts.flat(),
        ].join("")}</urlset>`;
        return new Response(xml, {
          headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
        });
      },
    },
  },
});
