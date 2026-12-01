import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabase as lovableClient } from "@/integrations/supabase/client";

/**
 * Banco de dados do site.
 *
 * - Se OWN_SUPABASE_URL e OWN_SUPABASE_ANON_KEY estiverem preenchidos, o site usa
 *   um projeto Supabase próprio (fora do Lovable Cloud).
 * - Se estiverem vazios, usa o banco do Lovable Cloud deste projeto.
 *
 * A chave "anon"/"publishable" é pública por natureza (fica no navegador de qualquer
 * visitante); a segurança vem das regras RLS do banco. Nunca coloque aqui a chave
 * "service_role" nem a senha do banco.
 */
const OWN_SUPABASE_URL = "";
const OWN_SUPABASE_ANON_KEY = "";

/**
 * Endereço oficial do site (domínio próprio). Usado nos links permanentes e QR Codes.
 * Pode ser definido aqui ou no painel, em Configurações > Endereço do site.
 */
export const SITE_URL = "";

let runtimeSiteUrl = "";
export function setRuntimeSiteUrl(url: string | null | undefined) {
  runtimeSiteUrl = (url ?? "").trim();
}

let ownClient: SupabaseClient | undefined;

export function db(): SupabaseClient {
  if (OWN_SUPABASE_URL && OWN_SUPABASE_ANON_KEY) {
    ownClient ??= createClient(OWN_SUPABASE_URL, OWN_SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
    return ownClient;
  }
  return lovableClient as unknown as SupabaseClient;
}

export type Bucket = "audio" | "covers";

/**
 * Endereço de um arquivo enviado (MP3, capa, foto).
 * Os buckets são privados; a rota /f/... do próprio site gera um link assinado.
 */
export function fileUrl(bucket: Bucket, path: string | null | undefined): string | null {
  if (!path) return null;
  // Imagens fixas do próprio site (pasta public/, ex.: "/capas/...") ou links completos.
  if (path.startsWith("/") || /^https?:\/\//.test(path)) return path;
  return `/f/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function siteOrigin(): string {
  const configured = runtimeSiteUrl || SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function songLink(slug: string): string {
  return `${siteOrigin()}/m/${slug}`;
}

export function playlistLink(slug: string): string {
  return `${siteOrigin()}/p/${slug}`;
}
