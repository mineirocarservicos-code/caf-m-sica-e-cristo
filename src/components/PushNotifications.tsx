import { Link, useRouterState } from "@tanstack/react-router";
import { BrandMark } from "@/components/site/Decor";
import { Bell, BellOff, BellRing, Download, Wifi, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { MiniLogo } from "@/components/site/DailyVerseCard";
import { isStandalone, useInstall, useRegisterServiceWorker } from "@/components/InstallApp";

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
  const { session: pushSession } = useAuth();
  const pushToken = pushSession?.access_token ?? "";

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

  // quem entra na conta com as notificações já ligadas: liga o aparelho à conta (lembrete do devocional)
  useEffect(() => {
    if (!pushToken || state !== "on") return;
    let cancelled = false;
    (async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager.getSubscription();
        if (!sub || cancelled) return;
        await fetch("/api/push", {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${pushToken}` },
          body: JSON.stringify({ action: "link", subscription: sub.toJSON() }),
        });
      } catch {
        /* segue sem ligar */
      }
    })();
    return () => { cancelled = true; };
  }, [pushToken, state]);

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
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(publicKey) as BufferSource }));
      await fetch("/api/push", {
        method: "POST",
        headers: { "content-type": "application/json", ...(pushToken ? { authorization: `Bearer ${pushToken}` } : {}) },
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

function snoozedUntil(key: string): boolean {
  try {
    return Date.now() < Number(localStorage.getItem(key) ?? 0);
  } catch {
    return false;
  }
}

function snoozeFor(key: string, days: number) {
  try {
    localStorage.setItem(key, String(Date.now() + days * 86400000));
  } catch {
    /* sem armazenamento */
  }
}

/**
 * Boas-vindas em 2 passos:
 * 1) "Quer receber o versículo do dia?" (foco na mensagem, não no app)
 * 2) só depois do "sim": convite para instalar o app, com o aviso de que ele é leve.
 */
export function PushInvite() {
  useRegisterServiceWorker();
  const { state, busy, enable } = usePush();
  const installer = useInstall();
  const [step, setStep] = useState<"ask" | "install" | null>(null);
  const [iosHelp, setIosHelp] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hidden = pathname.startsWith("/admin");

  useEffect(() => {
    if (hidden || step) return;
    const wantsAsk = (state === "off" || state === "ios-install") && !snoozedUntil(SNOOZE);
    if (!wantsAsk) return;
    const t = setTimeout(() => setStep("ask"), 8000);
    return () => clearTimeout(t);
  }, [state, hidden, step]);

  if (!step || hidden) return null;

  const closeAll = () => {
    snoozeFor(SNOOZE, 2);
    setStep(null);
  };

  const yes = async () => {
    if (state === "off") await enable();
    // depois do "sim", oferece o app (se ainda não estiver instalado)
    if (installer.available) {
      setStep("install");
      if (installer.ios && !installer.canPrompt) setIosHelp(true);
    } else {
      setStep(null);
    }
  };

  return (
    <div data-invite="push" className="theme-dark fixed inset-x-2 top-2 z-[65] flex justify-center sm:inset-x-auto sm:right-4 sm:top-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--surface-2)] p-4 text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in slide-in-from-top duration-300">
        <div className="flex items-start gap-3">
          <MiniLogo size={44} />
          <div className="min-w-0 flex-1">
            {step === "ask" ? (
              <>
                <p className="font-extrabold leading-tight">Quer receber o versículo do dia?</p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Todo dia uma palavra de Jesus e uma mensagem curta, direto no seu celular.
                </p>
              </>
            ) : (
              <>
                <p className="font-extrabold leading-tight">
                  {state === "on" ? "Pronto! Você vai receber 🙌" : "Falta só um passo"}
                </p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {state === "on"
                    ? "Quer deixar o Café, Música e Cristo na sua tela inicial, para abrir com um toque?"
                    : "No iPhone, o versículo chega pelo app na tela inicial. É rapidinho:"}
                </p>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => (step === "ask" ? closeAll() : setStep(null))}
            aria-label="Fechar"
            className="-mr-1 -mt-1 rounded-full p-1.5 hover:bg-[var(--on)]/10"
          >
            <X size={18} />
          </button>
        </div>

        {step === "install" && iosHelp && (
          <ol className="mt-3 space-y-1.5 rounded-xl bg-[var(--surface-3)] p-3 text-sm">
            <li>
              1. Toque em <b>Compartilhar</b> (quadrado com seta) no Safari
            </li>
            <li>
              2. Escolha <b>Adicionar à Tela de Início</b>
            </li>
            <li>3. Abra pelo ícone e toque em “Ativar notificações”</li>
          </ol>
        )}

        {step === "install" && (
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-[var(--text-muted)]">
            <Wifi size={12} className="mt-0.5 shrink-0" />
            Este aplicativo roda online: não ocupa espaço nem deixa o seu celular lento.
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          {step === "ask" ? (
            <>
              <button type="button" onClick={closeAll} className="btn btn-sm text-[var(--text-muted)] hover:text-[var(--text)]">
                Agora não
              </button>
              <button type="button" disabled={busy} onClick={yes} className="btn btn-primary btn-sm">
                <Bell size={16} /> Sim, quero receber
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setStep(null)} className="btn btn-sm text-[var(--text-muted)] hover:text-[var(--text)]">
                {iosHelp ? "Entendi" : "Agora não"}
              </button>
              {installer.canPrompt && (
                <button
                  type="button"
                  onClick={async () => {
                    await installer.install();
                    setStep(null);
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <Download size={16} /> Adicionar à tela
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const WELCOME_SNOOZE = "cmc-welcome-snooze";

/** Pop-up padrão do sistema: boas-vindas com tudo o que o projeto oferece. Aparece de vez em quando. */
export function WelcomeInvite() {
  const { ready, gate } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const skip = ["/admin", "/ler", "/conta", "/sobre", "/planos", "/recomendo"].some((p) => pathname.startsWith(p));
  useEffect(() => {
    if (!ready || skip || gate || snoozedUntil(WELCOME_SNOOZE)) return;
    const t = setTimeout(() => {
      if (document.querySelector("[data-invite]")) return;
      snoozeFor(WELCOME_SNOOZE, 4);
      try { sessionStorage.setItem("cmc-welcome-shown", "1"); } catch { /* segue */ }
      setOpen(true);
    }, 14000);
    return () => clearTimeout(t);
  }, [ready, skip, gate, pathname]);
  if (!open) return null;
  const items = [
    ["📖", "Versículo do dia"],
    ["🕊️", "Devocional, para você estudar"],
    ["🏆", "Quiz, para você se divertir"],
    ["✨", "Uma palavra de vida"],
    ["🎵", "Músicas e louvor"],
    ["🎙️", "Ministrações"],
    ["📚", "Livros e livros para colorir"],
  ];
  return (
    <div data-invite="welcome" className="theme-dark fixed inset-0 z-[75] flex items-end justify-center bg-black/70 p-3 text-[var(--text)] backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Boas-vindas">
      <div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-[linear-gradient(160deg,#3a2616,#120d08_70%)] p-6 shadow-2xl ring-1 ring-white/10 sm:p-8">
        <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-xl hover:bg-white/10">×</button>
        <BrandMark className="h-14 w-14" />
        <h2 className="display mt-3 text-3xl font-semibold leading-tight">Olá, tudo bem? Que bom ter você por aqui.</h2>
        <p className="mt-2 text-[15px] text-[var(--text-muted)]">Aqui você encontra:</p>
        <ul className="mt-3 grid gap-1.5 text-[15px]">
          {items.map(([e, t]) => (
            <li key={t} className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-2"><span className="text-lg">{e}</span>{t}</li>
          ))}
        </ul>
        <div className="mt-5 rounded-2xl bg-[var(--brand)]/20 p-4 ring-1 ring-[var(--brand)]/50">
          <p className="display text-xl font-semibold text-[var(--brand-strong)]">Plano grátis, e sempre será.</p>
          <p className="mt-2 text-sm text-[var(--text)]/90">Leia todos os livros da biblioteca e baixe todos os arquivos de colorir e atividades por apenas <b>R$ 9,90</b>.</p>
        </div>
        <div className="mt-6 flex gap-3">
          <Link to="/sobre" onClick={() => setOpen(false)} className="btn btn-primary flex-1">Saiba mais</Link>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-outline">Agora não</button>
        </div>
      </div>
    </div>
  );
}

const ACCOUNT_SNOOZE = "cmc-account-snooze";

/** Convite periódico (em outro momento do que o das notificações) para criar a conta grátis. */
export function AccountInvite() {
  const { ready, session, gate, openAuth } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const skip = pathname.startsWith("/admin") || pathname.startsWith("/ler") || pathname.startsWith("/conta");
  useEffect(() => {
    if (!ready || session || skip || gate || snoozedUntil(ACCOUNT_SNOOZE)) return;
    const t = setTimeout(() => {
      // não aparece junto com o convite das notificações
      if (document.querySelector("[data-invite]") || sessionStorage.getItem("cmc-welcome-shown")) return;
      snoozeFor(ACCOUNT_SNOOZE, 2);
      openAuth("invite", "signup");
    }, 75000);
    return () => clearTimeout(t);
  }, [ready, session, skip, gate, openAuth, pathname]);
  return null;
}

const LEAVE_SNOOZE = "cmc-leave-snooze";
let leaveStepPushed = false;

/**
 * Convite de despedida: quando a pessoa (sem conta) está prestes a sair, aparece um aviso carinhoso.
 * Computador: o mouse sobe para fora da página. Celular: ao tocar em "voltar" (uma única vez).
 */
export function LeaveInvite() {
  const { ready, session, gate, openAuth } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const skip = pathname.startsWith("/admin") || pathname.startsWith("/ler") || pathname.startsWith("/conta");
  useEffect(() => {
    if (!ready || session || skip || gate || snoozedUntil(LEAVE_SNOOZE)) return;
    const born = Date.now();
    let fired = false;
    let armed = false;
    const show = () => {
      if (fired || Date.now() - born < 8000) return false;
      if (document.querySelector("[data-invite]") || sessionStorage.getItem("cmc-welcome-shown")) return false;
      fired = true;
      snoozeFor(LEAVE_SNOOZE, 3);
      openAuth("leave", "signup");
      return true;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    document.documentElement.addEventListener("mouseout", onOut);
    // celular: guarda um passo no histórico; o primeiro "voltar" mostra o convite em vez de sair
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const onPop = () => {
      if (!armed) return;
      armed = false;
      leaveStepPushed = false;
      if (!show()) history.back();
    };
    const arm = setTimeout(() => {
      if (!coarse || fired) return;
      try {
        if (!leaveStepPushed) {
          history.pushState({ cmcLeave: 1 }, "");
          leaveStepPushed = true;
        }
        armed = true;
        window.addEventListener("popstate", onPop);
      } catch {
        /* segue sem o convite no celular */
      }
    }, 9000);
    return () => {
      clearTimeout(arm);
      document.documentElement.removeEventListener("mouseout", onOut);
      window.removeEventListener("popstate", onPop);
    };
  }, [ready, session, skip, gate, openAuth, pathname]);
  return null;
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
