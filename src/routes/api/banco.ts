import { createFileRoute } from "@tanstack/react-router";

// API do painel para o banco de dados:
//   GET  /api/banco  → lista as atualizações (aplicadas e pendentes)
//   POST /api/banco  → aplica as pendentes
// Só o administrador logado pode usar.

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/banco")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const m = await import("@/lib/migrations.server");
        const denied = await m.requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        try {
          return json({ migrations: await m.migrationStatus() });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 500);
        }
      },
      POST: async ({ request }) => {
        const m = await import("@/lib/migrations.server");
        const denied = await m.requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        try {
          const result = await m.applyPending();
          return json(result, result.error ? 500 : 200);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 500);
        }
      },
    },
  },
});
