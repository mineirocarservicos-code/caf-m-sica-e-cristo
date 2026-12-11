import { createFileRoute } from "@tanstack/react-router";

// Acessos únicos: cada aparelho tem um código anônimo; contamos códigos diferentes (não o IP, não as visitas repetidas).
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Início do dia de hoje no horário de Brasília, em UTC. */
function startOfTodayBRT(): Date {
  const brt = new Date(Date.now() - 3 * 3600000);
  return new Date(Date.UTC(brt.getUTCFullYear(), brt.getUTCMonth(), brt.getUTCDate(), 3));
}

export const Route = createFileRoute("/api/acesso")({
  server: {
    handlers: {
      // Registra o acesso (uma vez por sessão do visitante).
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as { id?: string; device?: string };
          const id = body.id ?? "";
          if (!UUID.test(id)) return json({ ok: false }, 400);
          const device = body.device === "desktop" ? "desktop" : "mobile";
          const country = (request.headers.get("cf-ipcountry") ?? request.headers.get("x-vercel-ip-country") ?? "").slice(0, 2) || null;

          // se quem entrou é o administrador, não entra na conta
          let admin = false;
          const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
          if (token) {
            const { requireAdmin } = await import("@/lib/migrations.server");
            admin = (await requireAdmin(request)) === null;
          }

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
          const { data: cur } = await db.from("visitors").select("id,visits,is_admin").eq("id", id).maybeSingle();
          const now = new Date().toISOString();
          if (!cur) {
            const { error } = await db.from("visitors").insert({ id, device, country, is_admin: admin });
            if (error && (error as { code?: string }).code !== "23505") throw new Error(error.message);
          } else {
            await db
              .from("visitors")
              .update({ last_seen: now, visits: (cur.visits ?? 1) + 1, device, ...(admin ? { is_admin: true } : {}) })
              .eq("id", id);
          }
          return json({ ok: true });
        } catch (e) {
          return json({ ok: false, error: e instanceof Error ? e.message : "erro" }, 500);
        }
      },
      // Números para o painel (só o administrador).
      GET: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const db = supabaseAdmin as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
          const count = async (f: (q: any) => any): Promise<number> => { // eslint-disable-line @typescript-eslint/no-explicit-any
            const { count: c, error } = await f(db.from("visitors").select("id", { count: "exact", head: true }).eq("is_admin", false));
            if (error) throw new Error(error.message);
            return c ?? 0;
          };
          const today = startOfTodayBRT().toISOString();
          const d7 = new Date(Date.now() - 7 * 86400000).toISOString();
          const d30 = new Date(Date.now() - 30 * 86400000).toISOString();
          const [total, newToday, activeToday, active7, active30, mobile, desktop, returning, first] = await Promise.all([
            count((q) => q),
            count((q) => q.gte("first_seen", today)),
            count((q) => q.gte("last_seen", today)),
            count((q) => q.gte("last_seen", d7)),
            count((q) => q.gte("last_seen", d30)),
            count((q) => q.eq("device", "mobile")),
            count((q) => q.eq("device", "desktop")),
            count((q) => q.gt("visits", 1)),
            db.from("visitors").select("first_seen").eq("is_admin", false).order("first_seen", { ascending: true }).limit(1).maybeSingle(),
          ]);
          return json({ total, newToday, activeToday, active7, active30, mobile, desktop, returning, since: first?.data?.first_seen ?? null });
        } catch (e) {
          const msg = e instanceof Error ? e.message : "erro";
          return json({ error: /relation|does not exist|schema cache/i.test(msg) ? "A contagem começa depois da próxima atualização do banco (automática). Abra o site de novo em alguns minutos." : msg }, 500);
        }
      },
    },
  },
});
