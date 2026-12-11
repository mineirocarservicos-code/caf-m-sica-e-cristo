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
