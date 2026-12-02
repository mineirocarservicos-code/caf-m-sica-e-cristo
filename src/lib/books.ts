// E-book: cadastro dos livros e endereços das páginas (imagens).
import { db } from "./db";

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
