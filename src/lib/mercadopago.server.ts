// Pagamento do plano Pro pelo Mercado Pago (assinatura mensal de R$ 9,90).
// O token fica no segredo MERCADOPAGO_ACCESS_TOKEN (nunca no código).

const API = "https://api.mercadopago.com";
export const PRO_PRICE = 9.9;
const GRACE_DAYS = 3; // tolerância para o débito cair

function token(): string {
  const t = process.env["MERCADOPAGO_ACCESS_TOKEN"];
  if (!t) throw new Error("Pagamento ainda não configurado (falta o MERCADOPAGO_ACCESS_TOKEN).");
  return t;
}

async function mp<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token()}`,
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* resposta sem JSON */
  }
  if (!res.ok) {
    const msg = (body as { message?: string } | null)?.message ?? `Mercado Pago respondeu ${res.status}`;
    throw new Error(msg);
  }
  return body as T;
}

export type Preapproval = {
  id: string;
  status: string; // pending | authorized | paused | cancelled
  external_reference?: string | null;
  payer_email?: string | null;
  next_payment_date?: string | null;
  summarized?: { last_charged_date?: string | null } | null;
};

/** Cria a assinatura e devolve o endereço para a pessoa pagar. */
export async function createSubscription(opts: { userId: string; email: string; origin: string }) {
  const r = await mp<{ id: string; init_point: string }>("/preapproval", {
    method: "POST",
    body: JSON.stringify({
      reason: "Café, Música e Cristo Pro",
      external_reference: opts.userId,
      payer_email: opts.email,
      back_url: `${opts.origin}/conta?assinatura=ok`,
      notification_url: `${opts.origin}/api/mp-webhook`,
      status: "pending",
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: PRO_PRICE,
        currency_id: "BRL",
      },
    }),
  });
  return { id: r.id, url: r.init_point };
}

export function getPreapproval(id: string) {
  return mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`);
}

export function getAuthorizedPayment(id: string) {
  return mp<{ preapproval_id?: string; status?: string }>(`/authorized_payments/${encodeURIComponent(id)}`);
}

const DAY = 86400000;

/** Libera ou mantém o Pro conforme o estado da assinatura (pode rodar várias vezes sem problema). */
export async function applyPreapproval(pre: Preapproval): Promise<{ userId: string | null; action: string }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // a tabela de perfis não está nos tipos gerados: usa a mesma forma solta dos outros avisos do servidor
  const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  let userId = pre.external_reference ?? null;
  if (!userId && pre.payer_email) {
    const { data } = await db.from("profiles").select("user_id").ilike("email", pre.payer_email).maybeSingle();
    userId = (data as { user_id?: string } | null)?.user_id ?? null;
  }
  if (!userId) return { userId: null, action: "sem usuário" };

  if (pre.status !== "authorized") {
    // cancelada/pausada/pendente: não mexe; o Pro já pago vale até a data de fim
    return { userId, action: `status ${pre.status}` };
  }
  const charged = pre.summarized?.last_charged_date ? new Date(pre.summarized.last_charged_date).getTime() : null;
  const until = new Date(
    charged
      ? charged + (30 + GRACE_DAYS) * DAY
      : pre.next_payment_date
        ? new Date(pre.next_payment_date).getTime() + GRACE_DAYS * DAY
        : Date.now() + GRACE_DAYS * DAY,
  );
  const { data: cur } = await db.from("profiles").select("plan_until").eq("user_id", userId).maybeSingle();
  const curUntil = (cur as { plan_until?: string | null } | null)?.plan_until;
  // nunca encurta um Pro que já tem data maior (ex.: convite ou ajuste do administrador)
  const final = curUntil && new Date(curUntil) > until ? new Date(curUntil) : until;
  const { error } = await db.from("profiles").update({ plan: "pro", plan_until: final.toISOString() }).eq("user_id", userId);
  if (error) throw new Error(error.message);
  return { userId, action: `pro até ${final.toISOString()}` };
}

// ---------------------------------------------------------------------------
// Pix de pagamento único: o Pro vale 30 dias; para continuar, a pessoa paga de novo.
// ---------------------------------------------------------------------------

