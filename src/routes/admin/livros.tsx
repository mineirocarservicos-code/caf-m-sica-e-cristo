import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ExternalLink, FileUp, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import {
  coverPath,
  detectToc,
  deleteBook,
  loadTexts,
  pageUrls,
  listBooks,
  removeDir,
  saveBook,
  salesPath,
  slugify,
  textToToc,
  tocToText,
  uploadPage,
  uploadBookCover,
  uploadTexts,
  type Book,
} from "@/lib/books";
import { fileUrl } from "@/lib/db";
import { pdfToImages } from "@/lib/pdfPages";
import { createWorker } from "tesseract.js";
import { AdminModal } from "@/components/admin/AdminModal";
import { BookSections } from "@/components/admin/BookSections";
import { listSections } from "@/lib/books";

export const Route = createFileRoute("/admin/livros")({
  component: AdminLivros,
});

function AdminLivros() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-books"], queryFn: () => listBooks(true) });
  const [editing, setEditing] = useState<Book | "new" | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">Livros (e-book)</h1>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)]"
        >
          <Plus size={16} /> Novo livro
        </button>
      </div>
      <p className="mt-2 text-sm text-[var(--muted-ink)]">
        Envie o PDF do livro e o painel transforma cada página em imagem. No site, o livro abre fechado e se folheia
        como um livro de verdade. Dá para enviar um PDF novo quantas vezes quiser: as páginas antigas são trocadas.
      </p>

      <BookSections />

      {editing && (
        <AdminModal title={editing === "new" ? "Novo livro" : "Editar livro"} onClose={() => setEditing(null)} bare>
        <BookForm
          book={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(b) => {
            setEditing(b);
            void queryClient.invalidateQueries({ queryKey: ["admin-books"] });
            void queryClient.invalidateQueries({ queryKey: ["books"] });
          }}
          onDeleted={() => {
            setEditing(null);
            void queryClient.invalidateQueries();
          }}
        />
        </AdminModal>
      )}

      <div className="mt-5">
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Não foi possível carregar. Se acabou de publicar, o banco pode estar se atualizando: abra o site de novo em
            1 minuto.
          </p>
        ) : !data?.length ? (
          <p className="rounded-xl bg-white/70 p-6 text-center text-[var(--muted-ink)]">Nenhum livro ainda.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.map((b) => {
              const cover = fileUrl("covers", coverPath(b));
              return (
                <li key={b.id}>
                  <button type="button" onClick={() => setEditing(b)} className="block w-full text-left">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-r-lg rounded-l-sm bg-[var(--sand)] shadow-md">
                      {cover ? (
                        <img src={cover} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[var(--muted-ink)]">
                          <BookOpen size={32} />
                        </span>
                      )}
                      <span className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 to-transparent" />
                    </div>
                    <p className="mt-2 font-semibold leading-tight">{b.title}</p>
                    <p className="text-xs text-[var(--muted-ink)]">
                      {b.page_count} páginas · {b.is_published ? "Publicado" : "Rascunho"}
                      {b.access === "pro" ? " · Pro" : ""}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function BookForm({
  book,
  onClose,
  onSaved,
  onDeleted,
}: {
  book: Book | null;
  onClose: () => void;
  onSaved: (b: Book) => void;
  onDeleted: () => void;
}) {
  const [title, setTitle] = useState(book?.title ?? "Café, Música e Cristo");
  const [subtitle, setSubtitle] = useState(book?.subtitle ?? "Para ler, ouvir e se apaixonar… por Jesus.");
  const [description, setDescription] = useState(book?.description ?? "");
  const [published, setPublished] = useState(book?.is_published ?? false);
  const sectionsQ = useQuery({ queryKey: ["book-sections"], queryFn: listSections });
  const [sectionId, setSectionId] = useState<string>(book?.section_id ?? "");
  const [access, setAccess] = useState<"free" | "pro">(book?.access === "pro" ? "pro" : "free");
  const [buyUrl, setBuyUrl] = useState(book?.buy_url ?? "");
  const [salesPage, setSalesPage] = useState(!!book?.sales_page);
  const [tocText, setTocText] = useState(tocToText(book?.toc));
  const [file, setFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [coverInPdf, setCoverInPdf] = useState(!!book?.cover_in_pdf);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [tocProgress, setTocProgress] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!book && !coverFile) {
      setMsg({ ok: false, text: "Envie a imagem da capa do livro antes de salvar." });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      let saved = await saveBook(book?.id ?? null, {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim() || null,
        is_published: published,
        access,
        buy_url: buyUrl.trim() || null,
        sales_page: access === "pro" ? salesPage : false,
        cover_in_pdf: coverInPdf,
        section_id: sectionId || (sectionsQ.data?.[0]?.id ?? null),
        ...(book ? {} : { slug: slugify(title) || `livro-${Date.now()}` }),
        toc: textToToc(tocText),
      });

      if (coverFile) {
        const cover_path = await uploadBookCover(saved.id, coverFile, book?.cover_path);
        saved = await saveBook(saved.id, { cover_path });
        setCoverFile(null);
      }
      if (backFile) {
        const back_cover_path = await uploadBookCover(saved.id, backFile, book?.back_cover_path, "contracapa");
        saved = await saveBook(saved.id, { back_cover_path });
        setBackFile(null);
      }

      let noToc = false;
      if (file) {
        // transforma o PDF em imagens e envia (3 envios ao mesmo tempo)
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        const dir = `livros/${saved.id}/${Date.now()}`;
        const pending = new Set<Promise<void>>();
        let sent = 0;
        let total = 0;
        const texts: string[] = [];
        const info = await pdfToImages(
          file,
          async (n, blob, inf, text) => {
            total = inf.pages;
            texts[n - 1] = text;
            setProgress({ done: sent, total });
            const p = uploadPage(dir, n, blob).then(() => {
              sent++;
              setProgress({ done: sent, total });
            });
            pending.add(p);
            p.finally(() => pending.delete(p)).catch(() => undefined);
            if (pending.size >= 3) await Promise.race(pending);
          },
          { signal: ctrl.signal },
        );
        await Promise.all(pending);
        const old = saved.pages_dir;
        const text_path = await uploadTexts(dir, texts);
        const extractedToc = detectToc(texts);
        noToc = !extractedToc.length;
        // sem sumário legível o livro é salvo mesmo assim (sem menu); nada fica solto no banco
        saved = await saveBook(saved.id, {
          ...(extractedToc.length ? { toc: extractedToc } : {}),
          pages_dir: dir,
          page_count: info.pages,
          page_width: info.width,
          page_height: info.height,
          text_path,
        });
        if (old && old !== dir) void removeDir(old).catch(() => undefined);
        setFile(null);
      }
      setMsg({ ok: true, text: file ? (noToc ? "Livro enviado! Já dá para ler, mas não consegui ler a página SUMÁRIO: o menu ficou sem links." : "Livro enviado! Já dá para ver no site.") : "Salvo!" });
      onSaved(saved);
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Não foi possível salvar." });
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const createToc = async () => {
    if (!book?.pages_dir || !book.page_count) {
      setMsg({ ok: false, text: "Este livro ainda não tem páginas armazenadas para ler." });
      return;
    }
    setBusy(true);
    setMsg(null);
    setTocProgress("Preparando leitura das páginas armazenadas…");
    let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
    try {
      const storedTexts = book.text_path ? await loadTexts(book) : [];
      worker = await createWorker("por");
      const candidateIndex = storedTexts.findIndex((text) => /sum[aá]rio/i.test(text));
      if (candidateIndex < 0) {
        throw new Error("O texto armazenado não identifica qual é a página SUMÁRIO. Interrompi antes de processar centenas de páginas sem resultado.");
      }
      setTocProgress("Lendo a página SUMÁRIO armazenada (página " + (candidateIndex + 1) + ")…");
      const urls = await pageUrls(book);
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.src = urls[candidateIndex]!;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("Não consegui abrir a imagem da página SUMÁRIO armazenada."));
      });
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Não foi possível preparar a leitura da página.");
      const scale = Math.min(1.5, 1600 / image.naturalWidth);
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      setTocProgress("Reconhecendo os títulos e as páginas do sumário…");
      const result = await worker!.recognize(canvas);
      const ocrTexts = Array.from({ length: book.page_count }, (_, i) => i === candidateIndex ? result.data.text : storedTexts[i] ?? "");
      const entries = detectToc(ocrTexts);
      if (!entries.length) throw new Error("A página SUMÁRIO foi localizada, mas os itens não puderam ser reconhecidos com segurança. Nenhum menu incompleto foi salvo.");
      const updated = await saveBook(book.id, { toc: entries });
      setTocText(tocToText(entries));
      setMsg({ ok: true, text: `Sumário criado a partir da página ${candidateIndex + 1}: ${entries.length} links.` });
      onSaved(updated);
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Não foi possível criar o sumário." });
    } finally {
      if (worker) await worker.terminate();
      setBusy(false);
      setTocProgress(null);
    }
  };

  const createSales = async () => {
    const url = buyUrl.trim() || null;
    if (!book) {
      setSalesPage(true);
      setMsg({ ok: true, text: "A página de vendas será criada quando você salvar o livro." });
      return;
    }
    setBusy(true);
    try {
      const updated = await saveBook(book.id, { sales_page: true, buy_url: url });
      setSalesPage(true);
      setMsg({ ok: true, text: `Página de vendas criada: ${salesPath(book)}` });
      onSaved(updated);
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Não foi possível criar a página." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!book || !window.confirm(`Excluir o livro "${book.title}"?`)) return;
    setBusy(true);
    await deleteBook(book);
    onDeleted();
  };

  const input = "mt-1 w-full rounded-xl border border-[var(--sand)] bg-white px-3 py-2.5 outline-none focus:border-[var(--coffee)]";

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-white/80 p-5 shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{book ? "Editar livro" : "Novo livro"}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-1 hover:bg-[var(--sand)]">
          <X size={18} />
        </button>
      </div>

      <label className="block text-sm font-semibold">
        Título
        <input value={title} onChange={(e) => setTitle(e.target.value)} className={input} required />
      </label>
      <label className="block text-sm font-semibold">
        Subtítulo
        <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={input} />
      </label>
      <div className="space-y-2">
        <label className="block text-sm font-semibold">
          Capa do livro
          <span className="mt-1 block text-xs font-normal text-[var(--muted-ink)]">
            Envie a imagem frontal da capa (JPG, PNG ou WebP). Ela será usada na galeria, separada das páginas do PDF.
          </span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-[var(--sand)] bg-white/60 p-4">
          <FileUp size={26} className="shrink-0 text-[var(--coffee)]" />
          <span className="min-w-0 flex-1 text-sm">
            <b className="block">{coverFile ? coverFile.name : book?.cover_path ? "Trocar imagem da capa" : "Enviar imagem da capa"}</b>
            <span className="text-[var(--muted-ink)]">{coverFile ? `${(coverFile.size / 1e6).toFixed(1)} MB — será enviada ao salvar` : book?.cover_path ? "Já existe uma capa cadastrada. Envie outra para substituir." : "Obrigatório para cadastrar um livro novo."}</span>
          </span>
          <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} />
        </label>
        {(coverFile || book?.cover_path) && (
          <img src={(coverFile ? URL.createObjectURL(coverFile) : fileUrl("covers", book?.cover_path ?? undefined)) ?? undefined} alt="Prévia da capa" className="h-48 w-auto rounded-lg object-contain shadow" />
        )}
      </div>

      <label className="flex items-start gap-3 rounded-xl bg-white/60 p-3 text-sm">
        <input type="checkbox" checked={coverInPdf} onChange={(e) => setCoverInPdf(e.target.checked)} className="mt-1 h-5 w-5" />
        <span>
          <b className="block">O PDF já tem a capa na primeira página</b>
          <span className="text-[var(--muted-ink)]">Deixe desmarcado quando o PDF for só o miolo: o leitor abre na capa cadastrada acima e termina na contracapa.</span>
        </span>
      </label>

      <div className="space-y-2">
        <label className="block text-sm font-semibold">
          Contracapa (opcional)
          <span className="mt-1 block text-xs font-normal text-[var(--muted-ink)]">
            No e-book o leitor abre na capa, segue pelo miolo (PDF) e termina na contracapa.
          </span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-[var(--sand)] bg-white/60 p-4">
          <FileUp size={26} className="shrink-0 text-[var(--coffee)]" />
          <span className="min-w-0 flex-1 text-sm">
            <b className="block">{backFile ? backFile.name : book?.back_cover_path ? "Trocar a contracapa" : "Enviar a contracapa"}</b>
            <span className="text-[var(--muted-ink)]">{backFile ? "Será enviada ao salvar" : book?.back_cover_path ? "Já existe uma contracapa cadastrada." : "JPG, PNG ou WebP."}</span>
          </span>
          <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => setBackFile(e.target.files?.[0] ?? null)} />
        </label>
        {(backFile || book?.back_cover_path) && (
          <img src={(backFile ? URL.createObjectURL(backFile) : fileUrl("covers", book?.back_cover_path ?? undefined)) ?? undefined} alt="Prévia da contracapa" className="h-48 w-auto rounded-lg object-contain shadow" />
        )}
      </div>

      <label className="block text-sm font-semibold">
        Descrição (aparece na lista de livros)
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={input} />
      </label>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-[var(--sand)] bg-white/60 p-4">
        <FileUp size={26} className="shrink-0 text-[var(--coffee)]" />
        <span className="min-w-0 flex-1 text-sm">
          <b className="block">{file ? file.name : book?.page_count ? "Enviar um PDF novo" : "Escolher o PDF do livro"}</b>
          <span className="text-[var(--muted-ink)]">
            {file
              ? `${(file.size / 1e6).toFixed(1)} MB — toque em Salvar para enviar`
              : book?.page_count
                ? `Hoje: ${book.page_count} páginas. O PDF novo substitui as páginas.`
                : "O PDF exportado do Canva, com as páginas na ordem do livro."}
          </span>
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-semibold">Sumário digital</label>
          {book?.text_path && (
            <button type="button" onClick={createToc} disabled={busy} className="btn btn-outline btn-sm">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Pencil size={15} />}
              Criar sumário
            </button>
          )}
        </div>
        {tocProgress && <p className="text-xs text-[var(--muted-ink)]" role="status">{tocProgress}</p>}
          <textarea
            value={tocText}
            onChange={(e) => setTocText(e.target.value)}
            rows={6}
            placeholder={"5 - Capítulo 1 · Me entrego a ti\n9 - Capítulo 2 · Escuto a voz\n# Cafés especiais\n175 - Um café para recomeçar\n185 - Um café com gratidão"}
            className={`${input} font-mono text-xs`}
          />
          <span className="mt-1 block text-xs font-normal text-[var(--muted-ink)]">
            Digite ou cole os itens da própria página de sumário, um por linha, na ordem exata. Use “página - Capítulo N · título”. Para cabeçalhos como “Cafés especiais”, comece a linha com #. O PDF não será usado para inventar títulos. A página é a do leitor (capa = 1).
          </span>
      </div>

      {book && book.page_count > 0 && !book.text_path && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Envie o PDF de novo para ativar o sumário automático.
        </p>
      )}

      <label className="block text-sm font-semibold">
        Seção do livro
        <select
          value={sectionId || (sectionsQ.data?.[0]?.id ?? "")}
          onChange={(e) => setSectionId(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 font-normal"
        >
          {(sectionsQ.data ?? []).map((sec) => (
            <option key={sec.id} value={sec.id}>
              {sec.title}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-semibold">
        Quem pode ler
        <select
          value={access}
          onChange={(e) => setAccess(e.target.value === "pro" ? "pro" : "free")}
          className="mt-1 block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 font-normal"
        >
          <option value="free">Grátis — quem criou conta grátis já lê</option>
          <option value="pro">Só plano Pro</option>
        </select>
      </label>

      <label className="block text-sm font-semibold">
        Link para comprar o livro físico
        <input value={buyUrl} onChange={(e) => setBuyUrl(e.target.value)} placeholder="https://loja.uiclap.com/titulo/…" inputMode="url" className={input} />
      </label>

      {access === "pro" && (
        <div className="rounded-xl bg-[var(--sand)]/50 p-3 text-sm">
          {salesPage && book ? (
            <p>
              Página de vendas criada:{" "}
              <a href={salesPath(book)} target="_blank" rel="noopener noreferrer" className="font-bold underline">
                {salesPath(book)}
              </a>
              . O botão Comprar usa o link acima; é só salvar para atualizar.
            </p>
          ) : salesPage ? (
            <p>A página de vendas será criada ao salvar o livro.</p>
          ) : (
            <button type="button" disabled={busy} onClick={() => void createSales()} className="rounded-lg bg-[var(--coffee)] px-4 py-2.5 font-bold text-white disabled:opacity-60">
              Criar página de vendas
            </button>
          )}
        </div>
      )}

      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-5 w-5" />
        Publicado (aparece para todos no site)
      </label>

      {progress && (
        <div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--sand)]">
            <div
              className="h-full bg-[var(--coffee)] transition-[width]"
              style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 3}%` }}
            />
          </div>
          <p className="mt-1 text-sm text-[var(--muted-ink)]">
            {progress.total
              ? `Preparando as páginas: ${progress.done} de ${progress.total}. Deixe esta tela aberta.`
              : "Abrindo o PDF…"}
          </p>
        </div>
      )}
      {msg && (
        <p className={`rounded-lg p-3 text-sm ${msg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
          {msg.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Salvar
        </button>
        {book?.page_count ? (
          <Link
            to="/ler/$slug"
            params={{ slug: book.slug }}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-4 py-2 text-sm font-semibold text-[var(--coffee)]"
          >
            <ExternalLink size={15} /> Ver no site
          </Link>
        ) : null}
        {book && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="ml-auto inline-flex items-center gap-1.5 text-sm text-red-700"
          >
            <Trash2 size={15} /> Excluir
          </button>
        )}
      </div>
      {book && !book.is_published && book.page_count > 0 && (
        <p className="text-xs text-[var(--muted-ink)]">
          <Pencil size={12} className="inline" /> Rascunho: só você (logado no painel) consegue ver em “Ver no site”.
        </p>
      )}
    </form>
  );
}
