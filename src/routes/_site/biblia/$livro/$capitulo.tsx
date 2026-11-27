import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, Minus, Plus, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BIBLE_CREDIT, getVerses, loadBooks } from "@/lib/bible";
import { BibleSearch } from "@/components/site/BibleSearch";
import { PageLoading, SongListSkeleton } from "@/components/site/States";
import { pageMeta } from "@/lib/ssr";

type Search = { v?: number; ate?: number };

export const Route = createFileRoute("/_site/biblia/$livro/$capitulo")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const v = Number(s["v"]);
    const ate = Number(s["ate"]);
    return {
      ...(Number.isFinite(v) && v > 0 ? { v } : {}),
      ...(Number.isFinite(ate) && ate > 0 ? { ate } : {}),
    };
  },
  head: () => ({ meta: pageMeta({ title: "Bíblia Online" }) }),
  component: Capitulo,
});

function Capitulo() {
  const { livro, capitulo } = Route.useParams();
  const { v, ate } = Route.useSearch();
  const chapter = Number(capitulo) || 1;
  const books = useQuery({ queryKey: ["bible-books"], queryFn: loadBooks });
  const bookIndex = books.data?.findIndex((b) => b.slug === livro) ?? -1;
  const book = bookIndex >= 0 ? books.data![bookIndex] : undefined;
  const verses = useQuery({
    queryKey: ["bible-chapter", livro, chapter],
    queryFn: () => getVerses({ book: book!, chapter }),
    enabled: !!book && chapter >= 1 && chapter <= book.caps.length,
  });
  const [size, setSize] = useState(19);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("cmc-bible-size"));
      if (saved >= 15 && saved <= 30) setSize(saved);
    } catch {
      /* sem armazenamento */
    }
  }, []);

  useEffect(() => {
    if (book) document.title = `${book.nome} ${chapter} — Bíblia Online`;
  }, [book, chapter]);

  // destaca e rola até o versículo pedido
  useEffect(() => {
    if (!v || !verses.data) return;
    const set = new Set<number>();
    for (let n = v; n <= (ate ?? v); n++) set.add(n);
    setSelected(set);
    setTimeout(() => document.getElementById(`v${v}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }, [v, ate, verses.data]);

  const changeSize = (d: number) => {
    const next = Math.min(30, Math.max(15, size + d));
    setSize(next);
    try {
      localStorage.setItem("cmc-bible-size", String(next));
    } catch {
      /* sem armazenamento */
    }
  };

  if (books.isLoading) return <PageLoading />;
  if (!book || chapter < 1 || chapter > book.caps.length) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-extrabold">Capítulo não encontrado</h1>
        <Link to="/biblia" className="mt-4 inline-block font-bold text-[var(--brand)]">
          Ver todos os livros
        </Link>
      </div>
    );
  }

  // capítulo anterior / próximo (passa de um livro para o outro)
  const prev =
    chapter > 1
      ? { livro: book.slug, capitulo: chapter - 1 }
      : bookIndex > 0
        ? { livro: books.data![bookIndex - 1]!.slug, capitulo: books.data![bookIndex - 1]!.caps.length }
        : null;
  const next =
    chapter < book.caps.length
      ? { livro: book.slug, capitulo: chapter + 1 }
      : bookIndex < books.data!.length - 1
        ? { livro: books.data![bookIndex + 1]!.slug, capitulo: 1 }
        : null;

  const selectedText = () => {
    const list = (verses.data ?? []).filter((x) => selected.has(x.number));
    const nums = list.map((x) => x.number);
    const range =
      nums.length > 1 && nums[nums.length - 1]! - nums[0]! === nums.length - 1
        ? `${nums[0]}-${nums[nums.length - 1]}`
        : nums.join(",");
    return {
      text: list.map((x) => x.text).join(" "),
      ref: `${book.nome} ${chapter}:${range}`,
      url: `${window.location.origin}/biblia/${book.slug}/${chapter}?v=${nums[0]}&ate=${nums[nums.length - 1]}`,
    };
  };

  const toggle = (n: number) =>
    setSelected((s) => {
      const copy = new Set(s);
      if (copy.has(n)) copy.delete(n);
      else copy.add(n);
      return copy;
    });

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/biblia/$livro"
          params={{ livro: book.slug }}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft size={16} /> {book.nome}
        </Link>
        <div className="flex items-center gap-1 rounded-full bg-[var(--surface-2)] p-1">
          <button type="button" onClick={() => changeSize(-1)} aria-label="Diminuir letra" className="rounded-full p-2 hover:bg-[var(--surface-3)]">
            <Minus size={16} />
          </button>
          <span className="px-1 text-sm font-bold">Aa</span>
          <button type="button" onClick={() => changeSize(1)} aria-label="Aumentar letra" className="rounded-full p-2 hover:bg-[var(--surface-3)]">
            <Plus size={16} />
          </button>
        </div>
      </div>

      <div className="mt-5">
        <BibleSearch />
      </div>

      <h1 className="mt-8 text-4xl font-extrabold tracking-tight sm:text-5xl">
        {book.nome} {chapter}
      </h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">Toque nos versículos para selecionar, copiar ou compartilhar.</p>

      <div className="mt-6 space-y-2" style={{ fontSize: `${size}px` }}>
        {verses.isLoading && <SongListSkeleton rows={6} />}
        {verses.data?.map((x) => (
          <p
            id={`v${x.number}`}
            key={x.number}
            onClick={() => toggle(x.number)}
            className={`cursor-pointer scroll-mt-24 rounded-lg px-2 py-1 leading-relaxed transition ${selected.has(x.number) ? "bg-[var(--brand)]/20 text-[var(--text)]" : "text-[var(--text)]/90 hover:bg-[var(--surface-2)]"}`}
          >
            <sup className="mr-1.5 text-[0.6em] font-bold text-[var(--brand)]">{x.number}</sup>
            {x.text}
          </p>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between gap-3">
        {prev ? (
          <Link
            to="/biblia/$livro/$capitulo"
            params={{ livro: prev.livro, capitulo: String(prev.capitulo) }}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-4 py-3 font-semibold hover:bg-[var(--surface-3)]"
          >
            <ChevronLeft size={18} /> Anterior
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to="/biblia/$livro/$capitulo"
            params={{ livro: next.livro, capitulo: String(next.capitulo) }}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--brand)] px-4 py-3 font-bold text-[var(--brand-ink)]"
          >
            Próximo <ChevronRight size={18} />
          </Link>
        )}
      </div>

      <p className="mt-10 text-xs text-[var(--text-muted)]">Texto bíblico: {BIBLE_CREDIT}</p>

      {/* barra de ações quando há versículos selecionados */}
      {selected.size > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(140px+env(safe-area-inset-bottom))] z-[44] flex justify-center px-4 md:bottom-[104px]">
          <div className="flex items-center gap-2 rounded-full bg-[var(--surface-3)] p-1.5 pl-4 shadow-2xl">
            <span className="text-sm font-semibold">
              {selected.size} {selected.size === 1 ? "versículo" : "versículos"}
            </span>
            <button
              type="button"
              onClick={async () => {
                const s = selectedText();
                await navigator.clipboard.writeText(`“${s.text}” — ${s.ref} (BLIVRE)`);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-semibold"
            >
              <Copy size={15} /> {copied ? "Copiado" : "Copiar"}
            </button>
            <button
              type="button"
              onClick={async () => {
                const s = selectedText();
                try {
                  if (navigator.share) await navigator.share({ text: `“${s.text}” — ${s.ref}`, url: s.url });
                  else await navigator.clipboard.writeText(`“${s.text}” — ${s.ref}\n${s.url}`);
                } catch {
                  /* cancelado */
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-3 py-2 text-sm font-bold text-[var(--brand-ink)]"
            >
              <Share2 size={15} /> Compartilhar
            </button>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              aria-label="Limpar seleção"
              className="rounded-full px-2 py-2 text-sm text-[var(--text-muted)]"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