export const PRO_DAYS = 30;

export type MpPayment = {
  id: number | string;
  status: string; // approved | pending | ...
  external_reference?: string | null;
  date_approved?: string | null;
  point_of_interaction?: {
    transaction_data?: { qr_code?: string; qr_code_base64?: string; ticket_url?: string };
  } | null;
};

/** Cria uma cobrança Pix (valor em reais) e devolve o QR Code e o "copia e cola". */
export async function createPixCharge(opts: { amount: number; description: string; reference: string; email: string; origin: string }) {
  const p = await mp<MpPayment>("/v1/payments", {
    method: "POST",
    headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({
      transaction_amount: opts.amount,
      description: opts.description,
      payment_method_id: "pix",
      external_reference: opts.reference,
      notification_url: `${opts.origin}/api/mp-webhook`,
      date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString().replace("Z", "-00:00"),
      payer: { email: opts.email },
    }),
  });
  const t = p.point_of_interaction?.transaction_data;
  if (!t?.qr_code) throw new Error("O Mercado Pago não devolveu o código Pix. Tente de novo.");
  return { id: String(p.id), code: t.qr_code, qr: t.qr_code_base64 ?? null, ticketUrl: t.ticket_url ?? null };
}

/** Cobrança do Pro (R$ 9,90, 30 dias). */
export function createPixPayment(opts: { userId: string; email: string; origin: string }) {
  return createPixCharge({ amount: PRO_PRICE, description: `Café, Música e Cristo Pro (${PRO_DAYS} dias)`, reference: opts.userId, email: opts.email, origin: opts.origin });
}

export function getPayment(id: string) {
  return mp<MpPayment>(`/v1/payments/${encodeURIComponent(id)}`);
}

/** Pagamento aprovado: soma 30 dias ao Pro (a partir de hoje, ou do fim do Pro atual se ainda estiver ativo). */
export async function applyPayment(pay: MpPayment): Promise<{ userId: string | null; action: string }> {
  if (pay.external_reference?.startsWith("prod:")) return applyProductPayment(pay);
  const userId = pay.external_reference ?? null;
  if (!userId) return { userId: null, action: "sem usuário" };
  if (pay.status !== "approved") return { userId, action: `status ${pay.status}` };

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

  // cada pagamento só vale uma vez (o Mercado Pago pode avisar mais de uma vez)
  const mark = await db.from("app_secrets").insert({ key: `mp_pay_${pay.id}`, value: userId });
  if (mark.error) {
    if ((mark.error as { code?: string }).code === "23505") return { userId, action: "já aplicado" };
    throw new Error(mark.error.message);
  }

  const { data: cur } = await db.from("profiles").select("plan,plan_until").eq("user_id", userId).maybeSingle();
  const row = cur as { plan?: string; plan_until?: string | null } | null;
  const now = Date.now();
  const activeUntil = row?.plan === "pro" && row.plan_until ? new Date(row.plan_until).getTime() : 0;
  const base = Math.max(now, activeUntil);
  const until = new Date(base + PRO_DAYS * DAY);
  const { error } = await db.from("profiles").update({ plan: "pro", plan_until: until.toISOString() }).eq("user_id", userId);
  if (error) {
    await db.from("app_secrets").delete().eq("key", `mp_pay_${pay.id}`); // deixa o Mercado Pago tentar de novo
    throw new Error(error.message);
  }
  return { userId, action: `pro até ${until.toISOString()}` };
}

/** Pix de produto aprovado: marca o pedido como pago (o arquivo é liberado na hora pelo site). */
export async function applyProductPayment(pay: MpPayment): Promise<{ userId: string | null; action: string }> {
  const orderId = (pay.external_reference ?? "").slice("prod:".length);
  if (!orderId) return { userId: null, action: "sem pedido" };
  if (pay.status !== "approved") return { userId: null, action: `status ${pay.status}` };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, error } = await db
    .from("product_orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("user_id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  const userId = (data as { user_id?: string } | null)?.user_id ?? null;
  return { userId, action: userId ? "produto liberado" : "já aplicado" };
}
