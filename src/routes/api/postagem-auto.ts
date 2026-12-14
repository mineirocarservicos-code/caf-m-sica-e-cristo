import { createFileRoute } from "@tanstack/react-router";

// Postagem automática. GET: "tem algo para postar agora?". POST (só o GitHub deste projeto): passos da postagem.
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const Route = createFileRoute("/api/postagem-auto")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const m = await import("@/lib/autopost.server");
          return json({ due: await m.isDue() });
        } catch {
          return json({ due: false });
        }
      },
      POST: async ({ request }) => {
        const { isFromOurGithub } = await import("@/lib/githubOidc.server");
        if (!(await isFromOurGithub(request))) return json({ error: "Não autorizado" }, 401);
        const origin = new URL(request.url).origin;
        try {
          const m = await import("@/lib/autopost.server");
          const b = (await request.json()) as {
            action?: string;
            slot?: string;
            caption?: string;
            container?: string;
            mediaId?: string;
            error?: string;
            kind?: string;
          };
          switch (b.action) {
            case "claim":
              return json({ job: await m.claim(origin) });
            case "upload":
              return json({ url: await m.uploadUrl(String(b.slot), String((b as { ext?: string }).ext ?? "mp4")) });
            case "start":
              return json({ container: await m.igStart(String(b.slot), String(b.caption ?? "")) });
            case "status":
              return json(await m.igStatus(String(b.container)));
            case "publish":
              return json({ mediaId: await m.igPublish(String(b.container)) });
            case "ready":
              await m.ready(String(b.slot), String(b.caption ?? ""), String(b.kind ?? ""), origin);
              return json({ ok: true });
            case "done":
              await m.finish(String(b.slot), true, { ...(b.mediaId ? { mediaId: b.mediaId } : {}), ...(b.kind ? { kind: b.kind } : {}) }, origin);
              return json({ ok: true });
            case "youtube-status": {
              const y = await import("@/lib/youtube.server");
              return json({ videos: await y.lerYoutube() });
            }
            case "youtube-marcar": {
              const y = await import("@/lib/youtube.server");
              const x = b as unknown as { slug?: string; status?: string; video?: string; capa?: string; agendadoPara?: string; metricoolId?: string };
              await y.marcarYoutube(String(x.slug ?? ""), {
                status: x.status as never,
                video: x.video, capa: x.capa, agendadoPara: x.agendadoPara, metricoolId: x.metricoolId,
              });
              return json({ ok: true });
            }
            case "comentarios": {
              // comentários do Instagram ainda sem resposta da conta
              return json({ comentarios: await m.comentariosPendentes() });
            }
            case "responder": {
              const x = b as unknown as { id?: string; mensagem?: string };
              return json({ ok: true, id: await m.responderComentario(String(x.id ?? ""), String(x.mensagem ?? "")) });
            }
            case "fila": {
              // pedidos do Estúdio esperando o Claude agendar no Metricool
              const f = await import("@/lib/fila.server");
              return json({ pedidos: await f.pendentes(origin) });
            }
            case "fila-marcar": {
              const f = await import("@/lib/fila.server");
              const x = b as unknown as { id?: string; status?: string; metricoolId?: string; erro?: string; agendadoPara?: string };
              await f.marcar(String(x.id ?? ""), {
                status: x.status as never,
                ...(x.metricoolId ? { metricoolId: x.metricoolId } : {}),
                ...(x.erro ? { erro: x.erro } : {}),
                ...(x.agendadoPara ? { agendadoPara: x.agendadoPara } : {}),
              });
              return json({ ok: true });
            }
            case "fail":
              await m.finish(String(b.slot), false, { error: b.error ?? "erro" }, origin);
              return json({ ok: true });
            default:
              return json({ error: "Ação desconhecida" }, 400);
          }
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Erro" }, 500);
        }
      },
    },
  },
});
