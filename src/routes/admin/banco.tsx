import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Database, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { callDbApi as call, usePendingMigrations } from "@/lib/dbUpdates";

export const Route = createFileRoute("/admin/banco")({
  component: Banco,
});

function Banco() {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch, isFetching } = usePendingMigrations();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const list = data?.migrations ?? [];
  const pending = list.filter((m) => !m.applied);

  const apply = async () => {
    setBusy(true);
    setResult(null);
    const r = await call("POST");
    setBusy(false);
    if (r.error) {
      setResult({
        ok: false,
        text: r.failed ? `Parou em "${r.failed}": ${r.error}` : r.error,
      });
    } else {
      setResult({
        ok: true,
        text: r.applied?.length
          ? `Banco atualizado! Aplicado: ${r.applied.join(", ")}`
          : "Nada para atualizar, o banco já está em dia.",
      });
    }
    await queryClient.invalidateQueries();
  };

  return (
    <div>
      <h1 className="flex items-center gap-3 font-hand text-4xl text-[var(--coffee)]">
        <Database /> Banco de dados
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted-ink)]">
        As mudanças de banco ficam no código (pasta <code>db/migrations</code> no GitHub). Quando
        chegar uma atualização nova, ela aparece aqui como pendente: toque em{" "}
        <b>Atualizar banco</b> e pronto, sem precisar do chat do Lovable.
      </p>

      {data?.error && (
        <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">{data.error}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={apply}
          disabled={busy || pending.length === 0}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-3 font-semibold text-[var(--cream)] disabled:opacity-50"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
          {busy ? "Atualizando…" : `Atualizar banco${pending.length ? ` (${pending.length})` : ""}`}
        </button>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--coffee)] px-4 py-3 text-sm font-semibold text-[var(--coffee)]"
        >
          <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} /> Verificar
        </button>
      </div>

      {result && (
        <p
          className={`mt-4 rounded-lg p-3 text-sm ${result.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
        >
          {result.text}
        </p>
      )}

      <ul className="mt-6 divide-y divide-[var(--line)] rounded-xl bg-white/70">
        {isLoading && <li className="p-4 text-[var(--muted-ink)]">Carregando…</li>}
        {list.map((m) => (
          <li key={m.name} className="flex items-center gap-3 p-3">
            {m.applied ? (
              <CheckCircle2 size={18} className="text-green-700" />
            ) : (
              <Clock size={18} className="text-amber-600" />
            )}
            <span className="min-w-0 flex-1 truncate font-mono text-sm">{m.name}</span>
            <span className="text-xs text-[var(--muted-ink)]">
              {m.applied
                ? m.applied_at
                  ? new Date(m.applied_at).toLocaleDateString("pt-BR")
                  : "aplicada"
                : "pendente"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
