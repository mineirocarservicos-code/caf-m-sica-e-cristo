import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { carregarTextos, contagemJejuns, montarPaginas, restaurarTexto, salvarTexto } from "@/lib/jejum";
import { PAGINAS_BASE } from "@/lib/jejumTextos";

export const Route = createFileRoute("/admin/jejum")({
  component: AdminJejum,
});

function AdminJejum() {
  const qc = useQueryClient();
  const contagem = useQuery({ queryKey: ["admin-jejum-contagem"], queryFn: contagemJejuns });
  const textos = useQuery({ queryKey: ["jejum-textos"], queryFn: carregarTextos });
  const paginas = useMemo(() => montarPaginas(textos.data), [textos.data]);
  const [n, setN] = useState(PAGINAS_BASE[0]?.n ?? 3);
  const atual = paginas.find((p) => p.n === n);
  const [texto, setTexto] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  useEffect(() => {
    setTexto((atual?.linhas ?? []).join("\n"));
    setMsg(null);
  }, [atual?.n, textos.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const editada = textos.data?.[n] !== undefined;
  const c = contagem.data;

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-extrabold">Jejum (Café, Jejum e Oração)</h1>
        <p className="text-sm text-[var(--muted-ink)]">Diário digital em cafemusicaecristo.com.br/jejum</p>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Começados", c?.total],
          ["Finalizados", c?.finalizados],
          ["Em andamento", c?.andamento],
        ].map(([t, v]) => (
          <div key={String(t)} className="rounded-2xl bg-white/80 p-4 shadow">
            <p className="text-3xl font-extrabold">{v ?? "…"}</p>
            <p className="text-xs font-semibold text-[var(--muted-ink)]">{t}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-2xl bg-white/80 p-4 shadow">
        <h2 className="text-lg font-bold">Textos das páginas</h2>
        <p className="text-xs text-[var(--muted-ink)]">
          Cada linha deste campo é uma linha do livro. Mude o texto com cuidado e mantenha o mesmo número de linhas, porque os campos de preencher se encaixam entre elas. Os campos em si não mudam.
        </p>
        <select value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 font-semibold">
          {paginas.map((p) => (
            <option key={p.n} value={p.n}>
              Página {p.n} · {p.linhas.find((l) => l.trim()) ?? ""}
              {textos.data?.[p.n] !== undefined ? " (editada)" : ""}
            </option>
          ))}
        </select>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={14} className="w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm" />
        {msg && <p className={`text-sm font-semibold ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.t}</p>}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                await salvarTexto(n, texto.split("\n"));
                await qc.invalidateQueries({ queryKey: ["jejum-textos"] });
                setMsg({ ok: true, t: "Salvo! Já aparece no site." });
              } catch (e) {
                setMsg({ ok: false, t: e instanceof Error ? e.message : "Não foi possível salvar." });
              }
            }}
            className="rounded-lg bg-[var(--coffee)] px-4 py-2.5 font-bold text-white"
          >
            Salvar texto
          </button>
          {editada && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await restaurarTexto(n);
                  await qc.invalidateQueries({ queryKey: ["jejum-textos"] });
                  setMsg({ ok: true, t: "Voltou ao texto original do livro." });
                } catch (e) {
                  setMsg({ ok: false, t: e instanceof Error ? e.message : "Não foi possível restaurar." });
                }
              }}
              className="rounded-lg border border-black/20 px-4 py-2.5 font-bold"
            >
              Voltar ao original
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
