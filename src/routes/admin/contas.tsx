import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown } from "lucide-react";
import { useState } from "react";
import { adminListAccounts, adminListInvites, adminSetPlan, type AccountRow } from "@/lib/account";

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

  /** Ativa ou renova por 30 dias: soma ao que ainda resta; se já venceu, conta a partir de hoje. */
  const activate30 = async (a: AccountRow) => {
    const base = isPro(a) && a.plan_until ? Math.max(Date.now(), new Date(a.plan_until).getTime()) : Date.now();
    const day = dateInput(new Date(base + 30 * 86400000).toISOString());
    setBusy(a.user_id);
    setMsg(null);
    try {
      await adminSetPlan(a.user_id, "pro", new Date(`${day}T23:59:59-03:00`).toISOString());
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

  const deactivate = async (a: AccountRow) => {
    if (!window.confirm(`Desativar o Pro de ${a.name || a.email}?`)) return;
    setBusy(a.user_id);
    setMsg(null);
    try {
      await adminSetPlan(a.user_id, "free", null);
      await queryClient.invalidateQueries({ queryKey: ["admin-accounts"] });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  };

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
        O Pro vale 30 dias (R$ 9,90). Quando a pessoa pagar, toque em "Renovar +30 dias". Se vencer sem renovar, o Pro bloqueia sozinho.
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
                const active = isPro(a);
                const dirty = d.pro !== active || (d.pro && d.until !== dateInput(a.plan_until));
                const expired = a.plan === "pro" && !!a.plan_until && new Date(a.plan_until) <= new Date();
                const left = a.plan_until ? Math.ceil((new Date(a.plan_until).getTime() - Date.now()) / 86400000) : null;
                const phone = (a.whatsapp ?? "").replace(/\D/g, "");
                const first = (a.name || "").trim().split(/\s+/)[0] || "";
                const text = active
                  ? `Olá${first ? `, ${first}` : ""}! Seu plano Pro do Café, Música e Cristo vence em ${new Date(a.plan_until!).toLocaleDateString("pt-BR")}. Vamos renovar?`
                  : `Olá${first ? `, ${first}` : ""}! Vamos retomar seu plano Pro do Café, Música e Cristo? É só renovar para voltar a ter tudo liberado.`;
                return (
                  <div className="mt-3 space-y-3 rounded-xl bg-[var(--sand)]/50 p-3">
                    {expired && (
                      <p className="text-xs font-semibold text-red-700">
                        Venceu em {new Date(a.plan_until!).toLocaleDateString("pt-BR")}: o Pro foi bloqueado sozinho.
                      </p>
                    )}
                    {active && left !== null && (
                      <p className="text-xs font-semibold text-[var(--muted-ink)]">
                        {left <= 0 ? "Vence hoje" : left === 1 ? "Falta 1 dia para vencer" : `Faltam ${left} dias para vencer`}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy === a.user_id}
                        onClick={() => void activate30(a)}
                        className="rounded-full bg-[var(--coffee)] px-5 py-2 text-sm font-semibold text-[var(--cream)] disabled:opacity-50"
                      >
                        {active ? "Renovar +30 dias" : "Ativar Pro por 30 dias"}
                      </button>
                      {active && (
                        <button
                          type="button"
                          disabled={busy === a.user_id}
                          onClick={() => void deactivate(a)}
                          className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-red-700 ring-1 ring-black/10 disabled:opacity-50"
                        >
                          Desativar Pro
                        </button>
                      )}
                      {phone.length >= 10 && (
                        <a
                          href={`https://wa.me/${phone.length <= 11 ? `55${phone}` : phone}?text=${encodeURIComponent(text)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white"
                        >
                          Avisar no WhatsApp
                        </a>
                      )}
                    </div>
                    <details>
                      <summary className="cursor-pointer text-xs font-semibold text-[var(--muted-ink)]">
                        Ajustar a data na mão
                      </summary>
                      <div className="mt-2 space-y-2">
                        <label className="flex items-center gap-2 text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={d.pro}
                            onChange={(e) => setDraft(a, { pro: e.target.checked })}
                            className="h-5 w-5 accent-[var(--coffee)]"
                          />
                          Plano Pro ativo
                        </label>
                        {d.pro && (
                          <label className="flex flex-wrap items-center gap-2 text-sm">
                            Ativo até
                            <input
                              type="date"
                              value={d.until}
                              onChange={(e) => setDraft(a, { until: e.target.value })}
                              className="rounded-lg border border-black/10 bg-white px-3 py-2"
                            />
                          </label>
                        )}
                        <button
                          type="button"
                          disabled={busy === a.user_id || !dirty}
                          onClick={() => void saveDraft(a)}
                          className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold ring-1 ring-black/10 disabled:opacity-40"
                        >
                          Salvar data
                        </button>
                      </div>
                    </details>
                  </div>
                );
              })()}
            </div>
          ))
        )}
      </div>
      <Invites />
    </div>
  );
}

function Invites() {
  const q = useQuery({ queryKey: ["admin-invites"], queryFn: adminListInvites });
  return (
    <section className="mt-8">
      <h2 className="text-lg font-extrabold">Convites Pro</h2>
      {q.isError ? (
        <p className="mt-2 text-sm text-black/60">Não foi possível carregar os convites agora.</p>
      ) : !q.data?.length ? (
        <p className="mt-2 text-sm text-black/60">Nenhum convite criado ainda.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {q.data.map((i) => (
            <li key={i.code} className="rounded-xl bg-white p-3 text-sm ring-1 ring-black/10">
              <p>
                <b>{i.inviter_name || i.inviter_email || "—"}</b> convidou{" "}
                <b>{i.invitee_name || i.invitee_email || "ninguém ainda"}</b>
              </p>
              <p className="text-xs text-black/55">
                Código {i.code.toUpperCase()} · {i.used_at ? `usado em ${new Date(i.used_at).toLocaleDateString("pt-BR")}` : "ainda não usado"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
