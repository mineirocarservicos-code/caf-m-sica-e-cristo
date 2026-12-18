// Transforma o PDF do livro em imagens (uma por página), no próprio navegador.
// Usa o pdf.js guardado em /public/vendor/pdfjs (só é carregado no painel).

type PdfPage = {
  getViewport: (o: { scale: number }) => { width: number; height: number };
  render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown; background?: string }) => {
    promise: Promise<void>;
  };
  cleanup: () => void;
  getTextContent: () => Promise<{ items: { str?: string; hasEOL?: boolean; transform?: number[] }[] }>;
};
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPage>; destroy: () => Promise<void> };
type PdfJs = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (o: { data: Uint8Array; standardFontDataUrl?: string }) => { promise: Promise<PdfDoc> };
};

let loading: Promise<PdfJs> | null = null;

function loadPdfJs(): Promise<PdfJs> {
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const w = window as unknown as { pdfjsLib?: PdfJs };
    if (w.pdfjsLib) return resolve(w.pdfjsLib);
    const s = document.createElement("script");
    s.src = "/vendor/pdfjs/pdf.min.js";
    s.onload = () => {
      const lib = (window as unknown as { pdfjsLib?: PdfJs }).pdfjsLib;
      if (!lib) return reject(new Error("Leitor de PDF não carregou."));
      lib.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.js";
      resolve(lib);
    };
    s.onerror = () => {
      loading = null;
      reject(new Error("Leitor de PDF não carregou."));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export type PdfInfo = { pages: number; width: number; height: number };

/**
 * Abre o PDF e chama `onPage` com a imagem (JPEG) de cada página, em ordem.
 * `width` = largura da imagem em pixels (boa para ler no celular e conferir a impressão).
 */
export async function pdfToImages(
  file: File,
  onPage: (n: number, blob: Blob, info: PdfInfo, text: string) => Promise<void>,
  opts: { width?: number; quality?: number; signal?: AbortSignal } = {},
): Promise<PdfInfo> {
  const lib = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await lib.getDocument({ data, standardFontDataUrl: "/vendor/pdfjs/standard_fonts/" }).promise;
  try {
    const first = await doc.getPage(1);
    const base = first.getViewport({ scale: 1 });
    const info: PdfInfo = { pages: doc.numPages, width: Math.round(base.width), height: Math.round(base.height) };
    const targetW = opts.width ?? 1400;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Seu navegador não conseguiu desenhar o PDF.");
    for (let n = 1; n <= doc.numPages; n++) {
      if (opts.signal?.aborted) throw new DOMException("Cancelado", "AbortError");
      const page = n === 1 ? first : await doc.getPage(n);
      const v1 = page.getViewport({ scale: 1 });
      const scale = Math.min(4, targetW / v1.width);
      const vp = page.getViewport({ scale });
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao gerar a página"))), "image/jpeg", opts.quality ?? 0.86),
      );
      let text = "";
      try {
        text = pageText(await page.getTextContent(), v1.width);
      } catch {
        /* página sem texto (só imagem) */
      }
      page.cleanup();
      await onPage(n, blob, info, text);
    }
    return info;
  } finally {
    void doc.destroy();
  }
}

/** Junta os pedaços de texto da página em linhas legíveis. */
function pageText(content: { items: { str?: string; hasEOL?: boolean; transform?: number[] }[] }, pageWidth: number) {
  const isContentsPage = content.items.some((it) => /sum[aá]rio/i.test(it.str ?? ""));
  const positioned = content.items.map((it) => {
    const x = it.transform?.[4] ?? 0;
    const y = it.transform?.[5] ?? 0;
    const inMiddleColumn = x > pageWidth * 0.14 && x < pageWidth * 0.8;
    return { str: (it.str ?? "").replace(/\s+/g, " ").trim(), x, y: isContentsPage && inMiddleColumn ? y + 6.5 : y };
  }).filter((it) => it.str.length > 0);
  const rows: { y: number; items: typeof positioned }[] = [];
  for (const item of positioned) {
    let row = rows.find((candidate) => Math.abs(candidate.y - item.y) <= 3.5);
    if (!row) { row = { y: item.y, items: [] }; rows.push(row); }
    row.items.push(item);
  }
  return rows.sort((a, b) => b.y - a.y)
    .map((row) => row.items.sort((a, b) => a.x - b.x).map((it) => it.str).join(" ").replace(/\s+/g, " ").trim())
    .filter(Boolean).join("\n");
}
