import { stopGameMusic } from "@/lib/gameMusic";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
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
  Gamepad2,
} from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useSiteSettings } from "@/lib/content";
import { useInstall } from "@/components/InstallApp";
import { PushToggle } from "@/components/PushNotifications";
import { usePlayer } from "@/components/player/PlayerProvider";
import { useAuth } from "@/lib/authContext";
import { shareSite } from "@/lib/shareSite";
import { BrandMark, SoundBars } from "./Decor";

// ---------------------------------------------------------------------------
// Arquitetura de navegação: Música · Palavra · Conteúdo · Recomendo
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
  | "/jejum"
  | "/devocional"
  | "/livro"
  | "/podcast"
  | "/blog"
  | "/sobre"
  | "/recomendo"
  | "/planos"
  | "/criar"
  | "/sabedoria"
  | "/quiz"
  | "/jogos"
  | "/jogo-memoria"
  | "/jogo-carrinho"
  | "/jogo-mimica"
  | "/ranking-jogos"
  | "/ranking-jogo"
  | "/palavra"
  | "/conta";

type NavItem = { to: Path; label: string; icon: LucideIcon };

/** Menu principal (5 itens): no topo no computador e na barra de baixo no celular. */
export const MAIN_NAV: { to: Path; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Início", icon: Home },
  { to: "/musicas", label: "Música", icon: Music2 },
  { to: "/palavra", label: "Palavra", icon: BookMarked },
  { to: "/criar", label: "Estúdio", icon: Sparkles },
  { to: "/livros", label: "Livros", icon: BookOpenText },
  { to: "/biblia", label: "Bíblia", icon: BookMarked },
];

