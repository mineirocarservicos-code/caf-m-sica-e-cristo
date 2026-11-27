/**
 * Busca dados para a página já vir pronta do servidor (SEO e primeira tela rápida).
 * Se demorar ou falhar, devolve null e a página busca de novo no navegador.
 */
export async function safe<T>(promise: Promise<T>, ms = 4000): Promise<T | null> {
  try {
    return await Promise.race([
      promise,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
    ]);
  } catch {
    return null;
  }
}

export const SITE_NAME = "Café, Música e Cristo";
export const DEFAULT_DESCRIPTION =
  "Para ler, ouvir e se apaixonar... por Jesus. Músicas autorais, versículo do dia, Bíblia online e o livro Café, Música e Cristo.";
export const SITE_ORIGIN = "https://cafemusicaecristo.com.br";

/** Meta tags padrão de uma página (título, descrição, Open Graph e Twitter). */
export function pageMeta(opts: { title?: string; description?: string; image?: string | null; path?: string }) {
  const title = opts.title ? `${opts.title} · ${SITE_NAME}` : `${SITE_NAME} — Para ler, ouvir e se apaixonar por Jesus`;
  const description = (opts.description ?? DEFAULT_DESCRIPTION).slice(0, 180);
  const image = opts.image
    ? opts.image.startsWith("http")
      ? opts.image
      : `${SITE_ORIGIN}${opts.image}`
    : `${SITE_ORIGIN}/icons/icon-512.png`;
  const meta: Record<string, string>[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { property: "og:site_name", content: SITE_NAME },
    { name: "twitter:card", content: opts.image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
  if (opts.path) meta.push({ property: "og:url", content: `${SITE_ORIGIN}${opts.path}` });
  return meta;
}
