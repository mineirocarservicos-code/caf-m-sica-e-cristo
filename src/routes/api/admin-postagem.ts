import { createFileRoute } from "@tanstack/react-router";

// Painel: ver e salvar a configuração da postagem automática.
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export const Route = createFileRoute("/api/admin-postagem")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        const m = await import("@/lib/autopost.server");
        const { igToken, ...cfg } = await m.getConfig();
        return json({ config: { ...cfg, hasToken: !!igToken }, log: await m.recentLog(), videos: await m.readyVideos() });
      },
      POST: async ({ request }) => {
        const { requireAdmin } = await import("@/lib/migrations.server");
        const denied = await requireAdmin(request);
        if (denied) return json({ error: denied }, 401);
        try {
          const m = await import("@/lib/autopost.server");
          const b = (await request.json()) as { action?: string; config?: Record<string, unknown>; token?: string };
          if (b.action === "save") {
            const c = b.config ?? {};
            const allow = ["enabled", "frequency", "time", "mode", "phrases", "style", "musicMode", "songId", "caption"] as const;
            const patch: Record<string, unknown> = {};
            for (const k of allow) if (c[k] !== undefined) patch[k] = c[k];
            if (typeof patch["phrases"] === "string") patch["phrases"] = (patch["phrases"] as string).slice(0, 6000);
            if (typeof patch["caption"] === "string") patch["caption"] = (patch["caption"] as string).slice(0, 2000);
            await m.saveConfig(patch as never);
            return json({ ok: true });
          }
          if (b.action === "connect") {
            const token = String(b.token ?? "").trim();
            if (!token) return json({ error: "Cole o token." }, 400);
            const me = await m.testInstagram(token);
            await m.saveConfig({ igToken: token, igUserId: me.id, igUsername: me.username, tokenAt: new Date().toISOString() });
            return json({ ok: true, username: me.username });
          }
          if (b.action === "disconnect") {
            await m.saveConfig({ igToken: "", igUserId: "", igUsername: "", enabled: false });
            return json({ ok: true });
          }
          if (b.action === "now") {
            await m.saveConfig({ force: true });
            return json({ ok: true });
          }
          return json({ error: "Ação inválida" }, 400);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 400);
        }
      },
    },
  },
});
