import { createFileRoute } from "@tanstack/react-router";

// Chamado pelo próprio site logo depois de a pessoa criar a conta: avisa o administrador.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/novo-cadastro")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (!token) return json({ error: "sem login" }, 401);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.auth.getUser(token);
          if (error || !data.user) return json({ error: "sessão inválida" }, 401);
          const { notifyNewSignup } = await import("@/lib/signup-alert.server");
          const r = await notifyNewSignup(data.user.id, new URL(request.url).origin);
          return json({ ok: true, ...r });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 500);
        }
      },
    },
  },
});
