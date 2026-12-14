import { createFileRoute } from "@tanstack/react-router";

/**
 * Entrega os arquivos dos buckets privados "audio" e "covers".
 *
 * O site usa endereços fixos como /f/audio/<pasta>/<arquivo>.mp3; aqui no servidor
 * criamos um link assinado temporário do Lovable Cloud e redirecionamos para ele.
 * Assim os buckets podem ser privados (o Lovable bloqueia buckets públicos) e os
 * endereços usados no site nunca mudam.
 */
const BUCKETS = new Set(["audio", "covers"]);
const SIGNED_SECONDS = 60 * 60 * 24; // link assinado vale 24 h
const CACHE_SECONDS = 60 * 60; // o navegador reaproveita o redirecionamento por 1 h

export const Route = createFileRoute("/f/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const splat = (params as { _splat?: string })._splat ?? "";
        const [bucket, ...rest] = splat.split("/");
        const path = rest.map((p) => decodeURIComponent(p)).join("/");
        // arquivos pagos (produtos do Recomendo) só saem pela área de compra, nunca por este endereço
        if (path.startsWith("produtos-digitais/")) return new Response("Arquivo não encontrado", { status: 404 });
        if (!bucket || !BUCKETS.has(bucket) || !path || path.includes("..")) {
          return new Response("Arquivo não encontrado", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from(bucket)
          .createSignedUrl(path, SIGNED_SECONDS);
        if (error || !data?.signedUrl) {
          return new Response("Arquivo não encontrado", { status: 404 });
        }
        // Pedaço do arquivo (Range): entrega daqui mesmo, sem redirecionar.
        // Usado pelo compartilhar no Status para baixar só os segundos escolhidos.
        const range = request.headers.get("range");
        if (range && /^bytes=\d*-\d*$/.test(range)) {
          const upstream = await fetch(data.signedUrl, { headers: { Range: range } });
          const headers = new Headers({ "Cache-Control": "no-store", "Accept-Ranges": "bytes" });
          for (const h of ["content-type", "content-range", "content-length"]) {
            const v = upstream.headers.get(h);
            if (v) headers.set(h, v);
          }
          return new Response(upstream.body, { status: upstream.status, headers });
        }
        return new Response(null, {
          status: 302,
          headers: {
            Location: data.signedUrl,
            "Cache-Control": `public, max-age=${CACHE_SECONDS}`,
          },
        });
      },
    },
  },
});
