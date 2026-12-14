import { useEffect, type CSSProperties } from "react";
import { Portal } from "@/components/Portal";

const CUP_CSS = `
.st-cup{animation:st-bob 2.4s ease-in-out infinite}
.st-steam{opacity:0;stroke-dasharray:60;animation:st-steam 2.2s ease-in-out infinite}
.st-steam.s2{animation-delay:.5s}.st-steam.s3{animation-delay:1s}
@keyframes st-steam{0%{opacity:0;stroke-dashoffset:60;transform:translateY(8px)}35%{opacity:.9}100%{opacity:0;stroke-dashoffset:0;transform:translateY(-10px)}}
@keyframes st-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes st-slide{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}
`;

/** Conteúdo da espera: texto, xícara com fumaça e barra (com % se `progress` vier, senão animada). */
export function CupWait({ title = "Gerando o seu vídeo…", hint = "Pegue um cafezinho ☕ e espere só um pouquinho. Não feche esta tela.", progress, onCancel }: { title?: string; hint?: string; progress?: number | undefined; onCancel?: (() => void) | undefined }) {
  const known = typeof progress === "number";
  const pct = Math.round(Math.min(1, Math.max(0, progress ?? 0)) * 100);
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 text-center">
      <style>{CUP_CSS}</style>
      <p className="mb-3 text-lg font-extrabold" style={{ color: "var(--brand)" }}>É rapidinho, é o tempo de tomar um gole ☕</p>
      <div className="st-cup" aria-hidden="true">
        <svg viewBox="0 0 120 120" width="150" height="150">
          <path className="st-steam s1" d="M44 40 q-8 -10 0 -18 q8 -8 0 -18" fill="none" stroke="#f5ece0" strokeWidth="4" strokeLinecap="round" />
          <path className="st-steam s2" d="M60 42 q-8 -10 0 -18 q8 -8 0 -18" fill="none" stroke="#f5ece0" strokeWidth="4" strokeLinecap="round" />
          <path className="st-steam s3" d="M76 40 q-8 -10 0 -18 q8 -8 0 -18" fill="none" stroke="#f5ece0" strokeWidth="4" strokeLinecap="round" />
          <path d="M26 52 h60 v26 a24 24 0 0 1 -24 24 h-12 a24 24 0 0 1 -24 -24z" fill="#e9d9bf" />
          <path d="M86 58 h6 a12 12 0 0 1 0 24 h-8" fill="none" stroke="#e9d9bf" strokeWidth="7" strokeLinecap="round" />
          <path d="M26 56 h60" stroke="#6b4423" strokeWidth="8" />
          <ellipse cx="56" cy="108" rx="40" ry="5" fill="#000" opacity=".25" />
        </svg>
      </div>
      <p className="mt-6 text-xl font-extrabold">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-[var(--text-muted)]">{hint}</p>
      <div className="mt-6 h-3 w-full max-w-xs overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,.12)" }} role="progressbar" aria-valuenow={known ? pct : undefined} aria-valuemin={0} aria-valuemax={100}>
        {known ? (
          <div style={{ width: `${Math.max(4, pct)}%`, height: "100%", background: "var(--brand)", borderRadius: 999, transition: "width .3s ease" }} />
        ) : (
          <div style={{ width: "35%", height: "100%", background: "var(--brand)", borderRadius: 999, animation: "st-slide 1.4s ease-in-out infinite" }} />
        )}
      </div>
      {known && <p className="mt-2 text-sm font-bold tabular-nums">{pct}%</p>}
      {onCancel && (
        <button type="button" onClick={onCancel} className="mt-8 text-sm text-[var(--text-muted)] underline">
          Cancelar
        </button>
      )}
    </div>
  );
}

/** Pop-up de espera em tela cheia, igual em todo o aplicativo. */
export function WaitOverlay({ open, title, hint, progress, onCancel }: { open: boolean; title?: string; hint?: string; progress?: number | undefined; onCancel?: (() => void) | undefined }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  if (!open) return null;
  return (
    <Portal>
      <div
        className="theme-dark"
        role="dialog"
        aria-modal="true"
        aria-label={title ?? "Gerando"}
        style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(12,8,5,.97)", color: "var(--text, #f5ece0)", overflowY: "auto", overscrollBehavior: "contain" } as CSSProperties}
      >
        <CupWait {...(title ? { title } : {})} {...(hint ? { hint } : {})} progress={progress} onCancel={onCancel} />
      </div>
    </Portal>
  );
}
