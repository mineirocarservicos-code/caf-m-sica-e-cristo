// Fila do Estúdio → Metricool. Roda no GitHub Actions (.github/workflows/fila-metricool.yml).
// ACAO=listar  → imprime FILA_JSON=[...] com os pedidos pendentes (link público do arquivo incluso)
// ACAO=marcar  → DADOS='{"id":"...","status":"agendado","metricoolId":"...","agendadoPara":"..."}'
const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";

async function oidc() {
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!u || !t) throw new Error("Sem token do GitHub (falta permissions: id-token: write)");
  const r = await fetch(`${u}&audience=cafemusicaecristo`, { headers: { Authorization: `bearer ${t}` } });
  return (await r.json()).value;
}

async function api(body) {
  const r = await fetch(`${BASE}/api/postagem-auto`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${await oidc()}` },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`API ${r.status}: ${data.error ?? JSON.stringify(data)}`);
  return data;
}

const acao = process.env.ACAO || "listar";
if (acao === "listar") {
  const { pedidos } = await api({ action: "fila" });
  console.log(`FILA_JSON=${JSON.stringify(pedidos ?? [])}`);
} else if (acao === "marcar") {
  const itens = JSON.parse(process.env.DADOS || "[]");
  for (const d of Array.isArray(itens) ? itens : [itens]) {
    await api({ action: "fila-marcar", ...d });
    console.log(`marcado: ${d.id} → ${d.status}`);
  }
} else {
  throw new Error(`ação desconhecida: ${acao}`);
}
