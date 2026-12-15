import { useQuery } from "@tanstack/react-query";
import { db, setRuntimeSiteUrl } from "./db";
import type { Song } from "./api";

/** Linha genérica de qualquer tabela de conteúdo. */
export type Row = Record<string, unknown> & { id: string };

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---------------- CRUD genérico (painel) ----------------

export type Filter = Record<string, string | number | boolean>;

export async function listRows(
  table: string,
  opts: { orderBy?: string; ascending?: boolean; filter?: Filter; publishedOnly?: boolean } = {},
): Promise<Row[]> {
  let q = db().from(table).select("*");
  for (const [k, v] of Object.entries(opts.filter ?? {})) q = q.eq(k, v);
  if (opts.publishedOnly) q = q.eq("is_published", true);
  q = q.order(opts.orderBy ?? "created_at", { ascending: opts.ascending ?? false });
  return check(await q) as Row[];
}

export async function getRow(table: string, id: string): Promise<Row | null> {
  return check(await db().from(table).select("*").eq("id", id).maybeSingle()) as Row | null;
}

export async function getRowBySlug(
  table: string,
  slug: string,
  filter: Filter = {},
): Promise<Row | null> {
  let q = db().from(table).select("*").eq("slug", slug);
  for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
  return check(await q.maybeSingle()) as Row | null;
}

export async function saveRow(
  table: string,
  id: string | null,
  values: Record<string, unknown>,
): Promise<Row> {
  if (id) {
    return check(await db().from(table).update(values).eq("id", id).select("*").single()) as Row;
  }
  return check(await db().from(table).insert(values).select("*").single()) as Row;
}

export async function deleteRow(table: string, id: string): Promise<void> {
  check(await db().from(table).delete().eq("id", id));
}

export async function uniqueSlug(
  table: string,
  base: string,
  ignoreId?: string,
  scope: Filter = {},
): Promise<string> {
  const root = base || "item";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    let q = db().from(table).select("id").eq("slug", candidate);
    for (const [k, v] of Object.entries(scope)) q = q.eq(k, v);
    const { data } = await q.maybeSingle();
    if (!data || (data as { id: string }).id === ignoreId) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveOrderGeneric(table: string, column: string, ids: string[]) {
  await Promise.all(
    ids.map(async (id, index) => {
      check(await db().from(table).update({ [column]: index }).eq("id", id));
    }),
  );
}

// ---------------- Categorias ----------------

export type CategoryKind = "music" | "product" | "post";

export type Category = {
  id: string;
  kind: CategoryKind;
  slug: string;
  name: string;
  description: string | null;
  color: string | null;
  cover_path: string | null;
  sort_order: number;
};

export async function listCategories(kind: CategoryKind): Promise<Category[]> {
  const { data, error } = await db()
    .from("categories")
    .select("*")
    .eq("kind", kind)
    .order("sort_order", { ascending: true });
  if (error) return [];
  return (data ?? []) as Category[];
}

export async function getCategory(kind: CategoryKind, slug: string): Promise<Category | null> {
  return check(
    await db().from("categories").select("*").eq("kind", kind).eq("slug", slug).maybeSingle(),
  ) as Category | null;
}

export async function songsInCategory(categoryId: string): Promise<Song[]> {
  const rows = check(
    await db().from("song_categories").select("songs(*)").eq("category_id", categoryId),
  ) as unknown as { songs: Song | null }[];
  return rows
    .map((r) => r.songs)
    .filter((s): s is Song => !!s && s.is_published)
    .sort((a, b) => (a.chapter_number ?? 9999) - (b.chapter_number ?? 9999));
}

/** Mapa música → ids das categorias. */
export async function songCategoryMap(): Promise<Record<string, string[]>> {
  const { data, error } = await db().from("song_categories").select("song_id, category_id");
  if (error) return {};
  const map: Record<string, string[]> = {};
  for (const r of (data ?? []) as { song_id: string; category_id: string }[]) {
    (map[r.song_id] ??= []).push(r.category_id);
  }
  return map;
}

export async function getSongCategoryIds(songId: string): Promise<string[]> {
  const { data, error } = await db()
    .from("song_categories")
    .select("category_id")
    .eq("song_id", songId);
  if (error) return [];
  return ((data ?? []) as { category_id: string }[]).map((r) => r.category_id);
}

export async function setSongCategories(songId: string, ids: string[]): Promise<void> {
  check(await db().from("song_categories").delete().eq("song_id", songId));
  if (ids.length === 0) return;
  check(
    await db()
      .from("song_categories")
      .insert(ids.map((category_id) => ({ song_id: songId, category_id }))),
  );
}

// ---------------- Configurações do site ----------------

export type SiteSettings = {
  site_url: string;
  hero_title: string;
  hero_tagline: string;
  hero_subtitle: string;
  about_short: string;
  footer_text: string;
  instagram: string;
  youtube: string;
  spotify: string;
  whatsapp: string;
  email: string;
  /** Notificação automática do versículo do dia. */
  push_daily_enabled: boolean;
  /** Hora (Brasília) do envio automático. */
  push_daily_hour: number;
  /** Minuto do envio automático (0, 15, 30 ou 45). */
  push_daily_minute: number;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  site_url: "",
  hero_title: "Café, Música e Cristo",
  hero_tagline: "Para ler, ouvir e se apaixonar... por Jesus.",
  hero_subtitle: "Coloque o fone, pegue seu café e tenha um momento a sós com Jesus.",
  about_short:
    "Cada capítulo une uma música, uma história e um convite para tomar um café com Jesus. Você lê a letra, conhece a mensagem por trás da canção e entende o que o evangelho diz para a sua vida.",
  footer_text: "Para ler, ouvir e se apaixonar... por Jesus.",
  instagram: "",
  youtube: "",
  spotify: "",
  whatsapp: "",
  email: "",
  push_daily_enabled: true,
  push_daily_hour: 7,
  push_daily_minute: 0,
};

export async function getSettings(): Promise<SiteSettings> {
  const { data, error } = await db()
    .from("site_settings")
    .select("value")
    .eq("key", "site")
    .maybeSingle();
  if (error || !data) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...((data as { value: Partial<SiteSettings> }).value ?? {}) };
}

export async function saveSettings(values: SiteSettings): Promise<void> {
  check(
    await db()
      .from("site_settings")
      .upsert({ key: "site", value: values }, { onConflict: "key" }),
  );
}

export function useSiteSettings(): SiteSettings {
  const { data } = useQuery({ queryKey: ["site-settings"], queryFn: getSettings, staleTime: 60_000 });
  const settings = data ?? DEFAULT_SETTINGS;
  setRuntimeSiteUrl(settings.site_url);
  return settings;
}

// ---------------- Formatação ----------------

export function formatPrice(cents: number | null | undefined): string {
  if (cents == null) return "";
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}
