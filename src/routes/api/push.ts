import { createFileRoute } from "@tanstack/react-router";

// Público: chave para o navegador se inscrever, e inscrever/cancelar o aparelho.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/push")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { getVapid } = await import("@/lib/push.server");
          return json({ publicKey: (await getVapid()).publicKey });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 500);
        }
      },
      POST: async ({ request }) => {
        try {
          const m = await import("@/lib/push.server");
          const body = (await request.json()) as {
            action?: "subscribe" | "unsubscribe" | "link";
            subscription?: { endpoint: string; keys: { p256dh: string; auth: string } };
          };
          if (!body.subscription?.endpoint) return json({ error: "Inscrição inválida" }, 400);
          // se a pessoa estiver com a conta aberta, liga o aparelho a ela (lembrete do devocional)
          let userId: string | null = null;
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (token) {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            userId = (await supabaseAdmin.auth.getUser(token)).data.user?.id ?? null;
          }
          if (body.action === "link") {
            if (userId) await m.linkSubscription(body.subscription.endpoint, userId);
            return json({ ok: true });
          }
          if (body.action === "unsubscribe") {
            await m.removeSubscription(body.subscription.endpoint);
          } else {
            await m.saveSubscription({
              ...body.subscription,
              userAgent: request.headers.get("user-agent") ?? "",
              userId,
            });
          }
          return json({ ok: true });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 400);
        }
      },
    },
  },
});
