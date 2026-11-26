import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { ExternalLink, Image, LayoutDashboard, ListMusic, LogOut, Music2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { hasAdmin, isAdmin } from "@/lib/api";
import { db } from "@/lib/db";
import { CoffeeCup } from "@/components/site/Decor";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Painel — Café, Música e Cristo" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const auth = db().auth;
    void auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return { session, ready };
}

function AdminLayout() {
  const { session, ready } = useSession();
  const admin = useQuery({
    queryKey: ["is-admin", session?.user.id],
    queryFn: isAdmin,
    enabled: !!session,
  });

  if (!ready || (session && admin.isLoading)) {
    return <Centered>Carregando…</Centered>;
  }
  if (!session) return <Login />;
  if (!admin.data) {
    return (
      <Centered>
        <p className="font-semibold">Esta conta não tem acesso ao painel.</p>
        <p className="mt-1 text-sm text-[var(--muted-ink)]">{session.user.email}</p>
        <button
          type="button"
          onClick={() => void db().auth.signOut()}
          className="mt-4 rounded-full bg-[var(--coffee)] px-5 py-2 text-[var(--cream)]"
        >
          Sair
        </button>
      </Centered>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--coffee)] text-[var(--cream)]">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2">
          <Link to="/admin" className="mr-2 flex items-center gap-2">
            <CoffeeCup className="h-7 w-7" />
            <span className="hidden font-hand text-lg sm:inline">Painel</span>
          </Link>
          <AdminTab to="/admin" exact icon={<LayoutDashboard size={16} />} label="Resumo" />
          <AdminTab to="/admin/musicas" icon={<Music2 size={16} />} label="Músicas" />
          <AdminTab to="/admin/playlists" icon={<ListMusic size={16} />} label="Playlists" />
          <AdminTab to="/admin/banners" icon={<Image size={16} />} label="Banners" />
          <div className="ml-auto flex items-center gap-1">
            <Link
              to="/"
              className="rounded-full p-2 hover:bg-white/10"
              aria-label="Ver site"
              title="Ver site"
            >
              <ExternalLink size={18} />
            </Link>
            <button
              type="button"
              onClick={() => void db().auth.signOut()}
              className="rounded-full p-2 hover:bg-white/10"
              aria-label="Sair"
              title="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 pb-40">
        <Outlet />
      </main>
    </div>
  );
}

function AdminTab({
  to,
  label,
  icon,
  exact = false,
}: {
  to: "/admin" | "/admin/musicas" | "/admin/playlists" | "/admin/banners";
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
}) {
  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm opacity-80 hover:opacity-100"
      activeProps={{ className: "bg-[var(--cream)] !text-[var(--coffee)] !opacity-100 font-semibold" }}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--cream)] p-6 text-center text-[var(--ink)]">
      <div>{children}</div>
    </div>
  );
}

function Login() {
  const queryClient = useQueryClient();
  const firstAccess = useQuery({ queryKey: ["has-admin"], queryFn: hasAdmin });
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (firstAccess.data === false) setMode("signup");
  }, [firstAccess.data]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const auth = db().auth;
    const { data, error } =
      mode === "login"
        ? await auth.signInWithPassword({ email, password })
        : await auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/admin` },
          });
    setBusy(false);
    if (error) {
      setMessage(
        error.message.includes("Invalid login")
          ? "E-mail ou senha incorretos."
          : error.message,
      );
      return;
    }
    if (mode === "signup" && !data.session) {
      setMessage("Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre aqui.");
      setMode("login");
    }
    void queryClient.invalidateQueries();
  };

  return (
    <Centered>
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white/70 p-8 text-left shadow-lg">
        <CoffeeCup className="mx-auto h-14 w-14 text-[var(--coffee)]" />
        <h1 className="mt-2 text-center font-hand text-3xl text-[var(--coffee)]">
          {mode === "login" ? "Entrar no painel" : "Criar conta de admin"}
        </h1>
        {mode === "signup" && (
          <p className="mt-2 text-center text-sm text-[var(--muted-ink)]">
            Primeiro acesso: a primeira conta criada vira a administradora do site.
          </p>
        )}
        <label className="mt-6 block text-sm font-semibold">E-mail</label>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2.5 outline-none focus:border-[var(--coffee)]"
        />
        <label className="mt-4 block text-sm font-semibold">Senha</label>
        <input
          type="password"
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2.5 outline-none focus:border-[var(--coffee)]"
        />
        {message && <p className="mt-4 text-sm text-[var(--accent-brown)]">{message}</p>}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-full bg-[var(--coffee)] py-3 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          {busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}
        </button>
        {firstAccess.data === false && (
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="mt-3 w-full text-center text-sm text-[var(--accent-brown)]"
          >
            {mode === "login" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
          </button>
        )}
      </form>
    </Centered>
  );
}
