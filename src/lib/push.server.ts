// Notificações push (Web Push) — só roda no servidor do site.
// Implementado com WebCrypto (funciona no Cloudflare Worker do Lovable), sem bibliotecas:
// - chaves VAPID geradas automaticamente e guardadas em public.app_secrets
// - criptografia do conteúdo no padrão aes128gcm (RFC 8291 / RFC 8188)
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const db = supabaseAdmin as unknown as {
  from: (t: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

import { b64url, encryptPayload, vapidHeader } from "./webpush";

// ---------------- chaves VAPID ----------------

type Vapid = { publicKey: string; privateJwk: JsonWebKey };
let vapidCache: Vapid | null = null;

export async function getVapid(): Promise<Vapid> {
  if (vapidCache) return vapidCache;
  const { data } = await db.from("app_secrets").select("value").eq("key", "vapid").maybeSingle();
  if (data?.value) {
    vapidCache = JSON.parse(data.value) as Vapid;
    return vapidCache;
  }
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const raw = await crypto.subtle.exportKey("raw", pair.publicKey);
  const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  const created: Vapid = { publicKey: b64url(raw), privateJwk: jwk };
  // se dois pedidos gerarem ao mesmo tempo, fica valendo o primeiro gravado
  await db.from("app_secrets").upsert({ key: "vapid", value: JSON.stringify(created) }, { onConflict: "key", ignoreDuplicates: true });
  const { data: again } = await db.from("app_secrets").select("value").eq("key", "vapid").maybeSingle();
  vapidCache = again?.value ? (JSON.parse(again.value) as Vapid) : created;
  return vapidCache;
}

async function vapidAuthHeader(endpoint: string): Promise<string> {
  const { publicKey, privateJwk } = await getVapid();
  return vapidHeader(endpoint, publicKey, privateJwk);
}

// ---------------- envio ----------------

export type PushContent = { title: string; body: string; url: string; tag?: string; alert?: boolean };

type Sub = { id: string; endpoint: string; p256dh: string; auth: string };

async function sendOne(sub: Sub, content: PushContent): Promise<"ok" | "gone" | "error"> {
  try {
    const body = await encryptPayload(sub.p256dh, sub.auth, JSON.stringify(content));
    const res = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        Authorization: await vapidAuthHeader(sub.endpoint),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: "86400",
        Urgency: content.alert ? "high" : "normal",
      },
      body: body as BodyInit,
    });
    if (res.status === 404 || res.status === 410) return "gone";
    return res.ok ? "ok" : "error";
  } catch {
    return "error";
  }
}

export async function sendToAll(content: PushContent): Promise<{ sent: number; failed: number }> {
  const { data } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth");
  const subs = (data ?? []) as Sub[];
  let sent = 0;
  let failed = 0;
  const gone: string[] = [];
  const ok: string[] = [];
  // envia em lotes pequenos para não estourar o tempo do servidor
  for (let i = 0; i < subs.length; i += 20) {
    const batch = subs.slice(i, i + 20);
    const results = await Promise.all(batch.map((s) => sendOne(s, content)));
    results.forEach((r, k) => {
      const s = batch[k]!;
      if (r === "ok") {
        sent++;
        ok.push(s.id);
      } else {
        failed++;
        if (r === "gone") gone.push(s.id);
      }
    });
  }
  if (gone.length) await db.from("push_subscriptions").delete().in("id", gone);
  if (ok.length) await db.from("push_subscriptions").update({ last_success_at: new Date().toISOString() }).in("id", ok);
  return { sent, failed };
}

/** Envia só para os aparelhos marcados como do administrador (avisos de novo cadastro etc.). */
export async function sendToAdminDevices(content: PushContent): Promise<{ sent: number; failed: number }> {
  const { data } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth").eq("admin_alert", true);
  const subs = (data ?? []) as Sub[];
  let sent = 0;
  let failed = 0;
  const gone: string[] = [];
  const results = await Promise.all(subs.map((s) => sendOne(s, { ...content, alert: true })));
  results.forEach((r, i) => {
    if (r === "ok") sent++;
    else {
      failed++;
      if (r === "gone") gone.push(subs[i]!.id);
    }
  });
  if (gone.length) await db.from("push_subscriptions").delete().in("id", gone);
  return { sent, failed };
}

