import { createFileRoute } from "@tanstack/react-router";

// A pessoa logada toca em "Pagar com Pix": cria a cobrança de R$ 9,90 e devolve o QR Code.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/pix")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (!token) return json({ error: "Entre na sua conta para pagar." }, 401);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.auth.getUser(token);
          if (error || !data.user?.email) return json({ error: "Sessão inválida. Entre de novo." }, 401);
          const { createPixPayment } = await import("@/lib/mercadopago.server");
          const origin = process.env["SITE_ORIGIN"] || new URL(request.url).origin;
          const pix = await createPixPayment({ userId: data.user.id, email: data.user.email, origin });
          return json(pix);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Não foi possível gerar o Pix." }, 500);
        }
      },
    },
  },
});
