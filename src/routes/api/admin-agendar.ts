import { createFileRoute } from "@tanstack/react-router";

// Estúdio (só admin): programar a publicação de um vídeo/imagem no Metricool.
// GET  → últimos pedidos da fila (com o status).
// POST → { action: "envio", ext } pede o endereço para enviar o arquivo
//        { action: "criar", id, ext, quando, redes, legenda, titulo } grava o pedido na fila
//        { action: "cancelar", id }
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

async function quemE(request: Request) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data } = await supabaseAdmin.auth.getUser(token);
  return data.user?.email ?? data.user?.id ?? "admin";
}

export const Route = createFileRoute("/api/admin-agendar")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        const f = await import("@/lib/fila.server");
        return json({ pedidos: await f.listar(15) });
      },
      POST: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        try {
          const f = await import("@/lib/fila.server");
          const b = (await request.json()) as Record<string, unknown>;
          if (b["action"] === "envio") {
            const ext = b["ext"] === "png" ? "png" : "mp4";
            const id = f.novoId();
            return json({ id, ext, url: await f.urlEnvio(id, ext) });
          }
          if (b["action"] === "criar") {
            const p = await f.criar({
              id: String(b["id"] ?? ""),
              ext: String(b["ext"] ?? "mp4"),
              quando: String(b["quando"] ?? ""),
              redes: b["redes"],
              legenda: String(b["legenda"] ?? ""),
              titulo: String(b["titulo"] ?? ""),
              por: await quemE(request),
            });
            return json({ ok: true, pedido: p });
          }
          if (b["action"] === "cancelar") {
            await f.marcar(String(b["id"] ?? ""), { status: "cancelado" });
            return json({ ok: true });
          }
          return json({ error: "Ação inválida" }, 400);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 400);
        }
      },
    },
  },
});
