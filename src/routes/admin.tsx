import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { PasswordInput } from "@/components/PasswordInput";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  BookOpenText,
  Database,
  ExternalLink,
  Image,
  LayoutDashboard,
  ListMusic,
  Clapperboard,
  Lock,
  LogOut,
  Menu as MenuIcon,
  MessageCircle,
  Mic,
  Music2,
  Newspaper,
  Settings,
  ShoppingBag,
  Tags,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { hasAdmin, isAdmin } from "@/lib/api";
import { db } from "@/lib/db";
import { CoffeeCup } from "@/components/site/Decor";
import { AdminAlerts } from "@/components/admin/AdminAlerts";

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
        <Link to="/" className="mt-3 block text-sm text-[var(--muted-ink)] hover:text-[var(--coffee)]">
          Voltar ao início
        </Link>
      </Centered>
    );
  }

  return <AdminShell email={session.user.email ?? ""} />;
}

type AdminPath =
  | "/admin"
  | "/admin/musicas"
  | "/admin/playlists"
  | "/admin/banners"
  | "/admin/configuracoes"
  | "/admin/comentarios"
  | "/admin/banco"
  | "/admin/notificacoes"
  | "/admin/livros"
  | "/admin/jejum"
  | "/admin/contas"
  | "/admin/categorias-perfil"
  | "/admin/estudio";

type MenuLink =
  | { label: string; icon: LucideIcon; to: AdminPath; exact?: boolean }
  | { label: string; icon: LucideIcon; resource: string };

const MENU: { group: string; items: MenuLink[] }[] = [
  { group: "Painel", items: [{ label: "Resumo", icon: LayoutDashboard, to: "/admin", exact: true }] },
  {
    group: "Música",
    items: [
      { label: "Músicas", icon: Music2, to: "/admin/musicas" },
      { label: "Playlists e bibliotecas", icon: ListMusic, to: "/admin/playlists" },
      { label: "Categorias de música", icon: Tags, resource: "categorias-musica" },
      { label: "Comentários", icon: MessageCircle, to: "/admin/comentarios" },
    ],
  },
  {
    group: "Leitores",
    items: [
      { label: "Contas e planos", icon: Users, to: "/admin/contas" },
      { label: "Categorias do perfil", icon: Tags, to: "/admin/categorias-perfil" },
    ],
  },
  {
    group: "Página inicial",
    items: [
      { label: "Estúdio de vídeos", icon: Clapperboard, to: "/admin/estudio" },
      { label: "Banners", icon: Image, to: "/admin/banners" },
      { label: "Notificações", icon: Bell, to: "/admin/notificacoes" },
    ],
  },
  {
    group: "Conteúdo",
    items: [
      { label: "Livros (e-book)", icon: BookOpenText, to: "/admin/livros" },
      { label: "Jejum (diário)", icon: BookOpen, to: "/admin/jejum" },
      { label: "Devocional", icon: BookOpen, resource: "devocional" },
      { label: "Blog", icon: Newspaper, resource: "blog" },
      { label: "Categorias do blog", icon: Tags, resource: "categorias-blog" },
      { label: "Podcast", icon: Mic, resource: "podcast" },
    ],
  },
  {
    group: "Recomendo",
    items: [
      { label: "Recomendo (produtos)", icon: ShoppingBag, resource: "produtos" },
      { label: "Categorias de produtos", icon: Tags, resource: "categorias-produto" },
    ],
  },
  {
    group: "Site",
    items: [
      { label: "Configurações", icon: Settings, to: "/admin/configuracoes" },
      { label: "Banco de dados", icon: Database, to: "/admin/banco" },
    ],
  },
];

const linkCls = "admin-nav-link";
const activeCls = { className: "admin-nav-active" };

