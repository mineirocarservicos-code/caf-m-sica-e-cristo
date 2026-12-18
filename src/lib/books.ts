// E-book: cadastro dos livros e endereços das páginas (imagens).
import { db } from "./db";

/** Item do sumário: página (1 = capa). */
export type TocEntry = { page: number; label?: string | null; title: string };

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
  toc?: TocEntry[] | null;
  text_path?: string | null;
  /** "free" = quem tem conta grátis lê; "pro" = só plano Pro */
  access?: "free" | "pro" | null;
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
  return tocFromChapters(texts);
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
  // O sumário pode ocupar mais de uma página. Reúne todas as páginas que
  // pertencem ao bloco do sumário, em vez de considerar somente a primeira.
  const summaryPages: number[] = [];
  let started = false;
  for (let i = 0; i < texts.length; i++) {
    const ls = lines(texts[i] ?? "");
    const hasHeading = ls.some((l) => /^sum[aá]rio$/i.test(l));
    if (hasHeading) {
      started = true;
      summaryPages.push(i);
      continue;
    }
    if (!started) continue;
    // Uma página seguinte continua sendo sumário quando contém vários
    // números de página ou títulos de capítulos; encerra ao chegar ao miolo.
    const numericLines = ls.filter((l) => /^\d{1,4}$/.test(l)).length;
    const chapterLines = ls.filter((l) => /^cap[ií]tulo\s*\d{1,3}\b/i.test(l)).length;
    if (numericLines >= 2 || chapterLines >= 2) summaryPages.push(i);
    else if (ls.length && !FRONT.includes(plain(ls[0]!))) break;
  }
  if (!summaryPages.length) return null;

  const brand = (l: string) => /^caf[eé],?\s+m[uú]sica\s+e\s+cristo$/i.test(l);
  const summaryLines = summaryPages.flatMap((i) => lines(texts[i] ?? ""));
  const titles = summaryLines.filter(
    (l) => !/^\d{1,4}$/.test(l) && !/^sum[aá]rio$/i.test(l) && !brand(l) && l.length > 1,
  );

  // Mantém a ordem do sumário e tenta associar os números impressos aos títulos.
  const nums = summaryLines.filter((l) => /^\d{1,4}$/.test(l)).map(Number);
  const pages: number[] = [];
  for (let k = nums.length - 1; k >= 0; k--) {
    if (pages.length && nums[k]! >= pages[0]!) break;
    pages.unshift(nums[k]!);
  }

  const out: TocEntry[] = [];
  const usedLabels = new Set<string>();
  const chapterEntries = tocFromChapters(texts);
  const chapterByLabel = new Map(
    chapterEntries.filter((e) => e.label).map((e) => [plain(e.label!), e]),
  );

  // Primeiramente, usa os capítulos detectados nas páginas reais do livro.
  // Isso recupera capítulos omitidos quando o sumário ocupa mais de uma página
  // ou quando o extrator separa o número e o título em blocos diferentes.
  const addChapter = (entry: TocEntry) => {
    const key = plain(entry.label ?? entry.title);
    if (!key || usedLabels.has(key)) return;
    usedLabels.add(key);
    out.push(entry);
  };

  // Se o sumário contém entradas explicitamente rotuladas como capítulos,
  // associa-as ao capítulo correspondente no miolo sem limitar a quantidade.
  for (const title of titles) {
    const m = title.match(/^(cap[ií]tulo\s*\d{1,3})\s*(?:[·:–—-]\s*)?(.*)$/i);
    if (!m) continue;
    const key = plain(m[1]!);
    const found = chapterByLabel.get(key);
    if (found) addChapter({ ...found, title: m[2]?.trim() || found.title });
  }

  // Inclui os itens não numerados do sumário (prefácio, introdução etc.)
  // e resolve a página pelo título quando possível.
  for (const title of titles) {
    if (/^cap[ií]tulo\s*\d{1,3}\b/i.test(title)) continue;
    const want = plain(title);
    // O texto extraído das páginas pode juntar título e pontuação ou quebrar
    // a linha em blocos. Procura o título normalizado na página inteira.
    const foundIndex = texts.findIndex((t, i) => !summaryPages.includes(i) && plain(t).includes(want));
    if (foundIndex >= 0 && !out.some((e) => e.page === foundIndex + 1)) {
      out.push({ page: foundIndex + 1, title });
    }
  }

  // Não descarta entradas do sumário que não puderam ser reconhecidas como
  // capítulo: tenta usar a sequência de páginas impressas como referência.
  if (!out.length && titles.length >= 2 && pages.length) {
    const lead = Math.max(0, titles.length - pages.length);
    const firstSummaryPage = summaryPages[0]!;
    titles.forEach((title, k) => {
      const printed = pages[k - lead];
      const page = k < lead ? firstSummaryPage + 2 + k : printed;
      if (page && page >= 1 && page <= texts.length) out.push({ page, title });
    });
  }

  // Completa qualquer capítulo real que tenha ficado fora da extração textual
  // do sumário. O menu nunca termina artificialmente no capítulo 32.
  for (const entry of chapterEntries) addChapter(entry);

  if (!out.length) return null;
  return out.sort((a, b) => a.page - b.page);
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
  return (toc ?? []).map((e) => `${e.page} - ${e.label ? `${e.label} · ` : ""}${e.title}`).join("\n");
}
export function textToToc(text: string): TocEntry[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .map((l) => l.match(/^(\d{1,4})\s*[-–|:.]\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => {
      const [label, ...rest] = m[2]!.split(" · ");
      return rest.length
        ? { page: Number(m[1]), label: label!.trim(), title: rest.join(" · ").trim() }
        : { page: Number(m[1]), title: m[2]!.trim() };
    })
    .sort((a, b) => a.page - b.page);
}

/** Capa (página 1) para listas. */
export function coverPath(book: Book) {
  return book.pages_dir && book.page_count ? pageFile(book.pages_dir, 1) : null;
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
