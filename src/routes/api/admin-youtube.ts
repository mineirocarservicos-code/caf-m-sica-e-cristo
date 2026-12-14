import { createFileRoute } from "@tanstack/react-router";

// Painel: quais músicas já têm vídeo do YouTube (e se já foi agendado/publicado).
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export const Route = createFileRoute("/api/admin-youtube")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        const y = await import("@/lib/youtube.server");
        return json({ videos: await y.lerYoutube() });
      },
    },
  },
});
