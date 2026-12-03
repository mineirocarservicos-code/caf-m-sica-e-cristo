import { siteOrigin } from "./db";

/** Compartilha o link do site (WhatsApp etc.); se o aparelho não permitir, copia o link. */
export async function shareSite(): Promise<"shared" | "copied" | "none"> {
  const url = siteOrigin() || (typeof window !== "undefined" ? window.location.origin : "");
  const text = "Café, Música e Cristo — para ler, ouvir e se apaixonar... por Jesus.";
  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title: "Café, Música e Cristo", text, url });
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "none";
  }
}
