import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  BookMarked,
  BookOpen,
  BookOpenText,
  Camera,
  Crown,
  Disc3,
  Download,
  Home,
  Info,
  ListMusic,
  Lock,
  Mail,
  Menu as MenuIcon,
  MessageCircle,
  Mic,
  Music2,
  Newspaper,
  LogOut,
  Search,
  Share2,
  ShoppingBag,
  Sun,
  Tv,
  User,
  X,
  type LucideIcon,
 Sparkles,
  Trophy,
} from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { useSiteSettings } from "@/lib/content";
import { useInstall } from "@/components/InstallApp";
import { PushToggle } from "@/components/PushNotifications";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/authContext";
import { shareSite } from "@/lib/shareSite";
import { SoundBars } from "./Decor";

// ---------------------------------------------------------------------------
// Arquitetura de navegação: Música · Palavra · Conteúdo · Loja
// ---------------------------------------------------------------------------

type Path =
  | "/"
  | "/musicas"
  | "/lancamentos"
  | "/playlists"
  | "/biblia"
  | "/versiculo-do-dia"
  | "/devocional-do-dia"
  | "/livros"
  | "/devocional"
  | "/livro"
  | "/podcast"
  | "/blog"
  | "/sobre"
  | "/loja"
  | "/planos"
  | "/criar"
  | "/sabedoria"
  | "/conta";

type NavItem = { to: Path; label: string; icon: LucideIcon };

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Música",
    items: [
      { to: "/musicas", label: "Buscar músicas", icon: Search },
      { to: "/lancamentos", label: "Lançamentos", icon: Disc3 },
      { to: "/playlists", label: "Playlists", icon: ListMusic },
    ],
  },
  {
    title: "Palavra",
    items: [
      { to: "/biblia", label: "Bíblia Online", icon: BookMarked },
      { to: "/versiculo-do-dia", label: "Versículo do dia", icon: Sun },
      { to: "/devocional-do-dia", label: "Devocional + quiz", icon: Trophy },
      { to: "/devocional", label: "Devocional", icon: BookOpen },
    ],
  },
  {
    title: "Conteúdo",
    items: [
      { to: "/livro", label: "O livro", icon: BookOpen },
      { to: "/livros", label: "Ler o e-book", icon: BookOpenText },
      { to: "/podcast", label: "Podcast", icon: Mic },
      { to: "/blog", label: "Blog", icon: Newspaper },
      { to: "/sobre", label: "Sobre o projeto", icon: Info },
    ],
  },
  {
    title: "Sabedoria e criar",
    items: [
      { to: "/sabedoria", label: "Ranking Sabedoria", icon: Trophy },
      { to: "/criar", label: "Criar vídeos (Pro)", icon: Sparkles },
    ],
  },
  {
    title: "Loja",
    items: [{ to: "/loja", label: "Produtos", icon: ShoppingBag }],
  },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  const { session, profile, plan, openAuth } = useAuth();
  const navigate = useNavigate();
  const photo = session ? profile?.photo : null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // logada: abre Minha conta; sem conta: abre o pop-up de entrar
          if (session) void navigate({ to: "/conta" });
          else openAuth("generic", "login");
        }}
        aria-label={session ? "Minha conta" : "Entrar na minha conta"}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]"
      >
        {photo ? (
          <img src={photo} alt="Sua foto" className="h-full w-full rounded-full object-cover" />
        ) : (
          <>
            <svg
              viewBox="0 0 24 24"
              width="19"
              height="19"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
            </svg>
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)]">
              <Music2 size={10} strokeWidth={3} />
            </span>
          </>
        )}
        {plan === "pro" && (
          <span
            title="Plano Pro"
            className="absolute -right-1.5 -top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow ring-2 ring-[var(--bg)]"
          >
            <Crown size={11} strokeWidth={2.6} />
          </span>
        )}
      </button>
      {!compact && (
        <span className="truncate whitespace-nowrap text-base font-extrabold tracking-tight text-[var(--text)] sm:text-[17px]">
          Café, Música <span className="text-[var(--brand)]">e</span> Cristo
        </span>
      )}
    </div>
  );
}

function InstallItem({ onDone, className }: { onDone?: () => void; className: string }) {
  const { available, canPrompt, install } = useInstall();
  if (!available) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        if (canPrompt) await install();
        else
          window.alert(
            'No iPhone: toque em Compartilhar (quadrado com seta) no Safari e escolha "Adicionar à Tela de Início".',
          );
        onDone?.();
      }}
      className={className}
    >
      <Download size={18} className="shrink-0 text-[var(--brand)]" />
      <span className="text-left leading-tight">
        Adicionar à tela inicial
        <span className="block text-[11px] font-normal text-[var(--text-muted)]">Leve, roda online</span>
      </span>
    </button>
  );
}