/** Todo o resto fica em menus secundários, dentro de cada área. */
export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Música",
    items: [
      { to: "/musicas", label: "Buscar músicas", icon: Search },
      { to: "/lancamentos", label: "Lançamentos", icon: Disc3 },
      { to: "/playlists", label: "Playlists", icon: ListMusic },
      { to: "/podcast", label: "Podcast e ministrações", icon: Mic },
    ],
  },
  {
    title: "Estúdio",
    items: [{ to: "/criar", label: "Crie vídeos e versículos", icon: Sparkles }],
  },
  {
    title: "Jogos",
    items: [{ to: "/jogos", label: "Jogos", icon: Gamepad2 }],
  },
  {
    title: "Jejum",
    items: [{ to: "/jejum", label: "Jejum e oração (7 dias)", icon: BookOpenText }],
  },
  {
    title: "Palavra",
    items: [
      { to: "/biblia", label: "Bíblia Online", icon: BookMarked },
      { to: "/versiculo-do-dia", label: "Palavra do dia", icon: Sun },
      { to: "/devocional-do-dia", label: "Devocional + quiz", icon: Trophy },
      { to: "/sabedoria", label: "Ranking do Devocional", icon: Trophy },
      { to: "/ranking-jogo", label: "Ranking do Jogo", icon: Trophy },
      { to: "/devocional", label: "Devocionais", icon: BookOpen },
    ],
  },
  {
    title: "Livros",
    items: [
      { to: "/livro", label: "O livro", icon: BookOpen },
      { to: "/livros", label: "Ler o e-book", icon: BookOpenText },
    ],
  },
  {
    title: "Mais",
    items: [
      { to: "/blog", label: "Blog", icon: Newspaper },
      { to: "/sobre", label: "Sobre o projeto", icon: Info },
      { to: "/recomendo", label: "Recomendo", icon: ShoppingBag },
    ],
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
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
      >
        {photo ? (
          <img src={photo} alt="Sua foto" className="h-full w-full rounded-full object-cover" />
        ) : (
          <BrandMark className="h-10 w-10" />
        )}
        {plan === "pro" && (
          <span
            title="Biblioteca completa liberada"
            className="absolute -right-1.5 -top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow ring-2 ring-[var(--bg)]"
          >
            <Crown size={11} strokeWidth={2.6} />
          </span>
        )}
      </button>
      {!compact && (
        <span className="display truncate whitespace-nowrap text-[17px] font-semibold tracking-tight text-[var(--text)] sm:text-lg">
          Café, Música <span className="text-[var(--brand-strong)]">e Cristo</span>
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

function TopBar() {
  const [open, setOpen] = useState(false);
  const link =
    "rounded-full px-4 py-2 text-[15px] font-semibold text-[var(--text-muted)] transition hover:text-[var(--text)]";
  return (
    <>
      <header className="sticky top-0 z-30 hidden border-b border-[var(--stroke)] bg-[var(--bg)]/90 backdrop-blur md:block">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center gap-6 px-8">
          <Link to="/" className="shrink-0" aria-label="Início">
            <Logo />
          </Link>
          <nav aria-label="Menu principal" className="mx-auto flex items-center gap-1">
            {MAIN_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className={link}
                activeProps={{ className: "!text-[var(--text)] bg-[var(--surface-2)]" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/musicas" aria-label="Buscar músicas" className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] hover:bg-[var(--surface-2)]">
              <Search size={19} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Mais opções"
              aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function MobileHeader() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--stroke)] bg-[var(--bg)]/95 px-4 pb-2.5 pt-[calc(0.625rem+env(safe-area-inset-top))] backdrop-blur md:hidden">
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
    <div className="fixed inset-0 z-[60]">
      <button type="button" aria-label="Fechar menu" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div
        role="dialog"
        aria-label="Menu"
        className="dark-scroll absolute inset-x-0 top-0 max-h-[88vh] overflow-y-auto rounded-b-2xl bg-[var(--surface)] px-5 pb-5 pt-[max(0.625rem,env(safe-area-inset-top))] shadow-2xl animate-in slide-in-from-top duration-200 md:inset-x-auto md:right-6 md:top-[72px] md:max-h-[80vh] md:w-[400px] md:rounded-2xl md:pt-3 md:ring-1 md:ring-[var(--stroke)]"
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
  return (
    <nav
      aria-label="Navegação"
      className="fixed inset-x-0 bottom-0 z-[46] border-t border-[var(--stroke)] bg-[var(--bg)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-6">
        {MAIN_NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-[var(--text-muted)]"
            activeProps={{ className: "!text-[var(--brand)] font-semibold" }}
          >
            <item.icon size={22} strokeWidth={1.8} />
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
  const links: { to: Path; label: string }[] = [
    { to: "/musicas", label: "Música" },
    { to: "/palavra", label: "Palavra" },
    { to: "/livros", label: "Livros" },
    { to: "/recomendo", label: "Recomendo" },
    { to: "/blog", label: "Blog" },
    { to: "/sobre", label: "O projeto" },
    { to: "/planos", label: "Planos" },
  ];
  return (
    <footer className="band-black px-5 pb-8 pt-14 text-sm text-[var(--text-muted)] sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <p className="display max-w-xl text-2xl font-semibold leading-snug text-[var(--text)] sm:text-3xl">
          Jesus é o centro. Jesus é o caminho. Jesus é o alvo.
        </p>
        <p className="mt-3 max-w-md">{settings.footer_text}</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          <nav aria-label="Links do rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="font-semibold hover:text-[var(--text)]">
                {l.label}
              </Link>
            ))}
          </nav>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--stroke)] text-[var(--text)] transition hover:bg-[var(--brand)] hover:text-[var(--brand-ink)]"
                >
                  <s.icon size={18} />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="mt-8 flex items-center justify-between border-t border-[var(--stroke)] pt-5 text-xs">
          <span>© {new Date().getFullYear()} Café, Música e Cristo</span>
          <Link to="/admin" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]">
            <Lock size={12} /> Painel
          </Link>
        </div>
      </div>
    </footer>
  );
}

/** Moldura das páginas públicas. */
export function SiteLayout({ children }: { children?: ReactNode }) {
  const { current } = usePlayer();
  const wide = useRouterState({ select: (s) => s.location.pathname === "/" });
  // nas telas dos jogos o menu de baixo some, para a tela ficar inteira
  const inGame = useRouterState({ select: (s) => s.location.pathname.startsWith("/jogo-") });
  const pathNow = useRouterState({ select: (s) => s.location.pathname.replace(/\/$/, "") });
  useEffect(() => {
    const inGames = pathNow.startsWith("/jogo") || pathNow === "/quiz" || pathNow === "/ranking-jogos";
    if (!inGames) stopGameMusic();
  }, [pathNow]);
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
      <TopBar />
      <main id="conteudo" className={wide ? "min-w-0 overflow-x-clip" : `mx-auto min-w-0 max-w-[1180px] overflow-hidden md:min-h-[70vh] ${inGame ? "" : "pb-16"}`}>
        {children ?? <Outlet />}
      </main>
      {wide && <SiteFooter />}
      {!inGame && <div className={current ? "h-[150px] md:h-[88px]" : "h-[72px] md:h-0"} />}
      {!inGame && <MobileNav />}
    </div>
  );
}
