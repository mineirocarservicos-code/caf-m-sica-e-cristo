import { Link, Outlet } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  BookMarked,
  Download,
  BookOpen,
  Disc3,
  Headphones,
  Home,
  LayoutGrid,
  Library,
  Camera,
  ListMusic,
  Lock,
  Mail,
  MessageCircle,
  Mic,
  Music2,
  Newspaper,
  Search,
  ShoppingBag,
  Sun,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { listPlaylists } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { useSiteSettings } from "@/lib/content";
import { useInstall } from "@/components/InstallApp";
import { PushToggle } from "@/components/PushNotifications";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "./Cover";
import { SoundBars } from "./Decor";

type NavItem = { to: "/" | "/musicas" | "/playlists" | "/sobre" | "/biblia" | "/versiculo-do-dia"; label: string; icon: LucideIcon };

const MAIN_NAV: NavItem[] = [
  { to: "/", label: "Início", icon: Home },
  { to: "/musicas", label: "Buscar músicas", icon: Search },
  { to: "/playlists", label: "Playlists", icon: ListMusic },
  { to: "/biblia", label: "Bíblia Online", icon: BookMarked },
  { to: "/versiculo-do-dia", label: "Versículo do dia", icon: Sun },
  { to: "/sobre", label: "Sobre o projeto", icon: Disc3 },
];

const SOON: { secao: "devocional" | "podcast" | "blog" | "loja"; label: string; icon: LucideIcon }[] = [
  { secao: "devocional", label: "Devocional", icon: BookOpen },
  { secao: "podcast", label: "Podcast", icon: Mic },
  { secao: "blog", label: "Blog", icon: Newspaper },
  { secao: "loja", label: "Loja", icon: ShoppingBag },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2">
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] sm:h-10 sm:w-10">
        <Headphones size={20} strokeWidth={2.4} />
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)]">
          <Music2 size={10} strokeWidth={3} />
        </span>
      </span>
      {!compact && (
        <span className="truncate whitespace-nowrap text-[15px] font-extrabold tracking-tight text-[var(--text)] sm:text-lg">
          Café, Música <span className="text-[var(--brand)]">e</span> Cristo
        </span>
      )}
    </Link>
  );
}