/** Entrar / minha conta / planos (no menu do celular e na lateral). */
function AccountItems({ className, onDone }: { className: string; onDone?: () => void }) {
  const { session, profile, plan, openAuth } = useAuth();
  const active = { className: "!text-[var(--brand)] font-semibold" };
  return (
    <>
      {session ? (
        <Link to="/conta" onClick={onDone} className={className} activeProps={active}>
          {profile?.photo ? (
            <img src={profile.photo} alt="" className="h-[17px] w-[17px] shrink-0 rounded-full object-cover" />
          ) : (
            <User size={17} className="shrink-0 opacity-70" />
          )}
          <span className="truncate">{profile?.name?.trim() ? `Olá, ${profile.name.trim().split(/\s+/)[0]}` : "Minha conta"}</span>
          {plan === "pro" && <Crown size={14} className="shrink-0 text-[var(--brand)]" />}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            onDone?.();
            openAuth("generic", "login");
          }}
          className={`${className} text-left`}
        >
          <User size={17} className="shrink-0 opacity-70" /> Entrar ou criar conta grátis
        </button>
      )}
      <Link to="/planos" onClick={onDone} className={className} activeProps={active}>
        <Crown size={17} className="shrink-0 opacity-70" /> Planos
      </Link>
    </>
  );
}

/** Compartilhar o site e sair da conta (final do menu). */
function MenuEnd({ className, onDone }: { className: string; onDone?: () => void }) {
  const { session, signOut } = useAuth();
  const [copied, setCopied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          const r = await shareSite();
          if (r === "copied") {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          } else onDone?.();
        }}
        className={`${className} text-left`}
      >
        <Share2 size={17} className="shrink-0 opacity-70" /> {copied ? "Link copiado!" : "Compartilhar o site"}
      </button>
      {session && (
        <button
          type="button"
          onClick={() => {
            onDone?.();
            void signOut();
          }}
          className={`${className} text-left`}
        >
          <LogOut size={17} className="shrink-0 opacity-70" /> Sair da conta
        </button>
      )}
    </>
  );
}

const sideLink =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium text-[var(--text-muted)] transition hover:bg-white/[0.04] hover:text-[var(--text)]";
const sideActive = { className: "!text-[var(--text)] bg-white/[0.06]" };

function Sidebar() {
  return (
    <aside
      aria-label="Menu principal"
      className="dark-scroll sticky top-2 hidden h-[calc(100vh-1rem-var(--player-h))] w-[272px] shrink-0 flex-col overflow-y-auto rounded-xl bg-[var(--surface)] px-3 py-5 md:flex"
    >
      <div className="px-3 pb-5">
        <Logo />
      </div>
      <nav className="space-y-5">
        <Link to="/" activeOptions={{ exact: true }} className={sideLink} activeProps={sideActive}>
          <Home size={19} /> Início
        </Link>
        {NAV_GROUPS.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]/70">
              {g.title}
            </p>
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={sideLink} activeProps={sideActive}>
                    <item.icon size={18} /> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto space-y-1 border-t border-[var(--stroke)] pt-4">
        <AccountItems className={`${sideLink} w-full`} />
        <PushToggle className={`${sideLink} w-full text-left`} />
        <InstallItem className={`${sideLink} w-full`} />
        <MenuEnd className={`${sideLink} w-full`} />
      </div>
    </aside>
  );
}

