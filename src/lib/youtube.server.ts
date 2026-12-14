import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Situação dos vídeos do YouTube de cada música (letra estilo telão), guardada num arquivo
// JSON no armazenamento do site (sem tabela nova no banco). Chave = slug da música.
export type YoutubeInfo = {
  status: "feito" | "agendado" | "publicado";
  video?: string | undefined;
  capa?: string | undefined;
  agendadoPara?: string | undefined;
  metricoolId?: string | undefined;
  at?: string | undefined;
};

const ARQ = "auto/youtube-status.json";

export async function lerYoutube(): Promise<Record<string, YoutubeInfo>> {
  const r = await supabaseAdmin.storage.from("audio").download(ARQ);
  if (r.error || !r.data) return {};
  try {
    return JSON.parse(await r.data.text()) as Record<string, YoutubeInfo>;
  } catch {
    return {};
  }
}

export async function marcarYoutube(slug: string, patch: Partial<YoutubeInfo>) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw new Error("Música inválida.");
  const todos = await lerYoutube();
  const atual = todos[slug] ?? { status: "feito" as const };
  const status = patch.status && ["feito", "agendado", "publicado"].includes(patch.status) ? patch.status : atual.status;
  todos[slug] = {
    ...atual,
    ...Object.fromEntries(Object.entries(patch).filter(([, v]) => typeof v === "string" && v)),
    status,
    at: new Date().toISOString(),
  };
  const body = new Blob([JSON.stringify(todos)], { type: "application/json" });
  const up = await supabaseAdmin.storage.from("audio").upload(ARQ, body, { upsert: true, contentType: "application/json" });
  if (up.error) throw new Error(up.error.message);
}