function Sidebar() {
  const playlists = useQuery({ queryKey: ["playlists"], queryFn: listPlaylists });
  return (
    <aside className="sticky top-2 hidden h-[calc(100vh-1rem-var(--player-h))] w-72 shrink-0 flex-col gap-2 md:flex">
      <div className="rounded-xl bg-[var(--surface)] px-3 py-4">
        <div className="px-3 pb-4">
          <Logo />
        </div>
        <nav className="space-y-1">
          {MAIN_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="flex items-center gap-4 rounded-lg px-3 py-2.5 font-semibold text-[var(--text-muted)] transition hover:text-[var(--text)]"
              activeProps={{ className: "!text-[var(--text)] bg-[var(--surface-2)]" }}
            >
              <item.icon size={22} />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="dark-scroll flex min-h-0 flex-1 flex-col overflow-y-auto rounded-xl bg-[var(--surface)] px-3 py-4">
        <p className="flex items-center gap-3 px-3 pb-3 font-semibold text-[var(--text-muted)]">
          <Library size={22} /> Sua biblioteca
        </p>
        <ul className="space-y-1">
          {(playlists.data ?? []).map((p) => (
            <li key={p.id}>
              <Link
                to="/p/$slug"
                params={{ slug: p.slug }}
                className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-[var(--surface-2)]"
                activeProps={{ className: "bg-[var(--surface-2)]" }}
              >
                <Cover src={fileUrl("covers", p.cover_path)} alt="" className="h-12 w-12 rounded-md" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--text)]">{p.title}</p>
                  <p className="truncate text-sm text-[var(--text-muted)]">Playlist</p>
                </div>
              </Link>
            </li>
          ))}
          {playlists.data && playlists.data.length === 0 && (
            <li className="rounded-lg bg-[var(--surface-2)] p-4 text-sm text-[var(--text-muted)]">
              As playlists aparecem aqui.
            </li>
          )}
        </ul>

        <p className="mt-6 px-3 pb-2 text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
          Mais
        </p>
        <ul className="space-y-1">
          {SOON.map((item) => (
            <li key={item.secao}>
              <Link
                to={`/${item.secao}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                activeProps={{ className: "bg-[var(--surface-2)] !text-[var(--text)]" }}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto space-y-1 pt-4">
          <PushToggle className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left font-semibold text-[var(--text)] transition hover:bg-[var(--surface-2)]" />
          <InstallItem className="flex w-full items-center gap-3 rounded-lg px-3 py-2 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-2)]" />
        </div>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-[var(--bg)]/85 px-4 py-3 backdrop-blur md:hidden">
      <Logo />
      <Link
        to="/musicas"
        aria-label="Buscar"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)]"
      >
        <Search size={20} />
      </Link>
    </header>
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
            "No iPhone: toque em Compartilhar (quadrado com seta) no Safari e escolha \"Adicionar à Tela de Início\".",
          );
        onDone?.();
      }}
      className={className}
    >
      <Download size={20} className="shrink-0 text-[var(--brand)]" />
      <span className="text-left leading-tight">
        Instalar o app
        <span className="block text-[11px] font-normal text-[var(--text-muted)]">Leve, roda online</span>
      </span>
    </button>
  );
}

function MobileNav() {
  const [open, setOpen] = useState(false);
  const items: { to: NavItem["to"]; label: string; icon: LucideIcon }[] = [
    { to: "/", label: "Início", icon: Home },
    { to: "/musicas", label: "Buscar", icon: Search },
    { to: "/biblia", label: "Bíblia", icon: BookMarked },
    { to: "/playlists", label: "Playlists", icon: ListMusic },
  ];
  const more = [
    { to: "/versiculo-do-dia", label: "Versículo do dia", icon: Sun },
    { to: "/sobre", label: "Sobre o projeto", icon: Disc3 },
    ...SOON.map((s) => ({ to: `/${s.secao}` as const, label: s.label, icon: s.icon })),
  ];
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[45] md:hidden">
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-[var(--surface-2)] p-4 pb-[calc(80px+env(safe-area-inset-bottom))] animate-in slide-in-from-bottom duration-200">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25" />
            <ul className="grid grid-cols-2 gap-2">
              {more.map((m) => (
                <li key={m.to}>
                  <Link
                    to={m.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl bg-[var(--surface-3)] p-4 font-semibold text-[var(--text)]"
                  >
                    <m.icon size={20} className="text-[var(--brand)]" /> {m.label}
                  </Link>
                </li>
              ))}
              <li>
                <PushToggle className="flex w-full items-center gap-3 rounded-xl bg-[var(--surface-3)] p-4 text-left font-semibold text-[var(--text)]" />
              </li>
              <li>
                <InstallItem
                  onDone={() => setOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl bg-[var(--surface-3)] p-4 font-semibold text-[var(--text)]"
                />
              </li>
            </ul>
          </div>
        </div>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-[46] bg-gradient-to-t from-[var(--bg)] via-[var(--bg)] to-[var(--bg)]/80 pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid grid-cols-5">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              onClick={() => setOpen(false)}
              className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-[var(--text-muted)]"
              activeProps={{ className: "!text-[var(--text)] font-semibold" }}
            >
              <item.icon size={24} />
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${open ? "font-semibold text-[var(--text)]" : "text-[var(--text-muted)]"}`}
          >
            <LayoutGrid size={24} />
            Mais
          </button>
        </div>
      </nav>
    </>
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
    <footer className="mt-16 border-t border-[var(--stroke)] px-4 py-10 text-sm text-[var(--text-muted)] sm:px-8">
      <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3">{settings.footer_text}</p>
          <SoundBars bars={24} className="mt-4 h-6 w-40 text-[var(--brand)]/60" />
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
        <div className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-2">
          <Link to="/musicas" className="hover:text-[var(--text)]">Músicas</Link>
          <Link to="/playlists" className="hover:text-[var(--text)]">Playlists</Link>
          <Link to="/sobre" className="hover:text-[var(--text)]">Sobre o projeto</Link>
          {SOON.map((s) => (
            <Link key={s.secao} to={`/${s.secao}`} className="hover:text-[var(--text)]">
              {s.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-8 flex items-center justify-between border-t border-[var(--stroke)] pt-5 text-xs">
        <span>© {new Date().getFullYear()} Café, Música e Cristo</span>
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          <Lock size={13} /> Painel
        </Link>
      </div>
    </footer>
  );
}

/** Moldura estilo Spotify: menu lateral, área principal arredondada e espaço do player. */
export function SiteLayout({ children }: { children?: ReactNode }) {
  const { current } = usePlayer();
  const style = { "--player-h": current ? "88px" : "0px" } as CSSProperties;
  return (
    <div style={style} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <MobileHeader />
      <div className="md:flex md:gap-2 md:p-2">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-hidden md:min-h-[calc(100vh-1rem-var(--player-h))] md:rounded-xl md:bg-[var(--surface)]">
          {children ?? <Outlet />}
          <SiteFooter />
        </main>
      </div>
      {/* espaço para o player e o menu do celular */}
      <div className={current ? "h-[150px] md:h-[88px]" : "h-[72px] md:h-0"} />
      <MobileNav />
    </div>
  );
}
