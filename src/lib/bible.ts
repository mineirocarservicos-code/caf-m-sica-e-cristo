// Bíblia Online — texto da Bíblia Livre (BLIVRE), revisão 2018 da tradução de
// João Ferreira de Almeida (1819), licença Creative Commons Atribuição 4.0 Brasil.
// Os arquivos ficam em /public/biblia (um por livro) e são carregados sob demanda.

export const BIBLE_CREDIT =
  "Bíblia Livre (BLIVRE), Copyright © 2018 Diego Santos, Mario Sérgio e Marco Teles. Licença Creative Commons Atribuição 4.0 Brasil.";
export const BIBLE_SHORT = "Bíblia Livre (BLIVRE)";

export type BookInfo = {
  slug: string;
  nome: string;
  abrev: string;
  testamento: "OT" | "NT";
  caps: number[]; // quantidade de versículos de cada capítulo
  aliases: string[];
};

export type Book = {
  slug: string;
  nome: string;
  abrev: string;
  testamento: "OT" | "NT";
  capitulos: string[][];
};

export type Ref = {
  book: BookInfo;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
};

export type Verse = { number: number; text: string };

let booksPromise: Promise<BookInfo[]> | null = null;
const bookCache = new Map<string, Promise<Book>>();
let textPromise: Promise<Record<string, string[][]>> | null = null;

export function loadBooks(): Promise<BookInfo[]> {
  booksPromise ??= fetch("/biblia/livros.json").then((r) => {
    if (!r.ok) throw new Error("Não foi possível carregar a Bíblia.");
    return r.json() as Promise<BookInfo[]>;
  });
  return booksPromise;
}

export function loadBook(slug: string): Promise<Book> {
  let p = bookCache.get(slug);
  if (!p) {
    p = fetch(`/biblia/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error("Livro não encontrado.");
      return r.json() as Promise<Book>;
    });
    bookCache.set(slug, p);
  }
  return p;
}

/** Texto inteiro (para a busca por palavras). Só carrega quando alguém pesquisa. */
export function loadAllText(): Promise<Record<string, string[][]>> {
  textPromise ??= fetch("/biblia/texto.json").then((r) => r.json());
  return textPromise;
}

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Limpa as marcas da tradução: [palavras acrescentadas] e títulos de salmos no v. 1. */
export function cleanVerse(text: string, opts: { stripPsalmTitle?: boolean } = {}): string {
  let t = text
    .replace(/\[\s*/g, "")
    .replace(/\s*\]/g, "")
    .replace(/(\p{L})-\s+(\p{L})/gu, "$1-$2")
    .replace(/\s+([;,.:!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (opts.stripPsalmTitle) t = t.replace(/^(Salmo|Cântico|Oração|Para o regente)[^:]{0,80}:\s*/i, "");
  return t;
}

export function capitalizeFirst(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/**
 * Entende referências como "João 3:16", "jo 3.16-18", "1 Coríntios 13", "Sl 23", "salmos".
 * Devolve null quando o texto não parece uma referência.
 */
export function parseReference(input: string, books: BookInfo[]): Ref | null {
  const q = input.toLowerCase().trim().replace(/\s+/g, " ");
  const m = q.match(/^([1-3]?\s?[a-zà-ÿ]+(?:\s[a-z]+)?)\s*(\d+)?(?:\s*[:.,]\s*(\d+)(?:\s*-\s*(\d+))?)?$/);
  if (!m) return null;
  const name = (m[1] ?? "").replace(/^([1-3])\s/, "$1");
  const book = findBook(name, books);
  if (!book) return null;
  const chapter = m[2] ? Number(m[2]) : 1;
  if (chapter < 1 || chapter > book.caps.length) return null;
  const ref: Ref = { book, chapter };
  if (m[3]) {
    const max = book.caps[chapter - 1] ?? 0;
    const a = Math.min(Math.max(1, Number(m[3])), max);
    const b = m[4] ? Math.min(Math.max(a, Number(m[4])), max) : a;
    ref.verseStart = a;
    ref.verseEnd = b;
  }
  return ref;
}

export function findBook(name: string, books: BookInfo[]): BookInfo | undefined {
  const raw = name.toLowerCase().replace(/\s+/g, "");
  const n = normalize(name).replace(/\s+/g, "");
  if (!n) return undefined;
  const keys = (b: BookInfo) => [b.nome, b.abrev, ...b.aliases].map((k) => k.toLowerCase().replace(/\s+/g, ""));
  // 1) igual com acento ("jó" = Jó, "jo" = João)
  const withAccent = books.find((b) => keys(b).includes(raw));
  if (withAccent) return withAccent;
  // 2) igual sem acento (João tem prioridade sobre Jó para "jo")
  const plain = books.filter((b) => keys(b).some((k) => normalize(k) === n));
  if (plain.length) return plain.find((b) => b.slug === "joao") ?? plain[0];
  if (n.length < 3) return undefined;
  return books.find((b) => normalize(b.nome).replace(/\s+/g, "").startsWith(n));
}

export function formatRef(ref: Ref, short = false): string {
  const name = short ? ref.book.abrev : ref.book.nome;
  if (!ref.verseStart) return `${name} ${ref.chapter}`;
  const v = ref.verseEnd && ref.verseEnd !== ref.verseStart ? `${ref.verseStart}-${ref.verseEnd}` : `${ref.verseStart}`;
  return `${name} ${ref.chapter}:${v}`;
}

/** Busca os versículos de uma referência. */
export async function getVerses(ref: Ref): Promise<Verse[]> {
  const book = await loadBook(ref.book.slug);
  const chapter = book.capitulos[ref.chapter - 1] ?? [];
  const start = ref.verseStart ?? 1;
  const end = ref.verseEnd ?? chapter.length;
  const out: Verse[] = [];
  for (let n = start; n <= end; n++) {
    const raw = chapter[n - 1];
    if (raw) {
      out.push({
        number: n,
        text: cleanVerse(raw, { stripPsalmTitle: ref.book.slug === "salmos" && n === 1 }),
      });
    }
  }
  return out;
}

export type SearchHit = { book: BookInfo; chapter: number; verse: number; text: string };

/** Busca por palavras em toda a Bíblia (até `limit` resultados). */
export async function searchText(query: string, books: BookInfo[], limit = 100): Promise<SearchHit[]> {
  const words = normalize(query)
    .split(/\s+/)
    .filter((w) => w.length > 1);
  if (words.length === 0) return [];
  const all = await loadAllText();
  const hits: SearchHit[] = [];
  for (const b of books) {
    const chapters = all[b.slug] ?? [];
    for (let c = 0; c < chapters.length; c++) {
      const verses = chapters[c] ?? [];
      for (let v = 0; v < verses.length; v++) {
        const t = verses[v];
        if (!t) continue;
        const n = normalize(t);
        if (words.every((w) => n.includes(w))) {
          hits.push({ book: b, chapter: c + 1, verse: v + 1, text: cleanVerse(t) });
          if (hits.length >= limit) return hits;
        }
      }
    }
  }
  return hits;
}
