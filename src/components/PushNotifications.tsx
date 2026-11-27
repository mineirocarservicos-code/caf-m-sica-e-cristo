import { useRouterState } from "@tanstack/react-router";
import { Bell, BellOff, BellRing, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { MiniLogo } from "@/components/site/DailyVerseCard";
import { isStandalone } from "@/components/InstallApp";

// ---------------------------------------------------------------------------
// Notificações push no navegador / app instalado
// ---------------------------------------------------------------------------

function supported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window &&
    window.self === window.top
  );
}

function isIOS(): boolean {
  return typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function keyToBytes(b64: string): Uint8Array {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration() {
  const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js"));
  await navigator.serviceWorker.ready;
  return reg;
}

export type PushState = "unsupported" | "ios-install" | "denied" | "on" | "off";

export function usePush() {
  const [state, setState] = useState<PushState>("off");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!supported()) {
      // iPhone só recebe notificação com o app instalado na tela de início
      setState(isIOS() && !isStandalone() ? "ios-install" : "unsupported");
      return;
    }
    if (Notification.permission === "denied") return setState("denied");
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    setState(sub ? "on" : "off");
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const enable = async () => {
    if (!supported()) return false;
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        await refresh();
        return false;
      }
      const { publicKey } = (await (await fetch("/api/push")).json()) as { publicKey: string };
      const reg = await registration();
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(publicKey) }));
      await fetch("/api/push", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "subscribe", subscription: sub.toJSON() }),
      });
      setState("on");
      return true;
    } catch {
      await refresh();
      return false;
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "unsubscribe", subscription: sub.toJSON() }),
        });
        await sub.unsubscribe();
      }
      setState("off");
    } finally {
      setBusy(false);
    }
  };

  return { state, busy, enable, disable };
}

/** Botão/linha de menu para ligar ou desligar as notificações. */
export function PushToggle({ className = "" }: { className?: string }) {
  const { state, busy, enable, disable } = usePush();
  if (state === "unsupported") return null;
  const label =
    state === "on"
      ? "Notificações ligadas"
      : state === "denied"
        ? "Notificações bloqueadas"
        : state === "ios-install"
          ? "Notificações (instale o app)"
          : "Ativar notificações";
  const Icon = state === "on" ? BellRing : state === "denied" ? BellOff : Bell;
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        if (state === "on") void disable();
        else if (state === "off") void enable();
        else if (state === "denied")
          window.alert("As notificações foram bloqueadas. Libere nas configurações do navegador (cadeado ao lado do endereço).");
        else if (state === "ios-install")
          window.alert("No iPhone, primeiro instale o app: Compartilhar → Adicionar à Tela de Início. Depois abra pelo ícone e ative.");
      }}
      className={className}
    >
      <Icon size={20} className="text-[var(--brand)]" /> {label}
    </button>
  );
}

const SNOOZE = "cmc-push-snooze";

/**
 * Convite para receber o versículo do dia por notificação.
 * Aparece depois de um tempo navegando; "Agora não" esconde por 7 dias.
 */
export function PushInvite() {
  const { state, busy, enable } = usePush();
  const [show, setShow] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (state !== "off" || pathname.startsWith("/admin")) return;
    try {
      if (Date.now() < Number(localStorage.getItem(SNOOZE) ?? 0)) return;
    } catch {
      /* segue */
    }
    // espera mais que o aviso de instalar, para não aparecerem juntos
    const t = setTimeout(() => setShow(true), 25000);
    return () => clearTimeout(t);
  }, [state, pathname]);

  if (!show || state !== "off") return null;

  const close = () => {
    try {
      localStorage.setItem(SNOOZE, String(Date.now() + 7 * 86400000));
    } catch {
      /* sem armazenamento */
    }
    setShow(false);
  };

  return (
    <div className="fixed inset-x-2 top-2 z-[64] flex justify-center sm:inset-x-auto sm:right-4 sm:top-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--surface-2)] p-4 text-[var(--text)] shadow-2xl ring-1 ring-white/10 animate-in slide-in-from-top duration-300">
        <div className="flex items-start gap-3">
          <MiniLogo size={44} />
          <div className="min-w-0 flex-1">
            <p className="font-extrabold leading-tight">Receber o versículo do dia?</p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Uma notificação por dia com a palavra de hoje, e avisos de músicas novas.
            </p>
          </div>
          <button type="button" onClick={close} aria-label="Fechar" className="-mr-1 -mt-1 rounded-full p-1.5 hover:bg-white/10">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={close} className="btn btn-sm text-[var(--text-muted)] hover:text-[var(--text)]">
            Agora não
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await enable();
              setShow(false);
            }}
            className="btn btn-primary btn-sm"
          >
            <Bell size={16} /> Quero receber
          </button>
        </div>
      </div>
    </div>
  );
}

/** Dispara o envio do que estiver na hora (uma vez por sessão do visitante). */
export function PushTick() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("cmc-push-tick")) return;
      sessionStorage.setItem("cmc-push-tick", "1");
    } catch {
      /* segue */
    }
    const t = setTimeout(() => {
      fetch("/api/push-cron", { method: "POST" }).catch(() => {});
    }, 4000);
    return () => clearTimeout(t);
  }, []);
  return null;
}
