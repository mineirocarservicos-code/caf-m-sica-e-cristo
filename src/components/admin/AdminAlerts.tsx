import { useEffect, useRef, useState } from "react";
import { Bell, X } from "lucide-react";

type Alert = { id: number; title: string; body: string; url: string };

/** Toca um "plim" de duas notas (sem arquivo de áudio). */
function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const notes: [number, number][] = [
      [880, 0],
      [1318.5, 0.18],
      [1760, 0.4],
    ];
    for (const [f, at] of notes) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0, ctx.currentTime + at);
      g.gain.linearRampToValueAtTime(0.35, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + 0.7);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + 0.75);
    }
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    /* o navegador pode bloquear o som antes do primeiro toque */
  }
}

/** Mostra o aviso na tela (com som) quando chega uma notificação do painel e o painel está aberto. */
export function AdminAlerts() {
  const [list, setList] = useState<Alert[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type?: string; title?: string; body?: string; url?: string } | null;
      if (d?.type !== "cmc-alert") return;
      const id = ++seq.current;
      setList((l) => [...l.slice(-2), { id, title: d.title ?? "Aviso", body: d.body ?? "", url: d.url ?? "/admin" }]);
      chime();
      try {
        navigator.vibrate?.([200, 100, 200]);
      } catch {
        /* sem vibração */
      }
      setTimeout(() => setList((l) => l.filter((a) => a.id !== id)), 15000);
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, []);

  if (!list.length) return null;
  return (
    <div className="fixed inset-x-0 top-3 z-[200] flex flex-col items-center gap-2 px-3" role="status" aria-live="polite">
      {list.map((a) => (
        <div
          key={a.id}
          className="flex w-full max-w-md items-start gap-3 rounded-2xl border border-[var(--brand)] bg-[var(--surface-2)] p-3 shadow-2xl"
          style={{ animation: "adminAlertIn .35s ease-out" }}
        >
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
            <Bell size={18} />
          </span>
          <a href={a.url} className="min-w-0 flex-1 text-[var(--text)]">
            <b className="block text-sm font-extrabold">{a.title}</b>
            <span className="block text-sm text-[var(--text-muted)]">{a.body}</span>
          </a>
          <button type="button" aria-label="Fechar" className="p-1 text-[var(--text-muted)]" onClick={() => setList((l) => l.filter((x) => x.id !== a.id))}>
            <X size={18} />
          </button>
        </div>
      ))}
      <style>{`@keyframes adminAlertIn{from{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
