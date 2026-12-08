import { createFileRoute } from "@tanstack/react-router";

// Painel: configurar os avisos de novo cadastro (aparelho, e-mail) e testar.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/admin-alertas")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        const { getAlertConfig } = await import("@/lib/signup-alert.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
        const cfg = await getAlertConfig();
        const { count } = await db.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("admin_alert", true);
        return json({ email: cfg.email, hasKey: !!cfg.resendKey, devices: count ?? 0 });
      },
      POST: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        try {
          const m = await import("@/lib/signup-alert.server");
          const body = (await request.json()) as {
            action?: "device" | "config" | "test";
            on?: boolean;
            subscription?: { endpoint: string; keys: { p256dh: string; auth: string } };
            email?: string;
            resendKey?: string;
          };
          if (body.action === "device" && body.subscription) {
            await m.markAdminDevice(body.subscription, request.headers.get("user-agent") ?? "", body.on !== false);
            return json({ ok: true });
          }
          if (body.action === "config") {
            await m.saveAlertConfig({
              ...(body.email !== undefined ? { email: body.email } : {}),
              ...(body.resendKey ? { resendKey: body.resendKey } : {}),
            });
            return json({ ok: true });
          }
          if (body.action === "test") {
            const r = await m.sendAlert("Teste de aviso ☕", "Se você recebeu isto, os avisos de novo cadastro estão funcionando.", `${new URL(request.url).origin}/admin/contas`);
            return json({ ok: true, ...r });
          }
          return json({ error: "Ação inválida" }, 400);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 400);
        }
      },
    },
  },
});
