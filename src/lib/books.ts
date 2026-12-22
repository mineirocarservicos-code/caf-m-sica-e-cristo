// E-book: cadastro dos livros e endereços das páginas (imagens).
import { db } from "./db";

/** Item do sumário: página (1 = capa). */
export type TocEntry = { page: number; label?: string | null; title: string; section?: boolean };

export type Book = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  page_count: number;
  page_width: number | null;
  page_height: number | null;
  pages_dir: string | null;
  cover_path?: string | null;
  /** contracapa (usada no e-book) */
  back_cover_path?: string | null;
  /** o PDF já traz a capa na primeira página */
  cover_in_pdf?: boolean | null;
  toc?: TocEntry[] | null;
  text_path?: string | null;
  /** "free" = quem tem conta grátis lê; "pro" = só plano Pro */
  access?: "free" | "pro" | null;
  /** link para comprar o livro físico (loja) */
  buy_url?: string | null;
  /** livro com página de vendas própria */
  sales_page?: boolean | null;
  /** seção da tela Livros (Biblioteca, Kids…) */
  section_id?: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

const BUCKET = "covers";

export const pageFile = (dir: string, n: number) => `${dir}/${String(n).padStart(3, "0")}.jpg`;

export async function listBooks(admin = false): Promise<Book[]> {
  let q = db().from("books").select("*").order("sort_order").order("created_at", { ascending: false });
  if (!admin) q = q.eq("is_published", true);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []) as Book[];
}

/** Os livros mais novos (carrossel da tela inicial). */
export async function listLatestBooks(limit = 10): Promise<Book[]> {
  const { data, error } = await db()
    .from("books")
    .select("*")
    .eq("is_published", true)
    .gt("page_count", 0)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as Book[];
}

// ---------------- Seções da tela Livros ----------------

export type BookSection = { id: string; slug: string; title: string; sort_order: number };

export async function listSections(): Promise<BookSection[]> {
  const { data, error } = await db().from("book_sections").select("*").order("sort_order").order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as BookSection[];
}

export async function addSection(title: string, order: number): Promise<void> {
  const base = slugify(title) || "secao";
  const { error } = await db()
    .from("book_sections")
    .insert({ title: title.trim(), slug: `${base}-${Date.now().toString(36)}`, sort_order: order });
  if (error) throw new Error(error.message);
}

export async function renameSection(id: string, title: string): Promise<void> {
  const { error } = await db().from("book_sections").update({ title: title.trim() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saveSectionOrder(ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i++) {
    const { error } = await db().from("book_sections").update({ sort_order: i + 1 }).eq("id", ids[i]!);
    if (error) throw new Error(error.message);
  }
}

export async function deleteSection(id: string): Promise<void> {
  const { error } = await db().from("book_sections").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  const { data, error } = await db().from("books").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Book) ?? null;
}

export async function saveBook(id: string | null, values: Partial<Book>): Promise<Book> {
  const q = id
    ? db().from("books").update(values).eq("id", id).select("*").single()
    : db().from("books").insert(values).select("*").single();
  const { data, error } = await q;
  if (error) {
    if (/books/.test(error.message) && /does not exist|schema cache/.test(error.message)) {
      throw new Error("O banco ainda está se atualizando. Abra o site de novo em 1 minuto e tente outra vez.");
    }
    throw new Error(error.message);
  }
  return data as Book;
}

export async function deleteBook(book: Book) {
  if (book.pages_dir) await removeDir(book.pages_dir).catch(() => undefined);
  const { error } = await db().from("books").delete().eq("id", book.id);
  if (error) throw new Error(error.message);
}

/** Endereços (temporários) de todas as páginas, de uma vez só. */
export async function pageUrls(book: Book): Promise<string[]> {
  if (!book.pages_dir || !book.page_count) return [];
  const paths = Array.from({ length: book.page_count }, (_, i) => pageFile(book.pages_dir!, i + 1));
  const { data, error } = await db().storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 6);
  if (error || !data) return paths.map((p) => `/f/${BUCKET}/${p}`);
  return data.map((d, i) => d.signedUrl || `/f/${BUCKET}/${paths[i]}`);
}

/** Cada capa nova vai para um nome novo: o endereço antigo fica guardado por 1 ano no navegador e na rede, e a troca não apareceria. */
export async function uploadBookCover(bookId: string, file: File, oldPath?: string | null, kind: "capa" | "contracapa" = "capa"): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `livros/${bookId}/${kind}-${Date.now()}.${ext}`;
  const { error } = await db().storage.from(BUCKET).upload(path, file, {
    upsert: true, contentType: file.type || "image/jpeg", cacheControl: "31536000",
  });
  if (error) throw new Error(error.message);
  if (oldPath && oldPath !== path && oldPath.startsWith(`livros/${bookId}/${kind}`)) {
    await db().storage.from(BUCKET).remove([oldPath]);
  }
  return path;
}

