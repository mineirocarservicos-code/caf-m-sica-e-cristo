import { createFileRoute } from "@tanstack/react-router";

// Atualização automática do banco: o site chama esta rota sozinho.
// Só aplica os arquivos de db/migrations do próprio código que ainda faltam.
export const Route = createFileRoute("/api/banco-auto")({
  server: {
    handlers: {
      POST: async () => {
        try {
          const { autoApply } = await import("@/lib/migrations.server");
          const result = await autoApply();
          return new Response(JSON.stringify(result), {
            status: result.error ? 500 : 200,
            headers: { "content-type": "application/json", "cache-control": "no-store" },
          });
        } catch (e) {
          return new Response(
            JSON.stringify({ error: e instanceof Error ? e.message : "Erro" }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
