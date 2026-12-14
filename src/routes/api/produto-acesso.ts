import { createFileRoute } from "@tanstack/react-router";

// Confere se a pessoa já pagou o produto e, se sim, devolve um link temporário para baixar o arquivo.
// Se o Pix foi pago mas o aviso do Mercado Pago ainda não chegou, consulta o pagamento na hora.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/produto-acesso")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (!token) return json({ paid: false }, 401);
          const body = (await request.json().catch(() => ({}))) as { productId?: string };
          if (!body.productId) return json({ paid: false }, 400);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: u, error: ue } = await supabaseAdmin.auth.getUser(token);
          if (ue || !u.user) return json({ paid: false }, 401);
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
          const { data: orders } = await db
            .from("product_orders")
            .select("id,status,mp_payment_id")
            .eq("product_id", body.productId)
            .eq("user_id", u.user.id)
            .order("created_at", { ascending: false })
            .limit(5);
          let list = (orders as { id: string; status: string; mp_payment_id: string | null }[] | null) ?? [];
          if (!list.some((o) => o.status === "paid")) {
            const pend = list.find((o) => o.status === "pending" && o.mp_payment_id);
            if (pend?.mp_payment_id) {
              const mpLib = await import("@/lib/mercadopago.server");
              const pay = await mpLib.getPayment(pend.mp_payment_id);
              if (pay.status === "approved") {
                await mpLib.applyProductPayment({ ...pay, external_reference: `prod:${pend.id}` });
                list = list.map((o) => (o.id === pend.id ? { ...o, status: "paid" } : o));
              }
            }
          }
          if (!list.some((o) => o.status === "paid")) return json({ paid: false });
          const { data: p } = await db.from("products").select("name,file_path").eq("id", body.productId).maybeSingle();
          const prod = p as { name: string; file_path: string | null } | null;
          if (!prod?.file_path) return json({ paid: true, url: null });
          const ext = prod.file_path.split(".").pop() ?? "pdf";
          const nome = `${prod.name.replace(/[^\p{L}\p{N} ._-]/gu, "").trim() || "produto"}.${ext}`;
          const signed = await supabaseAdmin.storage.from("audio").createSignedUrl(prod.file_path, 600, { download: nome });
          return json({ paid: true, url: signed.data?.signedUrl ?? null });
        } catch (e) {
          return json({ paid: false, error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
    },
  },
});