export async function uploadPage(dir: string, n: number, blob: Blob) {
  const { error } = await db()
    .storage.from(BUCKET)
    .upload(pageFile(dir, n), blob, { upsert: true, contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw new Error(error.message);
}

export async function removeDir(dir: string) {
  const { data } = await db().storage.from(BUCKET).list(dir, { limit: 1000 });
  const files = (data ?? []).map((f) => `${dir}/${f.name}`);
  for (let i = 0; i < files.length; i += 100) {
    await db().storage.from(BUCKET).remove(files.slice(i, i + 100));
  }
}

/** Guarda o texto de cada página (usado pela narração). */
export async function uploadTexts(dir: string, texts: string[]): Promise<string> {
  const path = `${dir}/texto.json`;
  const blob = new Blob([JSON.stringify(texts)], { type: "application/json" });
  const { error } = await db()
    .storage.from(BUCKET)
    .upload(path, blob, { upsert: true, contentType: "application/json", cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return path;
}

/** Texto de cada página (índice 0 = página 1). */
export async function loadTexts(book: Book): Promise<string[]> {
  if (!book.text_path) return [];
  const { data } = await db().storage.from(BUCKET).createSignedUrl(book.text_path, 60 * 60);
  const res = await fetch(data?.signedUrl ?? `/f/${BUCKET}/${book.text_path}`);
  if (!res.ok) return [];
  return (await res.json()) as string[];
}

const FRONT = [
  "sumário",
  "sumario",
  "prefácio",
  "prefacio",
  "apresentação",
  "apresentacao",
  "introdução",
  "introducao",
  "dedicatória",
  "dedicatoria",
  "agradecimentos",
  "epílogo",
  "epilogo",
  "conclusão",
  "conclusao",
  "sobre o autor",
  "palavra final",
];

/**
 * Monta o sumário sozinho a partir do texto das páginas:
 * páginas que começam com "Capítulo N" (o título é a linha de baixo, o nome da música)
 * e páginas de abertura como Introdução e Agradecimentos.
 */
export function detectToc(texts: string[]): TocEntry[] {
  // 1º: o sumário impresso no próprio livro (fica igual ao do livro)
  const fromSummary = tocFromSummary(texts);
  if (fromSummary) return fromSummary;
  return [];
}

const lines = (t: string) =>
  t
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const plain = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Lê a página "SUMÁRIO" do livro: os títulos, na ordem, e os números de página impressos.
 * Depois descobre quantas páginas do PDF vêm antes do miolo (capa, orelha, folha de rosto…)
 * comparando o número impresso com a página onde o título aparece.
 */
function tocFromSummary(texts: string[]): TocEntry[] | null {
  const summaryPages: number[] = [];
  let started = false;
  for (let i = 0; i < texts.length; i++) {
    const raw = texts[i] ?? "";
    const ls = lines(raw);
    if (/sum[aá]rio/i.test(raw)) { started = true; summaryPages.push(i); continue; }
    if (!started) continue;
    const rowCount = ls.filter((l) =>
      /^(?:\d{1,3}\s+)?[A-ZÀ-Ü0-9].+\s+\d{1,4}$/i.test(l.replace(/[.…·]{2,}/g, " "))
    ).length;
    if (rowCount >= 1) summaryPages.push(i);
    else if (ls.length) break;
  }
  if (!summaryPages.length) return null;
  type Row = { number: number | null; title: string; printedPage: number; section?: boolean };
  const rows: Row[] = [];
  for (const pageIndex of summaryPages) {
    for (const raw of lines(texts[pageIndex] ?? "")) {
      const line = raw.replace(/[.…·]{2,}/g, " ").replace(/\s+/g, " ").trim();
      if (!line || /sum[aá]rio/i.test(line) || /^caf[eé],?\s+m[uú]sica\s+e\s+cristo$/i.test(line)) continue;
      if (/^caf[eé]s?\s+especiais$/i.test(line)) { rows.push({ number: null, title: line, printedPage: 0, section: true }); continue; }
      const numbered = line.match(/^(\d{1,3})\s+(.+?)\s+(\d{1,4})$/);
      if (numbered) { rows.push({ number: Number(numbered[1]), title: numbered[2]!.trim(), printedPage: Number(numbered[3]) }); continue; }
      const special = line.match(/^(.+?)\s+(\d{1,4})$/);
      if (special && !/^\d+$/.test(special[1]!)) { rows.push({ number: null, title: special[1]!.trim(), printedPage: Number(special[2]) }); continue; }
      if (rows.length && !/^\d{1,3}\s/.test(line) && line.length > 2) {
        const previous = [...rows].reverse().find((r) => !r.section && r.printedPage > 0);
        if (previous) rows.push({ number: null, title: line, printedPage: previous.printedPage });
      }
    }
  }
  const entries = rows.filter((r) => !r.section && r.printedPage > 0 && r.title.length > 1);
  if (!entries.length) return null;
  const body = texts.map((t, i) => ({ i, value: plain(t) })).filter((p) => !summaryPages.includes(p.i));
  const matches = new Map<Row, number[]>();
  const offsets: number[] = [];
  for (const entry of entries) {
    const want = plain(entry.title);
    const found = body.filter((p) => p.value.includes(want)).map((p) => p.i + 1);
    matches.set(entry, found);
    if (found.length && want.length >= 6) offsets.push(found[0]! - entry.printedPage);
  }
  offsets.sort((a, b) => a - b);
  const offset = offsets.length ? offsets[Math.floor(offsets.length / 2)]! : 0;
  const out: TocEntry[] = [];
  for (const row of rows) {
    if (row.section) { out.push({ page: 1, title: row.title, section: true }); continue; }
    if (!row.printedPage) continue;
    const expected = row.printedPage + offset;
    const found = matches.get(row) ?? [];
    const physical = found.length ? found.reduce((best, p) => Math.abs(p - expected) < Math.abs(best - expected) ? p : best) : expected;
    if (physical < 1 || physical > texts.length) continue;
    out.push({ page: physical, label: row.number !== null ? `Capítulo ${row.number}` : null, title: row.title });
  }
  for (let i = 0; i < out.length; i++) {
    if (out[i]!.section) { const next = out.slice(i + 1).find((e) => !e.section); if (next) out[i] = { ...out[i]!, page: next.page }; }
  }
  return out.length ? out : null;
}
/** Plano B: páginas que começam com "Capítulo N" e páginas de abertura (Introdução etc.). */
function tocFromChapters(texts: string[]): TocEntry[] {
  const out: TocEntry[] = [];
  texts.forEach((t, i) => {
    const lines = t
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    // "Capítulo 12" nas primeiras linhas da página
    for (let k = 0; k < Math.min(4, lines.length); k++) {
      // "Capítulo" e o número podem vir em linhas separadas (caixas de texto diferentes no Canva)
      const joined = /^cap[ií]tulo$/i.test(lines[k]!) && /^\d{1,3}$/.test(lines[k + 1] ?? "")
        ? `${lines[k]} ${lines[k + 1]}`
        : lines[k]!;
      const m = joined.match(/^cap[ií]tulo\s*(\d{1,3})\b\s*[-–—:.]?\s*(.*)$/i);
      if (m) {
        if (joined !== lines[k]) k++;
        const rest = m[2]?.trim();
        const title = rest || lines.slice(k + 1).find((l) => !/^\d+$/.test(l) && l.length > 1) || "";
        out.push({ page: i + 1, label: `Capítulo ${m[1]}`, title: title.slice(0, 120) });
        return;
      }
    }
    const first = lines[0]!.toLowerCase().replace(/[.:]$/, "");
    if (FRONT.includes(first) && first !== "sumário" && first !== "sumario") {
      out.push({ page: i + 1, title: lines[0]!.replace(/[.:]$/, "") });
    }
  });
  // evita repetir o mesmo capítulo (página seguinte com o mesmo cabeçalho)
  return out.filter((e, k) => !out.slice(0, k).some((x) => x.label && x.label === e.label));
}

/** Sumário ⇄ texto para editar no painel: "12 - Capítulo 1 · Lavo a minha rede" */
export function tocToText(toc: TocEntry[] | null | undefined) {
  return (toc ?? []).map((e) => e.section ? `# ${e.title}` : `${e.page} - ${e.label ? `${e.label} · ` : ""}${e.title}`).join("\n");
}
export function textToToc(text: string): TocEntry[] {
  const out: TocEntry[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("# ")) { out.push({ page: 1, title: line.slice(2).trim(), section: true }); continue; }
    const match = line.match(/^(\d{1,4})\s*[-–|:.]\s*(.+)$/);
    if (!match) continue;
    const [label, ...rest] = match[2]!.split(" · ");
    out.push(rest.length ? { page: Number(match[1]), label: label!.trim(), title: rest.join(" · ").trim() } : { page: Number(match[1]), title: match[2]!.trim() });
  }
  return out;
}

/** Capa (página 1) para listas. */
export function coverPath(book: Book) {
  return book.cover_path || (book.pages_dir && book.page_count ? pageFile(book.pages_dir, 1) : null);
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Endereço da página de vendas do livro (o livro principal tem a página /livro). */
export const salesPath = (book: Pick<Book, "slug">) => (book.slug === "cafe-musica-e-cristo" ? "/livro" : `/comprar/${book.slug}`);
