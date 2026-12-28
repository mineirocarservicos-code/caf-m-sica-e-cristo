import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { isAdmin as fetchIsAdmin } from "@/lib/api";
import { db } from "@/lib/db";
import { ensureProfile, redeemInvite } from "@/lib/account";
import { AuthContext, type AuthValue, type Gate, type GateReason, type Plan } from "@/lib/authContext";
import { AuthModals } from "./site/AuthModals";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [gate, setGate] = useState<Gate>(null);

  useEffect(() => {
    const auth = db().auth;
    // se a leitura da sessão demorar (aparelho lento ou aba travada), libera o site assim mesmo depois de 4 s
    const fallback = window.setTimeout(() => setReady(true), 4000);
    void auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = auth.onAuthStateChange((event, s) => {
      setSession(s);
      setReady(true);
      if (event === "PASSWORD_RECOVERY") {
        try {
          window.sessionStorage.setItem("cmc-recovery", "1");
        } catch {
          /* sem armazenamento */
        }
      }
      if (event === "SIGNED_IN") setGate(null);
    });
    return () => {
      window.clearTimeout(fallback);
      data.subscription.unsubscribe();
    };
  }, []);

  // convite de um amigo Pro: guarda o código do link (?convite=...) até a pessoa ter conta
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get("convite");
      if (code) window.localStorage.setItem("cmc-invite", code.slice(0, 20));
    } catch {
      /* sem armazenamento */
    }
  }, []);

  const uid = session?.user.id;
  const profileQ = useQuery({
    queryKey: ["profile", uid],
    enabled: !!session,
    queryFn: () => ensureProfile(session!.user),
    staleTime: 60 * 1000,
    retry: 1,
  });
  const adminQ = useQuery({
    queryKey: ["is-admin-site", uid],
    enabled: !!session,
    queryFn: fetchIsAdmin,
    staleTime: 10 * 60 * 1000,
  });

  const hasProfile = !!profileQ.data;
  useEffect(() => {
    let code: string | null = null;
    try {
      code = window.localStorage.getItem("cmc-invite");
    } catch {
      /* sem armazenamento */
    }
    if (!code || !ready) return;
    if (!session) {
      if (!window.sessionStorage.getItem("cmc-invite-shown")) {
        try {
          window.sessionStorage.setItem("cmc-invite-shown", "1");
        } catch {
          /* segue */
        }
        setGate({ kind: "account", reason: "friend", mode: "signup" });
      }
      return;
    }
    if (!hasProfile) return;
    try {
      window.localStorage.removeItem("cmc-invite");
    } catch {
      /* segue */
    }
    void redeemInvite(code).then(async (r) => {
      if (r === "ok") {
        await queryClient.invalidateQueries({ queryKey: ["profile"] });
        setGate({ kind: "plans", reason: "welcome" });
      }
    });
  }, [ready, session, hasProfile, queryClient]);

  const profile = session ? (profileQ.data ?? null) : null;
  const profileLoading = !!session && profileQ.isLoading;
  const profileError = session && profileQ.isError ? (profileQ.error instanceof Error ? profileQ.error.message : "erro") : null;
  const admin = !!session && adminQ.data === true;
  const proActive = !!profile && profile.plan === "pro" && (!profile.plan_until || new Date(profile.plan_until) > new Date());
  // quem administra o site vê tudo liberado (para testar)
  const plan: Plan = !session ? "visitor" : admin || proActive ? "pro" : "free";

  const openAuth = useCallback((reason: GateReason = "generic", mode: "signup" | "login" = "signup") => {
    setGate({ kind: "account", reason, mode });
  }, []);
  const openPlans = useCallback((reason: GateReason = "generic") => setGate({ kind: "plans", reason }), []);
  const closeGate = useCallback(() => setGate(null), []);

  const needAccount = useCallback(
    (reason: GateReason) => {
      if (session) return true;
      setGate({ kind: "account", reason, mode: "signup" });
      return false;
    },
    [session],
  );
  const needPro = useCallback(
    (reason: GateReason) => {
      // só a biblioteca paga é do plano; criar vídeos é livre e playlists só pedem conta
      if (reason === "studio") return true;
      if (reason === "playlist") return needAccount(reason);
      if (plan === "pro") return true;
      setGate(plan === "visitor" ? { kind: "account", reason, mode: "signup" } : { kind: "plans", reason });
      return false;
    },
    [plan, needAccount],
  );

  const refreshProfile = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile"] });
  }, [queryClient]);

  const signOut = useCallback(async () => {
    await db().auth.signOut();
    queryClient.removeQueries({ queryKey: ["profile"] });
    queryClient.removeQueries({ queryKey: ["favorite"] });
    queryClient.removeQueries({ queryKey: ["bookmark"] });
    queryClient.removeQueries({ queryKey: ["my-favorites"] });
  }, [queryClient]);

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      session,
      profile,
      profileLoading,
      profileError,
      plan,
      isAdmin: admin,
      gate,
      needAccount,
      needPro,
      openAuth,
      openPlans,
      closeGate,
      refreshProfile,
      signOut,
    }),
    [ready, session, profile, profileLoading, profileError, plan, admin, gate, needAccount, needPro, openAuth, openPlans, closeGate, refreshProfile, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModals />
    </AuthContext.Provider>
  );
}
