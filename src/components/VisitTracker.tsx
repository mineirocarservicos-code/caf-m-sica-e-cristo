import { useEffect } from "react";
import { useAuth } from "@/lib/authContext";
import { db } from "@/lib/db";

const KEY = "cmc-visitor";
const OWNER = "cmc-owner";

function visitorId(): string {
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** Conta o aparelho uma vez por sessão (sem IP, sem dados pessoais). Não conta o administrador nem robôs. */
export function VisitTracker() {
  const { ready, isAdmin: admin } = useAuth();
  useEffect(() => {
    if (!ready || typeof window === "undefined") return;
    try {
      if (admin) window.localStorage.setItem(OWNER, "1");
      if (window.localStorage.getItem(OWNER)) return; // aparelho do administrador
      if (window.sessionStorage.getItem("cmc-counted")) return;
    } catch {
      /* segue */
    }
    if (window.location.pathname.startsWith("/admin")) return;
    const ua = navigator.userAgent || "";
    if ((navigator as Navigator & { webdriver?: boolean }).webdriver || /bot|crawl|spider|headless|lighthouse|preview/i.test(ua)) return;
    const t = window.setTimeout(() => {
      void (async () => {
        try {
          const { data } = await db().auth.getSession();
          const headers: Record<string, string> = { "content-type": "application/json" };
          if (data.session?.access_token) headers["authorization"] = `Bearer ${data.session.access_token}`;
          const r = await fetch("/api/acesso", {
            method: "POST",
            headers,
            body: JSON.stringify({ id: visitorId(), device: window.matchMedia("(max-width: 900px)").matches ? "mobile" : "desktop" }),
          });
          if (r.ok) window.sessionStorage.setItem("cmc-counted", "1");
        } catch {
          /* tenta na próxima visita */
        }
      })();
    }, 2500);
    return () => window.clearTimeout(t);
  }, [ready, admin]);
  return null;
}
