import { createFileRoute } from "@tanstack/react-router";

// O Mercado Pago avisa aqui quando uma assinatura muda ou um débito acontece.
// Não confiamos no aviso: consultamos a assinatura direto na API do Mercado Pago antes de liberar o Pro.
function ok(body: unknown = { ok: true }) {
  return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
}

async function handle(request: Request) {
  const url = new URL(request.url);
  let type = url.searchParams.get("type") ?? url.searchParams.get("topic");
  let id = url.searchParams.get("data.id") ?? url.searchParams.get("id");
  if (!id && request.method === "POST") {
    try {
      const b = (await request.json()) as { type?: string; topic?: string; data?: { id?: string | number }; id?: string | number };
      type = type ?? b.type ?? b.topic ?? null;
      id = b.data?.id != null ? String(b.data.id) : b.id != null ? String(b.id) : null;
    } catch {
      /* sem corpo */
    }
  }
  if (!type || !id) return ok({ ignored: true });
  const mpLib = await import("@/lib/mercadopago.server");
  try {
    if (type === "subscription_preapproval" || type === "preapproval") {
      const r = await mpLib.applyPreapproval(await mpLib.getPreapproval(id));
      return ok(r);
    }
    if (type === "payment") {
      const r = await mpLib.applyPayment(await mpLib.getPayment(id));
      return ok(r);
    }
    if (type === "subscription_authorized_payment" || type === "authorized_payment") {
      const p = await mpLib.getAuthorizedPayment(id);
      if (!p.preapproval_id) return ok({ ignored: true });
      const r = await mpLib.applyPreapproval(await mpLib.getPreapproval(p.preapproval_id));
      return ok(r);
    }
  } catch (e) {
    // erro nosso: devolve 500 para o Mercado Pago tentar de novo mais tarde
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "erro" }), { status: 500 });
  }
  return ok({ ignored: type });
}

export const Route = createFileRoute("/api/mp-webhook")({
  server: { handlers: { POST: ({ request }) => handle(request), GET: ({ request }) => handle(request) } },
});