/** Marca (ou desmarca) um aparelho já inscrito como "do administrador". */
export async function markAdminDevice(
  sub: { endpoint: string; keys: { p256dh: string; auth: string } },
  userAgent: string,
  on: boolean,
) {
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) {
    throw new Error("Inscrição inválida");
  }
  const { error } = await db.from("push_subscriptions").upsert(
    {
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
      user_agent: userAgent.slice(0, 300),
      admin_alert: on,
    },
    { onConflict: "endpoint" },
  );
  if (error) throw new Error(error.message);
}

// ---------------- inscrições ----------------

export async function saveSubscription(sub: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string;
}) {
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) {
    throw new Error("Inscrição inválida");
  }
  const { error } = await db.from("push_subscriptions").upsert(
    {
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
      user_agent: (sub.userAgent ?? "").slice(0, 300),
    },
    { onConflict: "endpoint" },
  );
  if (error) throw new Error(error.message);
}

export async function removeSubscription(endpoint: string) {
  await db.from("push_subscriptions").delete().eq("endpoint", endpoint);
}

// ---------------- agendadas e automáticas ----------------

type Settings = { push_daily_enabled?: boolean; push_daily_hour?: number; push_daily_minute?: number };

function brazilNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { dateKey: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")), minute: Number(get("minute")) };
}

async function dailyContent(dateKey: string): Promise<PushContent> {
  const { DAILY, dayIndex } = await import("@/lib/dailyVerse");
  const { data: dev } = await db
    .from("devotionals")
    .select("title, verse_reference")
    .eq("publish_date", dateKey)
    .eq("is_published", true)
    .limit(1)
    .maybeSingle();
  if (dev?.title) {
    return {
      title: `☕ Versículo do dia: ${dev.title}`,
      body: dev.verse_reference ? `${dev.verse_reference} — toque para ler a mensagem de hoje.` : "Toque para ler a mensagem de hoje.",
      url: "/versiculo-do-dia",
      tag: `daily-${dateKey}`,
    };
  }
  const entry = DAILY[dayIndex(dateKey)]!;
  return {
    title: `☕ Versículo do dia: ${entry.title}`,
    body: entry.message,
    url: "/versiculo-do-dia",
    tag: `daily-${dateKey}`,
  };
}

/** Envia o que estiver na hora: mensagens agendadas e o versículo do dia. */
export async function runDue(): Promise<{ processed: number; daily: boolean }> {
  let processed = 0;
  let daily = false;

  // 1) versículo do dia automático
  const { data: settingsRow } = await db.from("site_settings").select("value").eq("key", "site").maybeSingle();
  const settings = (settingsRow?.value ?? {}) as Settings;
  const enabled = settings.push_daily_enabled !== false;
  const hour = Number.isFinite(settings.push_daily_hour) ? Number(settings.push_daily_hour) : 7;
  const minute = Number.isFinite(settings.push_daily_minute) ? Number(settings.push_daily_minute) : 0;
  const now = brazilNow();
  if (enabled && now.hour * 60 + now.minute >= hour * 60 + minute) {
    const content = await dailyContent(now.dateKey);
    // daily_key único: só um envio por dia, mesmo com chamadas repetidas
    const { data: created } = await db
      .from("push_messages")
      .upsert(
        { kind: "daily", title: content.title, body: content.body, url: content.url, status: "sending", daily_key: now.dateKey },
        { onConflict: "daily_key", ignoreDuplicates: true },
      )
      .select("id");
    const row = (created ?? [])[0] as { id: string } | undefined;
    if (row) {
      const r = await sendToAll(content);
      await db
        .from("push_messages")
        .update({ status: "sent", sent_at: new Date().toISOString(), sent_count: r.sent, failed_count: r.failed })
        .eq("id", row.id);
      daily = true;
      processed++;
    }
  }

  // 2) mensagens agendadas pelo painel
  const { data: due } = await db
    .from("push_messages")
    .select("*")
    .eq("status", "scheduled")
    .lte("send_at", new Date().toISOString())
    .order("send_at", { ascending: true })
    .limit(5);
  for (const m of (due ?? []) as { id: string; title: string; body: string; url: string }[]) {
    // marca como "enviando" só se ainda estiver agendada (evita envio duplo)
    const { data: claimed } = await db
      .from("push_messages")
      .update({ status: "sending" })
      .eq("id", m.id)
      .eq("status", "scheduled")
      .select("id");
    if (!claimed?.length) continue;
    const r = await sendToAll({ title: m.title, body: m.body, url: m.url || "/", tag: m.id });
    await db
      .from("push_messages")
      .update({ status: "sent", sent_at: new Date().toISOString(), sent_count: r.sent, failed_count: r.failed })
      .eq("id", m.id);
    processed++;
  }
  return { processed, daily };
}
