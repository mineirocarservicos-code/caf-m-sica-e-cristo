import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown } from "lucide-react";
import { useState } from "react";
import { adminListAccounts, adminSetPlan, type AccountRow } from "@/lib/account";

export const Route = createFileRoute("/admin/contas")({
  component: AdminContas,
});

function isPro(a: AccountRow): boolean {
  return a.plan === "pro" && (!a.plan_until || new Date(a.plan_until) > new Date());
}

/** Data (AAAA-MM-DD) no horário de Brasília, para o campo de data. */
function dateInput(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

function AdminContas() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-accounts"], queryFn: adminListAccounts });
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  // o que você está mexendo em cada conta antes de salvar
  const [drafts, setDrafts] = useState<Record<string, { pro: boolean; until: string }>>({});
  const draftOf = (a: AccountRow) => drafts[a.user_id] ?? { pro: isPro(a), until: dateInput(a.plan_until) };
  const setDraft = (a: AccountRow, v: Partial<{ pro: boolean; until: string }>) =>
    setDrafts((d) => ({ ...d, [a.user_id]: { ...draftOf(a), ...v } }));

  const saveDraft = async (a: AccountRow) => {
    const d = draftOf(a);
    setBusy(a.user_id);
    setMsg(null);
    try {
      // vence no fim do dia escolhido (Brasília); sem data = sem vencimento
      const until = d.pro && d.until ? new Date(`${d.until}T23:59:59-03:00`).toISOString() : null;
      await adminSetPlan(a.user_id, d.pro ? "pro" : "free", until);
      await queryClient.invalidateQueries({ queryKey: ["admin-accounts"] });
      setDrafts((all) => {
        const { [a.user_id]: _drop, ...rest } = all;
        return rest;
      });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  };

  const list = (data ?? []).filter((a) => {
    const q = search.trim().toLowerCase();
    return !q || `${a.name} ${a.email ?? ""}`.toLowerCase().includes(q);
  });
  const pros = (data ?? []).filter(isPro).length;

  return (
    <div>
      <h1 className="font-hand text-4xl text-[var(--coffee)]">Contas e planos</h1>
      <p className="mt-2 text-sm text-[var(--muted-ink)]">
        {data ? `${data.length} contas · ${pros} no plano Pro. ` : ""}
        Enquanto o pagamento por Pix não está ligado, você libera o Pro aqui, na mão.
      </p>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome ou e-mail"
        className="mt-4 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5"
      />
      {msg && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{msg}</p>}
      <div className="mt-4 space-y-3">
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Ainda não foi possível ler as contas. Abra o site de novo em 1 minuto (o banco está se atualizando).
          </p>
        ) : list.length === 0 ? (
          <p className="text-[var(--muted-ink)]">Nenhuma conta ainda.</p>
        ) : (
          list.map((a) => (
            <div key={a.user_id} className="rounded-xl bg-white/80 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--coffee)]/10 font-bold uppercase text-[var(--coffee)]">
                  {a.photo ? <img src={a.photo} alt="" className="h-full w-full object-cover" /> : (a.name || a.email || "?").charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <span className="truncate">{a.name || "(sem nome)"}</span>
                    {isPro(a) && <Crown size={14} className="shrink-0 text-amber-600" />}
                  </p>
                  <p className="truncate text-sm text-[var(--muted-ink)]">{a.email}</p>
                  <p className="text-xs text-[var(--muted-ink)]">
                    {[a.city, a.state].filter(Boolean).join("/")}
                    {a.whatsapp ? ` · ${a.whatsapp}` : ""}
                    {a.interests?.length ? ` · ${a.interests.join(", ")}` : ""}
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    {isPro(a)
                      ? `Pro${a.plan_until ? ` até ${new Date(a.plan_until).toLocaleDateString("pt-BR")}` : " (sem data de fim)"}`
                      : "Conta grátis"}
                  </p>
                </div>
              </div>
              {(() => {
                const d = draftOf(a);
                const dirty = d.pro !== isPro(a) || (d.pro && d.until !== dateInput(a.plan_until));
                const expired = a.plan === "pro" && !!a.plan_until && new Date(a.plan_until) <= new Date();
                return (
                  <div className="mt-3 space-y-3 rounded-xl bg-[var(--sand)]/50 p-3">
                    <label className="flex items-center gap-3 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={d.pro}
                        onChange={(e) => setDraft(a, { pro: e.target.checked })}
                        className="h-5 w-5 accent-[var(--coffee)]"
                      />
                      Plano Pro ativo
                    </label>
                    {d.pro && (
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <label className="font-semibold" htmlFor={`ate-${a.user_id}`}>
                          Ativo até
                        </label>
                        <input
                          id={`ate-${a.user_id}`}
                          type="date"
                          value={d.until}
                          onChange={(e) => setDraft(a, { until: e.target.value })}
                          className="rounded-lg border border-black/10 bg-white px-3 py-2"
                        />
                        {d.until && (
                          <button type="button" onClick={() => setDraft(a, { until: "" })} className="underline">
                            Sem data de fim
                          </button>
                        )}
                        {[30, 90, 365].map((days) => (
                          <button
                            key={days}
                            type="button"
                            onClick={() => setDraft(a, { until: dateInput(new Date(Date.now() + days * 86400000).toISOString()) })}
                            className="rounded-full bg-white px-3 py-1 text-xs font-semibold ring-1 ring-black/10"
                          >
                            +{days === 365 ? "1 ano" : `${days} dias`}
                          </button>
                        ))}
                      </div>
                    )}
                    {expired && <p className="text-xs font-semibold text-red-700">Venceu em {new Date(a.plan_until!).toLocaleDateString("pt-BR")} (voltou a ser grátis)</p>}
                    <button
                      type="button"
                      disabled={busy === a.user_id || !dirty}
                      onClick={() => void saveDraft(a)}
                      className="rounded-full bg-[var(--coffee)] px-5 py-2 text-sm font-semibold text-[var(--cream)] disabled:opacity-40"
                    >
                      {busy === a.user_id ? "Salvando…" : "Salvar"}
                    </button>
                  </div>
                );
              })()}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
