import { createFileRoute } from "@tanstack/react-router";

// Envia o que estiver na hora (versículo do dia e mensagens agendadas).
// Pode ser chamada várias vezes: cada envio acontece uma única vez.
async function run() {
  try {
    const { runDue } = await import("@/lib/push.server");
    const r = await runDue();
    return new Response(JSON.stringify(r), {
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/push-cron")({
  server: { handlers: { GET: run, POST: run } },
});
