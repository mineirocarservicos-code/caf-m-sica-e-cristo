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

function AdminContas() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-accounts"], queryFn: adminListAccounts });
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const change = async (a: AccountRow, plan: "free" | "pro", days: number | null) => {
    setBusy(a.user_id);
    setMsg(null);
    try {
      const until = plan === "pro" && days ? new Date(Date.now() + days * 86400000).toISOString() : null;
      await adminSetPlan(a.user_id, plan, until);
      await queryClient.invalidateQueries({ queryKey: ["admin-accounts"] });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível alterar.");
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
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy === a.user_id} onClick={() => void change(a, "pro", 30)} className="rounded-full bg-[var(--coffee)] px-4 py-1.5 text-sm font-semibold text-[var(--cream)] disabled:opacity-50">
                  Pro por 30 dias
                </button>
                <button type="button" disabled={busy === a.user_id} onClick={() => void change(a, "pro", null)} className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold ring-1 ring-black/10 disabled:opacity-50">
                  Pro sem fim
                </button>
                {isPro(a) && (
                  <button type="button" disabled={busy === a.user_id} onClick={() => void change(a, "free", null)} className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-red-700 ring-1 ring-black/10 disabled:opacity-50">
                    Voltar para grátis
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
