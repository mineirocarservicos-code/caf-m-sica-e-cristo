// Lê o QR Code de uma página do livro e devolve o endereço da música (/m/<nome>).
// É o mesmo que a pessoa faria com a câmera: não depende de título nem de capítulo.

type JsQr = (data: Uint8ClampedArray, w: number, h: number, o?: { inversionAttempts?: string }) => { data: string } | null;

let jsqr: Promise<JsQr> | null = null;
function loadJsQr(): Promise<JsQr> {
  if (jsqr) return jsqr;
  jsqr = new Promise((resolve, reject) => {
    const w = window as unknown as { jsQR?: JsQr };
    if (w.jsQR) return resolve(w.jsQR);
    const s = document.createElement("script");
    s.src = "/vendor/jsqr/jsQR.js";
    s.onload = () => {
      const f = (window as unknown as { jsQR?: JsQr }).jsQR;
      if (f) resolve(f);
      else reject(new Error("jsQR"));
    };
    s.onerror = () => {
      jsqr = null;
      reject(new Error("jsQR"));
    };
    document.head.appendChild(s);
  });
  return jsqr;
}

type Detector = { detect: (src: ImageBitmap) => Promise<{ rawValue: string }[]> };

async function readQr(bmp: ImageBitmap): Promise<string | null> {
  // leitor nativo do celular (Android/Chrome), mais rápido
  const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
  if (BD) {
    try {
      const r = await new BD({ formats: ["qr_code"] }).detect(bmp);
      if (r[0]?.rawValue) return r[0].rawValue;
    } catch {
      /* usa o jsQR */
    }
  }
  const decode = await loadJsQr();
  const scale = Math.min(1, 1000 / bmp.width);
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(bmp, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  return decode(img.data, w, h, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

const cache = new Map<string, Promise<string | null>>();

/** Nome da música (slug) do QR Code da página, ou null se a página não tem QR de música. */
export function songSlugFromPage(url: string): Promise<string | null> {
  let p = cache.get(url);
  if (!p) {
    p = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const bmp = await createImageBitmap(await res.blob());
        const text = await readQr(bmp);
        bmp.close();
        const m = text?.match(/\/m\/([a-z0-9-]+)/i);
        return m?.[1]?.toLowerCase() ?? null;
      } catch {
        return null;
      }
    })();
    cache.set(url, p);
  }
  return p;
}