function AdminMenu({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-5">
      {MENU.map((g) => (
        <div key={g.group}>
          <p className="mb-1 px-3 text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)]">
            {g.group}
          </p>
          <ul className="space-y-0.5">
            {g.items.map((item) => (
              <li key={item.label}>
                {"to" in item ? (
                  <Link
                    to={item.to}
                    activeOptions={{ exact: !!item.exact }}
                    onClick={onNavigate}
                    className={linkCls}
                    activeProps={activeCls}
                  >
                    <item.icon size={17} /> {item.label}
                  </Link>
                ) : (
                  <Link
                    to="/admin/r/$resource"
                    params={{ resource: item.resource }}
                    onClick={onNavigate}
                    className={linkCls}
                    activeProps={activeCls}
                  >
                    <item.icon size={17} /> {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function AdminShell({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const brand = (
    <Link to="/admin" className="flex items-center gap-2 text-[var(--text)]">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
        <Lock size={18} />
      </span>
      <span className="text-xl font-black">Painel</span>
    </Link>
  );
  const footer = (
    <div className="space-y-1 border-t border-[var(--edge)] pt-3">
      <p className="truncate px-3 text-xs font-bold text-[var(--text-muted)]">{email}</p>
      <Link to="/" className={linkCls}>
        <ExternalLink size={17} /> Ver o site
      </Link>
      <button type="button" onClick={() => void db().auth.signOut()} className={linkCls}>
        <LogOut size={17} /> Sair
      </button>
    </div>
  );
  const tabs: { label: string; icon: LucideIcon; to: AdminPath; exact?: boolean }[] = [
    { label: "Resumo", icon: LayoutDashboard, to: "/admin", exact: true },
    { label: "Músicas", icon: Music2, to: "/admin/musicas" },
    { label: "Estúdio", icon: Clapperboard, to: "/admin/estudio" },
    { label: "Contas", icon: Users, to: "/admin/contas" },
  ];

  return (
    <div className="admin-ui min-h-screen lg:flex">
      {/* Computador: menu lateral fixo */}
      <aside className="admin-side sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-5 overflow-y-auto p-4 lg:flex">
        {brand}
        <div className="flex-1">
          <AdminMenu />
        </div>
        {footer}
      </aside>

      {/* Celular: barra de cima */}
      <header className="admin-top sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 lg:hidden">
        {brand}
        <Link to="/" className="rounded-full bg-[var(--surface-3)] px-4 py-2 text-sm font-extrabold">
          Ver o site
        </Link>
      </header>

      {/* Celular: barra de baixo, estilo aplicativo */}
      <nav className="admin-tabbar lg:hidden" aria-label="Navegação do painel">
        {tabs.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            activeOptions={{ exact: !!t.exact }}
            activeProps={{ className: "admin-tab admin-tab-active" }}
            inactiveProps={{ className: "admin-tab" }}
          >
            <t.icon size={22} />
            {t.label}
          </Link>
        ))}
        <button type="button" onClick={() => setOpen(true)} className="admin-tab">
          <MenuIcon size={22} />
          Menu
        </button>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside className="admin-side absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col gap-5 overflow-y-auto p-4 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between">
              {brand}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar menu"
                className="rounded-full bg-[var(--surface-3)] p-2"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1">
              <AdminMenu onNavigate={() => setOpen(false)} />
            </div>
            {footer}
          </aside>
        </div>
      )}

      <main className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 py-6 pb-44">
        <Outlet />
        <AdminAlerts />
      </main>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-ui flex min-h-screen items-center justify-center p-6 text-center">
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
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white/70 p-8 text-left">
        <CoffeeCup className="mx-auto h-14 w-14 text-[var(--coffee)]" />
        <h1 className="mt-2 text-center font-hand text-3xl text-[var(--coffee)]">
          {mode === "login" ? "Entrar no painel" : "Criar conta de admin"}
        </h1>
        {firstAccess.data === null && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-900">
            O banco de dados ainda não foi configurado. Rode o comando do arquivo
            db/01-estrutura-inicial.sql no Lovable antes de criar a conta.
          </p>
        )}
        {mode === "signup" && (
          <p className="mt-2 text-center text-sm text-[var(--muted-ink)]">
            A primeira conta criada vira a administradora do site.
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
        <PasswordInput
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
        {firstAccess.data !== true && (
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="mt-4 w-full rounded-full border border-[var(--coffee)] py-2.5 text-sm font-semibold text-[var(--coffee)]"
        >
          {mode === "login" ? "Primeiro acesso? Criar conta" : "Já tenho conta, quero entrar"}
        </button>
        )}
        <Link
          to="/"
          className="mt-4 flex items-center justify-center gap-1.5 text-sm text-[var(--muted-ink)] hover:text-[var(--coffee)]"
        >
          <ArrowLeft size={15} /> Voltar ao início
        </Link>
      </form>
    </Centered>
  );
}
