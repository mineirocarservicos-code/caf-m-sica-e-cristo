import { useRouterState } from "@tanstack/react-router";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { MiniLogo } from "@/components/site/DailyVerseCard";

// ---------------------------------------------------------------------------
// Instalação do site como app (PWA)
// ---------------------------------------------------------------------------

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    try {
      localStorage.setItem("cmc-app-installed", "1");
    } catch {
      /* sem armazenamento */
    }
    notify();
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
}

/** Se dá para instalar agora (Android/Chrome) ou mostrar o passo a passo (iPhone). */
export function useInstall() {
  const canPrompt = useSyncExternalStore(
    subscribe,
    () => !!deferred,
    () => false,
  );
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setIos(isIOS());
    setInstalled(isStandalone());
  }, []);
  const install = async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    deferred = null;
    notify();
    return choice.outcome === "accepted";
  };
  return { canPrompt, ios, installed, available: !installed && (canPrompt || ios), install };
}

/** Registra o service worker (fora do preview do Lovable, que roda dentro de um iframe). */
export function useRegisterServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (window.self !== window.top) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
}

const SNOOZE_KEY = "cmc-install-snooze";
const SNOOZE_DAYS = 3;

function snoozed(): boolean {
  try {
    if (localStorage.getItem("cmc-app-installed")) return true;
    const until = Number(localStorage.getItem(SNOOZE_KEY) ?? 0);
    return Date.now() < until;
  } catch {
    return false;
  }
}

function snooze() {
  try {
    localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 86400000));
  } catch {
    /* sem armazenamento */
  }
}

/**
 * Aviso "Instale o app" que aparece sozinho alguns segundos depois de abrir o site.
 * Se a pessoa tocar em "Agora não", volta a aparecer depois de alguns dias.
 */
export function InstallBanner() {
  useRegisterServiceWorker();
  const { canPrompt, ios, installed, install } = useInstall();
  const [show, setShow] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hidden = pathname.startsWith("/admin");

  useEffect(() => {
    if (installed || hidden || snoozed() || !(canPrompt || ios)) return;
    const t = setTimeout(() => setShow(true), 6000);
    return () => clearTimeout(t);
  }, [canPrompt, ios, installed, hidden]);

  if (!show || hidden || installed) return null;

  const close = () => {
    snooze();
    setShow(false);
  };

  return (
    <div className="theme-dark fixed inset-x-2 top-2 z-[65] flex justify-center sm:inset-x-auto sm:right-4 sm:top-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--surface-2)] p-4 text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in slide-in-from-top duration-300">
        <div className="flex items-start gap-3">
          <MiniLogo size={44} />
          <div className="min-w-0 flex-1">
            <p className="font-extrabold leading-tight">Instale o app Café, Música e Cristo</p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Abra direto da tela do celular, em tela cheia, com o versículo do dia sempre à mão.
            </p>
          </div>
          <button type="button" onClick={close} aria-label="Fechar" className="-mr-1 -mt-1 rounded-full p-1.5 hover:bg-[var(--on)]/10">
            <X size={18} />
          </button>
        </div>

        {iosHelp ? (
          <ol className="mt-4 space-y-2 rounded-xl bg-[var(--surface-3)] p-3 text-sm">
            <li className="flex items-center gap-2">
              1. Toque em <Share size={16} className="text-[var(--brand)]" /> <b>Compartilhar</b> na barra do Safari
            </li>
            <li className="flex items-center gap-2">
              2. Escolha <SquarePlus size={16} className="text-[var(--brand)]" /> <b>Adicionar à Tela de Início</b>
            </li>
            <li>3. Toque em <b>Adicionar</b></li>
          </ol>
        ) : null}

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={close} className="btn btn-sm text-[var(--text-muted)] hover:text-[var(--text)]">
            Agora não
          </button>
          {canPrompt ? (
            <button
              type="button"
              onClick={async () => {
                await install();
                setShow(false);
              }}
              className="btn btn-primary btn-sm"
            >
              <Download size={16} /> Instalar app
            </button>
          ) : ios && !iosHelp ? (
            <button type="button" onClick={() => setIosHelp(true)} className="btn btn-primary btn-sm">
              <Download size={16} /> Como instalar
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