function MobileHeader() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-[var(--bg)]/95 px-4 pb-2.5 pt-[calc(0.625rem+env(safe-area-inset-top))] backdrop-blur md:hidden">
        <Logo />
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/musicas"
            aria-label="Buscar músicas"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)]"
          >
            <Search size={19} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)]"
          >
            <MenuIcon size={20} />
          </button>
        </div>
      </header>
      {/* espaço do cabeçalho fixo: a rolagem acontece só entre o cabeçalho e o menu de baixo */}
      <div aria-hidden="true" className="h-[calc(60px+env(safe-area-inset-top))] md:hidden" />
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Menu do celular: abre do topo, em lista (categoria em negrito e os itens embaixo). */
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  const row = "flex w-full items-center gap-3 py-2.5 pl-1 text-[15px] text-[var(--text-muted)] transition hover:text-[var(--text)]";
  return (
    <div className="fixed inset-0 z-[60] md:hidden">
      <button type="button" aria-label="Fechar menu" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div
        role="dialog"
        aria-label="Menu"
        className="dark-scroll absolute inset-x-0 top-0 max-h-[88vh] overflow-y-auto rounded-b-2xl bg-[var(--surface)] px-5 pb-5 pt-[max(0.625rem,env(safe-area-inset-top))] shadow-2xl animate-in slide-in-from-top duration-200"
      >
        <div className="flex items-center justify-between py-0.5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)]"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="mt-3 divide-y divide-[var(--stroke)]">
          <section className="py-3">
            <p className="text-base font-extrabold text-[var(--text)]">Minha conta</p>
            <div className="mt-1">
              <AccountItems className={row} onDone={onClose} />
            </div>
          </section>
          {NAV_GROUPS.map((g) => (
            <section key={g.title} className="py-3">
              <p className="text-base font-extrabold text-[var(--text)]">{g.title}</p>
              <ul className="mt-1">
                {g.items.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={onClose}
                      className={row}
                      activeProps={{ className: "!text-[var(--brand)] font-semibold" }}
                    >
                      <item.icon size={17} className="shrink-0 opacity-70" /> {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section className="py-3">
            <p className="text-base font-extrabold text-[var(--text)]">App</p>
            <div className="mt-1">
              <PushToggle className={`${row} text-left`} />
              <InstallItem onDone={onClose} className={row} />
              <MenuEnd className={row} onDone={onClose} />
            </div>
          </section>
        </nav>
      </div>
    </div>
  );
}

function MobileNav() {
  const items: { to: Path; label: string; icon: LucideIcon }[] = [
    { to: "/", label: "Início", icon: Home },
    { to: "/musicas", label: "Músicas", icon: Music2 },
    { to: "/biblia", label: "Palavra", icon: BookMarked },
    { to: "/loja", label: "Loja", icon: ShoppingBag },
    { to: "/livros", label: "Livros", icon: BookOpenText },
  ];
  return (
    <nav
      aria-label="Navegação"
      className="fixed inset-x-0 bottom-0 z-[46] border-t border-white/5 bg-[var(--bg)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-[var(--text-muted)]"
            activeProps={{ className: "!text-[var(--text)] font-semibold" }}
          >
            <item.icon size={22} />
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function SiteFooter() {
  const settings = useSiteSettings();
  const socials = [
    { url: settings.instagram, label: "Instagram", icon: Camera },
    { url: settings.youtube, label: "YouTube", icon: Tv },
    { url: settings.spotify, label: "Spotify", icon: Disc3 },
    { url: settings.whatsapp, label: "WhatsApp", icon: MessageCircle },
    { url: settings.email ? `mailto:${settings.email}` : "", label: "E-mail", icon: Mail },
  ].filter((s) => s.url);
  return (
    <footer className="mt-12 border-t border-[var(--stroke)] px-4 pb-6 pt-8 text-sm text-[var(--text-muted)] sm:mt-16 sm:px-8 sm:pb-8 sm:pt-10">
      <div className="grid gap-8 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs">{settings.footer_text}</p>
          <SoundBars bars={24} animated={false} className="mt-4 hidden h-5 w-36 text-[var(--brand)]/50 md:block" />
          {socials.length > 0 && (
            <div className="mt-5 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)] transition hover:bg-[var(--brand)] hover:text-[var(--brand-ink)]"
                >
                  <s.icon size={18} />
                </a>
              ))}
            </div>
          )}
        </div>
        {/* no celular o menu já está no topo: o rodapé fica enxuto */}
        <div className="hidden gap-6 md:grid md:grid-cols-4 lg:contents">
          {NAV_GROUPS.map((g) => (
            <div key={g.title}>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--text)]">{g.title}</p>
              <ul className="space-y-1.5">
                {g.items.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="hover:text-[var(--text)]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--stroke)] pt-5 text-xs md:mt-10">
        <span>© {new Date().getFullYear()} Café, Música e Cristo</span>
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          <Lock size={12} /> Painel
        </Link>
      </div>
    </footer>
  );
}

/** Moldura das páginas públicas. */
export function SiteLayout({ children }: { children?: ReactNode }) {
  const { current } = usePlayer();
  const style = { "--player-h": current ? "88px" : "0px" } as CSSProperties;
  return (
    <div style={style} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-full focus:bg-[var(--brand)] focus:px-4 focus:py-2 focus:text-[var(--brand-ink)]"
      >
        Pular para o conteúdo
      </a>
      <MobileHeader />
      <div className="md:flex md:gap-2 md:p-2">
        <Sidebar />
        <main
          id="conteudo"
          className="min-w-0 flex-1 overflow-hidden md:min-h-[calc(100vh-1rem-var(--player-h))] md:rounded-xl md:bg-[var(--surface)]"
        >
          {children ?? <Outlet />}
          <SiteFooter />
        </main>
      </div>
      <div className={current ? "h-[150px] md:h-[88px]" : "h-[72px] md:h-0"} />
      <MobileNav />
    </div>
  );
}
