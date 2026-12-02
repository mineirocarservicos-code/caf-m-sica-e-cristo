// E-book: cadastro dos livros e endereços das páginas (imagens).
import { db } from "./db";
import { audioFile, type BookAudio } from "./bookAudio";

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
  /** narração com voz neural (feita pelo GitHub) */
  audio?: BookAudio | null;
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

/** Endereços da narração de cada página (null = página sem áudio). */
export async function audioUrls(book: Book): Promise<(string | null)[] | null> {
  const a = book.audio;
  if (!a?.dir || !a.pages?.length) return null;
  const pages = a.pages.map((v, i) => (v ? i + 1 : 0)).filter(Boolean);
  const paths = pages.map((n) => audioFile(a.dir, n));
  const { data } = await db().storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 6);
  const out: (string | null)[] = a.pages.map(() => null);
  pages.forEach((n, k) => {
    out[n - 1] = data?.[k]?.signedUrl || `/f/${BUCKET}/${paths[k]}`;
  });
  return out;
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
