import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Fila de publicações programadas pelo Estúdio (painel admin).
// O vídeo/imagem e o pedido ficam no armazenamento do site, na pasta "fila/" do bucket "audio".
// O Claude (tarefa agendada) lê a fila pelo GitHub, agenda no Metricool e marca como agendado.
// Não usa tabela nova no banco: cada pedido é um arquivo fila/<id>.json.

export const REDES = ["instagram", "tiktok", "facebook", "youtube", "pinterest"] as const;
export type Rede = (typeof REDES)[number];

export type Pedido = {
  id: string;
  ext: "mp4" | "png";
  quando: string; // "agora" ou "YYYY-MM-DDTHH:mm" (horário de Brasília)
  redes: Rede[];
  legenda: string;
  titulo: string;
  status: "pendente" | "agendado" | "erro" | "cancelado";
  criadoEm: string;
  criadoPor: string;
  agendadoPara?: string;
  metricoolId?: string;
  erro?: string;
};

const BUCKET = "audio";
const PASTA = "fila";

export function novoId() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}-${Math.random().toString(36).slice(2, 7)}`;
}

const idOk = (id: string) => /^[0-9a-z-]{10,40}$/.test(id);

export async function urlEnvio(id: string, ext: "mp4" | "png") {
  if (!idOk(id)) throw new Error("Pedido inválido.");
  const r = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(`${PASTA}/${id}.${ext}`, { upsert: true });
  if (r.error) throw new Error(r.error.message);
  return r.data.signedUrl;
}

async function salvar(p: Pedido) {
  const body = new Blob([JSON.stringify(p)], { type: "application/json" });
  const r = await supabaseAdmin.storage.from(BUCKET).upload(`${PASTA}/${p.id}.json`, body, { upsert: true, contentType: "application/json" });
  if (r.error) throw new Error(r.error.message);
}

async function ler(id: string): Promise<Pedido | null> {
  if (!idOk(id)) return null;
  const r = await supabaseAdmin.storage.from(BUCKET).download(`${PASTA}/${id}.json`);
  if (r.error || !r.data) return null;
  try {
    return JSON.parse(await r.data.text()) as Pedido;
  } catch {
    return null;
  }
}

export async function criar(input: {
  id: string;
  ext: string;
  quando: string;
  redes: unknown;
  legenda: string;
  titulo: string;
  por: string;
}) {
  if (!idOk(input.id)) throw new Error("Pedido inválido.");
  const ext = input.ext === "png" ? "png" : "mp4";
  const redes = (Array.isArray(input.redes) ? input.redes : []).filter((r): r is Rede => REDES.includes(r as Rede));
  if (!redes.length) throw new Error("Marque pelo menos uma rede social.");
  if (ext === "png" && redes.includes("youtube")) throw new Error("O YouTube só aceita vídeo.");
  const quando = input.quando === "agora" ? "agora" : input.quando;
  if (quando !== "agora" && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(quando)) throw new Error("Escolha o dia e o horário.");
  // o arquivo precisa já estar no armazenamento
  const ex = await supabaseAdmin.storage.from(BUCKET).list(PASTA, { search: `${input.id}.${ext}` });
  if (!ex.data?.length) throw new Error("O arquivo não chegou. Tente de novo.");
  const p: Pedido = {
    id: input.id,
    ext,
    quando,
    redes,
    legenda: input.legenda.slice(0, 2200),
    titulo: input.titulo.slice(0, 100),
    status: "pendente",
    criadoEm: new Date().toISOString(),
    criadoPor: input.por,
  };
  await salvar(p);
  return p;
}

export async function listar(limite = 30): Promise<Pedido[]> {
  const r = await supabaseAdmin.storage.from(BUCKET).list(PASTA, { limit: 1000, sortBy: { column: "name", order: "desc" } });
  const nomes = (r.data ?? []).map((f) => f.name).filter((n) => n.endsWith(".json")).slice(0, limite);
  const itens = await Promise.all(nomes.map((n) => ler(n.replace(/\.json$/, ""))));
  return itens.filter((x): x is Pedido => !!x);
}

export async function pendentes(origin: string) {
  const todos = await listar(200);
  return todos
    .filter((p) => p.status === "pendente")
    .map((p) => ({ ...p, media: `${origin}/f/audio/${PASTA}/${p.id}.${p.ext}` }));
}

export async function marcar(id: string, patch: Partial<Pick<Pedido, "status" | "metricoolId" | "erro" | "agendadoPara">>) {
  const p = await ler(id);
  if (!p) throw new Error("Pedido não encontrado.");
  const status = patch.status && ["pendente", "agendado", "erro", "cancelado"].includes(patch.status) ? patch.status : p.status;
  await salvar({
    ...p,
    status,
    ...(patch.metricoolId ? { metricoolId: String(patch.metricoolId) } : {}),
    ...(patch.agendadoPara ? { agendadoPara: String(patch.agendadoPara) } : {}),
    ...(patch.erro ? { erro: String(patch.erro).slice(0, 300) } : {}),
  });
}
