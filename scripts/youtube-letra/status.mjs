// Situação dos vídeos das músicas (YouTube 16:9 e vertical), guardada no site.
// ACAO=listar  → STATUS_JSON={...} (chave = slug para o 16:9, "short-<slug>" para o vertical)
// ACAO=marcar  → DADOS='[{"slug":"abba","status":"agendado","agendadoPara":"2026-12-15T16:00","metricoolId":"..."}]'
const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";
async function oidc() {
  const r = await fetch(`${process.env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=cafemusicaecristo`, {
    headers: { Authorization: `bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
  });
  return (await r.json()).value;
}
async function api(body) {
  const r = await fetch(`${BASE}/api/postagem-auto`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${await oidc()}` },
    body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`API ${r.status}: ${d.error ?? JSON.stringify(d)}`);
  return d;
}
if ((process.env.ACAO || "listar") === "listar") {
  const { videos } = await api({ action: "youtube-status" });
  console.log(`STATUS_JSON=${JSON.stringify(videos ?? {})}`);
} else {
  for (const d of JSON.parse(process.env.DADOS || "[]")) {
    await api({ action: "youtube-marcar", ...d });
    console.log(`marcado ${d.slug} → ${d.status}`);
  }
}
