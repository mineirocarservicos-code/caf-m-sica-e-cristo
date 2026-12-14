import { createFileRoute } from "@tanstack/react-router";

// A pessoa logada toca em "Pagar com Pix" num produto do Recomendo: cria o pedido e a cobrança Pix do valor do produto.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/produto-pix")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (!token) return json({ error: "Entre na sua conta para comprar." }, 401);
          const body = (await request.json().catch(() => ({}))) as { productId?: string };
          if (!body.productId) return json({ error: "Produto não informado." }, 400);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: u, error: ue } = await supabaseAdmin.auth.getUser(token);
          if (ue || !u.user?.email) return json({ error: "Sessão inválida. Entre de novo." }, 401);
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
          const { data: p } = await db
            .from("products")
            .select("id,name,price_cents,sell_direct,file_path,is_published,stock")
            .eq("id", body.productId)
            .maybeSingle();
          const prod = p as { id: string; name: string; price_cents: number | null; sell_direct: boolean; file_path: string | null; is_published: boolean; stock: number | null } | null;
          if (!prod || !prod.is_published || !prod.sell_direct || !prod.file_path || !prod.price_cents || prod.price_cents < 100) {
            return json({ error: "Este produto não está à venda por Pix." }, 400);
          }
          // já comprou? então só libera o download
          const { data: ja } = await db.from("product_orders").select("id").eq("product_id", prod.id).eq("user_id", u.user.id).eq("status", "paid").limit(1);
          if ((ja as unknown[] | null)?.length) return json({ paid: true });
          const { data: order, error: oe } = await db
            .from("product_orders")
            .insert({ product_id: prod.id, user_id: u.user.id, amount_cents: prod.price_cents })
            .select("id")
            .single();
          if (oe || !order) return json({ error: "Não foi possível criar o pedido." }, 500);
          const orderId = (order as { id: string }).id;
          const { createPixCharge } = await import("@/lib/mercadopago.server");
          const origin = process.env["SITE_ORIGIN"] || new URL(request.url).origin;
          const pix = await createPixCharge({
            amount: Math.round(prod.price_cents) / 100,
            description: `Café, Música e Cristo: ${prod.name}`.slice(0, 200),
            reference: `prod:${orderId}`,
            email: u.user.email,
            origin,
          });
          await db.from("product_orders").update({ mp_payment_id: pix.id }).eq("id", orderId);
          return json({ orderId, code: pix.code, qr: pix.qr, id: pix.id });
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Não foi possível gerar o Pix." }, 500);
        }
      },
    },
  },
});
