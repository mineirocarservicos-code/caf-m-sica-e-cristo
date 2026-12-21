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
  userId?: string | null;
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
      ...(sub.userId ? { user_id: sub.userId } : {}),
    },
    { onConflict: "endpoint" },
  );
  if (error) throw new Error(error.message);
}

/** Liga um aparelho já inscrito à conta de quem entrou (para o lembrete do devocional). */
export async function linkSubscription(endpoint: string, userId: string) {
  await db.from("push_subscriptions").update({ user_id: userId }).eq("endpoint", endpoint);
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

// ---------------- lembrete do devocional (de hora em hora) ----------------

const REMIND_FROM = 8; // primeiro lembrete às 8h (Brasília)
const REMIND_UNTIL = 21; // último às 20h

const REMINDERS: { title: string; body: string }[] = [
  { title: "☕ Seu devocional de hoje está esperando", body: "Leia, estude e responda o quiz. Leva poucos minutos e o ranking te espera!" },
  { title: "📖 Hora do estudo da Palavra", body: "Que tal um café com Jesus agora? O devocional de hoje ainda não foi concluído." },
  { title: "🙏 Falta pouco para concluir o devocional", body: "Faça o estudo de hoje e o quiz de 10 perguntas. Vai na fé!" },
  { title: "🏆 Suba no ranking do devocional", body: "Conclua o estudo e o quiz de hoje para pontuar." },
  { title: "☕ O café esfriou, mas o devocional não", body: "Reserve uns minutinhos com Jesus. O estudo de hoje está pronto para você." },
  { title: "✝️ Jesus tem uma palavra para você hoje", body: "Abra o devocional, estude e responda o quiz." },
];

/** Quem ainda não concluiu o devocional de hoje recebe um lembrete por hora, entre 8h e 21h. */
export async function runReminders(): Promise<number> {
  const { data: settingsRow } = await db.from("site_settings").select("value").eq("key", "site").maybeSingle();
  const settings = (settingsRow?.value ?? {}) as { push_reminder_enabled?: boolean };
  if (settings.push_reminder_enabled === false) return 0;
  const now = brazilNow();
  if (now.hour < REMIND_FROM || now.hour >= REMIND_UNTIL) return 0;

  const { data: subsData } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth, user_id").not("user_id", "is", null);
  const subs = (subsData ?? []) as (Sub & { user_id: string })[];
  if (!subs.length) return 0;
  const userIds = [...new Set(subs.map((s) => s.user_id))];

  // quem já concluiu: respondeu as perguntas do devocional de hoje (q de 0 a 99)
  const { data: logs } = await db.from("wisdom_log").select("user_id, q").eq("day", now.dateKey).in("user_id", userIds).gte("q", 0).lt("q", 100);
  const answered = new Map<string, number>();
  for (const r of (logs ?? []) as { user_id: string }[]) answered.set(r.user_id, (answered.get(r.user_id) ?? 0) + 1);
  const pending = userIds.filter((id) => (answered.get(id) ?? 0) < 3);
  if (!pending.length) return 0;

  // um lembrete por pessoa por hora (mesmo que o relógio chame várias vezes)
  const { data: claimed } = await db
    .from("push_reminders")
    .upsert(pending.map((id) => ({ user_id: id, day: now.dateKey, hour: now.hour })), { onConflict: "user_id,day,hour", ignoreDuplicates: true })
    .select("user_id");
  const ok = new Set(((claimed ?? []) as { user_id: string }[]).map((r) => r.user_id));
  const targets = subs.filter((s) => ok.has(s.user_id));
  if (!targets.length) return 0;

  const msg = REMINDERS[now.hour % REMINDERS.length]!;
  const content: PushContent = { title: msg.title, body: msg.body, url: "/devocional-do-dia?quiz=1", tag: "lembrete-devocional" };
  let sent = 0;
  const gone: string[] = [];
  for (let i = 0; i < targets.length; i += 20) {
    const batch = targets.slice(i, i + 20);
    const results = await Promise.all(batch.map((s) => sendOne(s, content)));
    results.forEach((r, k) => {
      if (r === "ok") sent++;
      else if (r === "gone") gone.push(batch[k]!.id);
    });
  }
  if (gone.length) await db.from("push_subscriptions").delete().in("id", gone);
  return sent;
}

const PAUSAS_JEJUM: { campo: string; pausa: string; title: string; body: string }[] = [
  { campo: "h_manha", pausa: "manha", title: "☕ Hora do café com Jesus", body: "Pegue seu café, leia a passagem do dia e converse com Jesus do seu jeito." },
  { campo: "h_meiodia", pausa: "meiodia", title: "⏸️ Meio-dia: hora da pausa", body: "Pare a correria, lembre do que leu e entregue as preocupações a Jesus." },
  { campo: "h_tarde", pausa: "tarde", title: "🙏 Fim da tarde: hora da entrega", body: "Reveja suas atitudes e pratique a renúncia de hoje com Jesus." },
  { campo: "h_noite", pausa: "noite", title: "🌙 Hora da gratidão", body: "Lembre do que viveu, agradeça a Jesus e escreva uma frase no seu diário." },
];

/** Avisos das 4 pausas do jejum, nos horários que a pessoa marcou em "Meus horários" (janela de 15 min do relógio). */
export async function runAvisosJejum(): Promise<number> {
  const now = brazilNow();
  const agora = now.hour * 60 + now.minute;
  const { data: jData } = await db.from("jejum_jornadas").select("id, user_id, iniciado_em").eq("status", "andamento");
  const jornadas = (jData ?? []) as { id: string; user_id: string; iniciado_em: string }[];
  if (!jornadas.length) return 0;
  const ids = jornadas.map((j) => j.id);
  const { data: rData } = await db.from("jejum_respostas").select("jornada_id, campo, valor").in("jornada_id", ids).in("campo", PAUSAS_JEJUM.map((p) => p.campo));
  const horas = new Map<string, Map<string, number>>();
  for (const r of (rData ?? []) as { jornada_id: string; campo: string; valor: unknown }[]) {
    const m = typeof r.valor === "string" ? /^(\d{1,2}):(\d{2})$/.exec(r.valor) : null;
    if (!m) continue;
    const mapa = horas.get(r.jornada_id) ?? new Map<string, number>();
    mapa.set(r.campo, Number(m[1]) * 60 + Number(m[2]));
    horas.set(r.jornada_id, mapa);
  }
  const { data: sData } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth, user_id").in("user_id", [...new Set(jornadas.map((j) => j.user_id))]);
  const subs = (sData ?? []) as (Sub & { user_id: string })[];
  let sent = 0;
  const gone: string[] = [];
  for (const j of jornadas) {
    const h = horas.get(j.id);
    if (!h) continue;
    const inicio = new Date(j.iniciado_em).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    const dia = Math.round((Date.parse(`${now.dateKey}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`)) / 86400000) + 1;
    if (dia < 1 || dia > 7) continue;
    for (const p of PAUSAS_JEJUM) {
      const alvo = h.get(p.campo);
      // janela: do horário marcado até 14 minutos depois (o relógio roda a cada 15 min)
      if (alvo === undefined || agora < alvo || agora > alvo + 14) continue;
      const { data: claimed } = await db.from("jejum_avisos").upsert({ jornada_id: j.id, dia, pausa: p.pausa }, { onConflict: "jornada_id,dia,pausa", ignoreDuplicates: true }).select("jornada_id");
      if (!claimed?.length) continue;
      const content: PushContent = { title: `${p.title} · Dia ${dia}`, body: p.body, url: "/jejum", tag: `jejum-${p.pausa}` };
      for (const s of subs.filter((x) => x.user_id === j.user_id)) {
        const r = await sendOne(s, content);
        if (r === "ok") sent++;
        else if (r === "gone") gone.push(s.id);
      }
    }
  }
  if (gone.length) await db.from("push_subscriptions").delete().in("id", gone);
  return sent;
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
  // 3) lembrete de hora em hora do devocional para quem ainda não concluiu
  try {
    processed += await runReminders();
  } catch {
    /* o lembrete não pode atrapalhar o resto */
  }
  try {
    processed += await runAvisosJejum();
  } catch {
    /* os avisos do jejum não podem atrapalhar o resto */
  }
  return { processed, daily };
}
