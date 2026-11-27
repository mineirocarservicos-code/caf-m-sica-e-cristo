import { createFileRoute } from "@tanstack/react-router";

// Painel: enviar agora ou agendar notificações, e ver o histórico.
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/push-admin")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
        const { count } = await db.from("push_subscriptions").select("id", { count: "exact", head: true });
        const { data } = await db
          .from("push_messages")
          .select("*")
          .order("send_at", { ascending: false })
          .limit(60);
        return json({ subscribers: count ?? 0, messages: data ?? [] });
      },
      POST: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendToAll } = await import("@/lib/push.server");
        const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
        const body = (await request.json()) as {
          action?: "send" | "cancel" | "test";
          id?: string;
          title?: string;
          body?: string;
          url?: string;
          send_at?: string | null;
        };

        if (body.action === "cancel" && body.id) {
          await db.from("push_messages").update({ status: "canceled" }).eq("id", body.id).eq("status", "scheduled");
          return json({ ok: true });
        }

        const title = (body.title ?? "").trim().slice(0, 80);
        const text = (body.body ?? "").trim().slice(0, 240);
        const url = (body.url ?? "/").trim() || "/";
        if (!title) return json({ error: "Escreva o título da notificação." }, 400);

        const sendAt = body.send_at ? new Date(body.send_at) : null;
        if (sendAt && sendAt.getTime() > Date.now() + 60_000) {
          const { error } = await db
            .from("push_messages")
            .insert({ kind: "manual", title, body: text, url, send_at: sendAt.toISOString(), status: "scheduled" });
          if (error) return json({ error: error.message }, 500);
          return json({ ok: true, scheduled: true });
        }

        const { data: row, error } = await db
          .from("push_messages")
          .insert({ kind: "manual", title, body: text, url, status: "sending" })
          .select("id")
          .single();
        if (error) return json({ error: error.message }, 500);
        const r = await sendToAll({ title, body: text, url, tag: row.id });
        await db
          .from("push_messages")
          .update({ status: "sent", sent_at: new Date().toISOString(), sent_count: r.sent, failed_count: r.failed })
          .eq("id", row.id);
        return json({ ok: true, ...r });
      },
    },
  },
});
