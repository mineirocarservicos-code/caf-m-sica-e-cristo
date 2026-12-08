// Aviso ao administrador quando alguém faz um novo cadastro: push (só nos aparelhos dele) e e-mail.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { markAdminDevice, sendToAdminDevices } from "./push.server";

const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

export type AlertConfig = { email: string; resendKey: string };

export async function getAlertConfig(): Promise<AlertConfig> {
  const { data } = await db.from("app_secrets").select("value").eq("key", "signup_alert").maybeSingle();
  try {
    const v = data?.value ? (JSON.parse(data.value) as Partial<AlertConfig>) : {};
    return { email: v.email ?? "", resendKey: v.resendKey ?? "" };
  } catch {
    return { email: "", resendKey: "" };
  }
}

export async function saveAlertConfig(patch: { email?: string; resendKey?: string }) {
  const cur = await getAlertConfig();
  const next: AlertConfig = {
    email: patch.email !== undefined ? patch.email.trim().slice(0, 120) : cur.email,
    resendKey: patch.resendKey ? patch.resendKey.trim().slice(0, 200) : cur.resendKey,
  };
  const { error } = await db.from("app_secrets").upsert({ key: "signup_alert", value: JSON.stringify(next) }, { onConflict: "key" });
  if (error) throw new Error(error.message);
}

async function sendEmail(cfg: AlertConfig, subject: string, text: string): Promise<boolean> {
  if (!cfg.email || !cfg.resendKey) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.resendKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: "Café, Música e Cristo <onboarding@resend.dev>",
        to: [cfg.email],
        subject,
        text,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendAlert(title: string, body: string, url: string) {
  const cfg = await getAlertConfig();
  const [push, email] = await Promise.all([
    sendToAdminDevices({ title, body, url, tag: "novo-cadastro" }).catch(() => ({ sent: 0, failed: 0 })),
    sendEmail(cfg, title, `${body}\n\nVer no painel: ${url}`),
  ]);
  return { push: push.sent, email };
}

/** Chamado logo depois que a conta é criada. Só avisa uma vez por pessoa e só para perfis recém-criados. */
export async function notifyNewSignup(userId: string, origin: string) {
  const { data: prof } = await db.from("profiles").select("name,email,created_at").eq("user_id", userId).maybeSingle();
  if (!prof) return { skipped: "sem perfil" };
  if (Date.now() - new Date(prof.created_at).getTime() > 15 * 60 * 1000) return { skipped: "perfil antigo" };
  const { error } = await db.from("signup_alerts").insert({ user_id: userId });
  if (error) return { skipped: "já avisado" };
  const who = prof.name || prof.email || "Alguém";
  return await sendAlert(
    "Novo cadastro no Café ☕",
    `${who}${prof.email && prof.name ? ` (${prof.email})` : ""} acabou de criar uma conta.`,
    `${origin}/admin/contas`,
  );
}

export { markAdminDevice };
