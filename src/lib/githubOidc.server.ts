// Confere que a chamada veio do GitHub Actions DESTE repositório (token OIDC do GitHub).
// Não precisa de senha guardada: o GitHub assina o token e nós conferimos a assinatura.

const ISSUER = "https://token.actions.githubusercontent.com";
export const OIDC_AUDIENCE = "cafemusicaecristo";
const REPOSITORY = "mineirocarservicos-code/caf-m-sica-e-cristo";

function b64urlToBytes(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

let jwksCache: { at: number; keys: (JsonWebKey & { kid?: string })[] } | null = null;

async function jwks() {
  if (jwksCache && Date.now() - jwksCache.at < 60 * 60 * 1000) return jwksCache.keys;
  const res = await fetch(`${ISSUER}/.well-known/jwks`);
  if (!res.ok) throw new Error("Não foi possível conferir o GitHub.");
  const data = (await res.json()) as { keys: (JsonWebKey & { kid?: string })[] };
  jwksCache = { at: Date.now(), keys: data.keys };
  return data.keys;
}

/** Retorna true se o cabeçalho Authorization traz um token válido do GitHub deste repositório. */
export async function isFromOurGithub(request: Request): Promise<boolean> {
  try {
    const auth = request.headers.get("authorization") ?? "";
    const token = auth.replace(/^Bearer\s+/i, "");
    const [h, p, sig] = token.split(".");
    if (!h || !p || !sig) return false;
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(h))) as { kid?: string; alg?: string };
    const claims = JSON.parse(new TextDecoder().decode(b64urlToBytes(p))) as {
      iss?: string;
      aud?: string | string[];
      exp?: number;
      repository?: string;
    };
    if (header.alg !== "RS256") return false;
    if (claims.iss !== ISSUER) return false;
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes(OIDC_AUDIENCE)) return false;
    if (claims.repository !== REPOSITORY) return false;
    if (!claims.exp || claims.exp * 1000 < Date.now()) return false;
    const jwk = (await jwks()).find((k) => k.kid === header.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey(
      "jwk",
      { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true } as JsonWebKey,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    return await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      b64urlToBytes(sig) as unknown as BufferSource,
      new TextEncoder().encode(`${h}.${p}`) as unknown as BufferSource,
    );
  } catch {
    return false;
  }
}
