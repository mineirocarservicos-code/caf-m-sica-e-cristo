// Módulo Jejum: livro "Café, Jejum e Oração" em versão digital para preencher.
import { db } from "./db";
import { PAGINAS_BASE } from "./jejumTextos";

export type Jornada = {
  id: string;
  user_id: string;
  proposito: string;
  status: "andamento" | "finalizado";
  iniciado_em: string;
  finalizado_em: string | null;
  pagina_atual: number;
  updated_at: string;
  grupo_id: string;
  codigo: string;
};

export type Respostas = Record<string, unknown>;

export type Oracao = { pedidoEm: string; pedido: string; respondidoEm: string; resposta: string };

export type Tipo =
  | "leitura"
  | "nome"
  | "proposito"
  | "anot"
  | "cultivar"
  | "horarios"
  | "temas"
  | "combinado"
  | "dia-cafe"
  | "dia-oracao"
  | "dia-entrega"
  | "aprendi"
  | "oracoes";

export type Pagina = { n: number; linhas: string[]; tipo: Tipo; dia: number };

/** Primeira página do Dia 1 (capa) e tamanho de cada dia no livro. */
const DIA1 = 59;
const DIA_LEN = 6;

export function tipoDaPagina(n: number): { tipo: Tipo; dia: number } {
  if (n >= DIA1 && n < DIA1 + DIA_LEN * 7) {
    const dia = Math.floor((n - DIA1) / DIA_LEN) + 1;
    const off = (n - DIA1) % DIA_LEN;
    const tipo: Tipo = off === 1 ? "anot" : off === 3 ? "dia-cafe" : off === 4 ? "dia-oracao" : off === 5 ? "dia-entrega" : "leitura";
    return { tipo, dia };
  }
  if ([36, 106, 108, 109].includes(n)) return { tipo: "anot", dia: 0 };
  switch (n) {
    case 9: return { tipo: "nome", dia: 0 };
    case 16: return { tipo: "proposito", dia: 0 };
    case 40: return { tipo: "cultivar", dia: 0 };
    case 50: return { tipo: "horarios", dia: 0 };
    case 52:
    case 53: return { tipo: "temas", dia: 0 };
    case 54: return { tipo: "combinado", dia: 0 };
    case 104: return { tipo: "aprendi", dia: 0 };
    case 105: return { tipo: "oracoes", dia: 0 };
    default: return { tipo: "leitura", dia: 0 };
  }
}

/** Páginas na ordem do livro, com os textos editados no painel por cima. */
export function montarPaginas(overrides: Record<number, string[]> | undefined): Pagina[] {
  return PAGINAS_BASE.map((p) => ({ n: p.n, linhas: overrides?.[p.n] ?? p.linhas, ...tipoDaPagina(p.n) }));
}

/** Atalhos do livro: número da página impressa de cada parte. */
export const ATALHOS: { label: string; n: number }[] = [
  { label: "Início", n: 3 },
  { label: "Propósito", n: 16 },
  { label: "Meu combinado", n: 54 },
  ...Array.from({ length: 7 }, (_, i) => ({ label: `Dia ${i + 1}`, n: DIA1 + DIA_LEN * i })),
  { label: "Eu aprendi", n: 104 },
  { label: "Orações respondidas", n: 105 },
];

export const diaConcluidoKey = (d: number) => `d${d}_concluido`;
export const primeiraPaginaDoDia = (d: number) => DIA1 + DIA_LEN * (d - 1);

