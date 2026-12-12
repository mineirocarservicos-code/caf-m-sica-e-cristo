import { AlertTriangle, Check, Info } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { CoffeeCup, Vinyl } from "@/components/site/Decor";
import { NoticeContext, type Notice } from "@/lib/notice";

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const notify = useCallback((n: Notice) => setNotice(n), []);
  const close = useCallback(() => setNotice(null), []);
  const value = useMemo(() => ({ notify }), [notify]);

  useEffect(() => {
    if (!notice) return;
    const ms = notice.autoClose ?? (notice.kind === "error" ? 0 : 3200);
    if (!ms) return;
    const t = setTimeout(close, ms);
    return () => clearTimeout(t);
  }, [notice, close]);

  const error = notice?.kind === "error";
  const Icon = error ? AlertTriangle : notice?.kind === "info" ? Info : Check;

  return (
    <NoticeContext.Provider value={value}>
      {children}
      {notice && (
        <div className="theme-dark fixed inset-0 z-[120] flex items-center justify-center p-5">
          <button type="button" aria-label="Fechar" onClick={close} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div
            role={error ? "alertdialog" : "status"}
            aria-live="polite"
            className="relative w-full max-w-xs rounded-[2rem] bg-[var(--surface)] px-6 pb-6 pt-7 text-center text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in zoom-in-95 fade-in duration-200"
          >
            <div className="relative mx-auto h-28 w-28">
              <CoffeeCup className="absolute left-1/2 top-0 z-10 h-12 w-12 -translate-x-1/2 text-[var(--brand)]" />
              <Vinyl spinning className="absolute bottom-0 left-1/2 h-20 w-20 -translate-x-1/2" />
              <span
                className={`absolute bottom-0 right-1 z-20 flex h-9 w-9 items-center justify-center rounded-full ring-4 ring-[var(--surface)] ${error ? "bg-red-500 text-white" : "bg-[var(--brand)] text-[var(--brand-ink)]"}`}
              >
                <Icon size={19} strokeWidth={3} />
              </span>
            </div>
            <p className="mt-4 text-xl font-extrabold leading-tight">{notice.title}</p>
            {notice.text && <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">{notice.text}</p>}
            <button type="button" onClick={close} className={`btn mt-5 w-full justify-center ${error ? "btn-outline" : "btn-primary"}`}>
              {error ? "Entendi" : "Ok"}
            </button>
          </div>
        </div>
      )}
    </NoticeContext.Provider>
  );
}
