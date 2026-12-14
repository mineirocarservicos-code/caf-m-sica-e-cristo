// Comentários do Instagram. Roda no GitHub Actions (.github/workflows/comentarios.yml).
// ACAO=listar   → imprime COMENTARIOS_JSON=[...] (comentários ainda sem resposta da conta)
// ACAO=responder → DADOS='[{"id":"...","mensagem":"..."}]' publica as respostas
const BASE = process.env.SITE_URL || "https://cafemusicaecristo.com.br";

async function oidc() {
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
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
  try {
    const { comentarios } = await api({ action: "comentarios" });
    console.log(`COMENTARIOS_JSON=${JSON.stringify(comentarios ?? [])}`);
  } catch (e) {
    console.log(`COMENTARIOS_ERRO=${e.message}`);
  }
} else if (acao === "responder") {
  const itens = JSON.parse(process.env.DADOS || "[]");
  let falhas = 0;
  for (const d of itens) {
    try {
      const r = await api({ action: "responder", id: d.id, mensagem: d.mensagem });
      console.log(`respondido ${d.id} → ${r.id}`);
    } catch (e) {
      falhas++;
      console.log(`FALHOU ${d.id}: ${e.message}`);
    }
  }
  if (falhas) process.exit(1);
}