// ---------- banco ----------
export async function listarJornadas(): Promise<Jornada[]> {
  const { data, error } = await db().from("jejum_jornadas").select("*").order("iniciado_em", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Jornada[];
}

export async function novaJornada(userId: string, proposito: string): Promise<Jornada> {
  const { data, error } = await db().from("jejum_jornadas").insert({ user_id: userId, proposito }).select("*").single();
  if (error) throw new Error(error.message);
  return data as Jornada;
}

export async function atualizarJornada(id: string, values: Partial<Pick<Jornada, "proposito" | "pagina_atual" | "status" | "finalizado_em">>) {
  const { error } = await db().from("jejum_jornadas").update({ ...values, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function carregarRespostas(jornadaId: string): Promise<Respostas> {
  const { data, error } = await db().from("jejum_respostas").select("campo, valor").eq("jornada_id", jornadaId);
  if (error) throw new Error(error.message);
  const out: Respostas = {};
  for (const r of (data ?? []) as { campo: string; valor: unknown }[]) out[r.campo] = r.valor;
  return out;
}

export async function salvarResposta(jornadaId: string, campo: string, valor: unknown) {
  const { error } = await db()
    .from("jejum_respostas")
    .upsert({ jornada_id: jornadaId, campo, valor, updated_at: new Date().toISOString() }, { onConflict: "jornada_id,campo" });
  if (error) throw new Error(error.message);
}

export async function carregarTextos(): Promise<Record<number, string[]>> {
  const { data } = await db().from("jejum_textos").select("pagina, linhas");
  const out: Record<number, string[]> = {};
  for (const r of (data ?? []) as { pagina: number; linhas: unknown }[]) {
    if (Array.isArray(r.linhas)) out[r.pagina] = r.linhas.map(String);
  }
  return out;
}

export async function salvarTexto(pagina: number, linhas: string[]) {
  const { error } = await db().from("jejum_textos").upsert({ pagina, linhas, updated_at: new Date().toISOString() }, { onConflict: "pagina" });
  if (error) throw new Error(error.message);
}

export async function restaurarTexto(pagina: number) {
  const { error } = await db().from("jejum_textos").delete().eq("pagina", pagina);
  if (error) throw new Error(error.message);
}

export async function contagemJejuns(): Promise<{ total: number; finalizados: number; andamento: number }> {
  const [t, f] = await Promise.all([
    db().from("jejum_jornadas").select("id", { count: "exact", head: true }),
    db().from("jejum_jornadas").select("id", { count: "exact", head: true }).eq("status", "finalizado"),
  ]);
  const total = t.count ?? 0;
  const finalizados = f.count ?? 0;
  return { total, finalizados, andamento: total - finalizados };
}

/** Página em que a pessoa está: o primeiro dia ainda não concluído (ou onde parou, se ainda está se preparando). */
export function paginaInicial(j: Jornada, r: Respostas): number {
  if (j.pagina_atual < DIA1) return j.pagina_atual;
  for (let d = 1; d <= 7; d++) {
    if (!r[diaConcluidoKey(d)]) return primeiraPaginaDoDia(d);
  }
  return j.pagina_atual;
}

export const fmtData = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "";

// ---------- convite (jejum em grupo) ----------
export type Convite = { proposito: string; participantes: number };

export async function verConvite(codigo: string): Promise<Convite | null> {
  const { data, error } = await db().rpc("jejum_ver_convite", { p_codigo: codigo });
  if (error) throw new Error(error.message);
  const row = (Array.isArray(data) ? data[0] : data) as Convite | undefined;
  return row ?? null;
}

/** Aceita o convite: cria o jejum da pessoa no mesmo grupo e devolve o id. */
export async function aceitarConvite(codigo: string): Promise<string> {
  const { data, error } = await db().rpc("jejum_aceitar_convite", { p_codigo: codigo });
  if (error) throw new Error(error.message);
  return String(data);
}

export async function qtdParticipantes(jornadaId: string): Promise<number> {
  const { data } = await db().rpc("jejum_qtd_participantes", { p_jornada: jornadaId });
  return typeof data === "number" ? data : 1;
}

export const linkConvite = (codigo: string) => `${typeof window !== "undefined" ? window.location.origin : "https://cafemusicaecristo.com.br"}/jejum?convite=${encodeURIComponent(codigo)}`;
