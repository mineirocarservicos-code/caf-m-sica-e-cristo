import { Link, Outlet } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Coffee,
  Home,
  Info,
  Library,
  ListMusic,
  Mic,
  Newspaper,
  Search,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { type CSSProperties, type ReactNode } from "react";
import { listPlaylists } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { usePlayer } from "@/components/player/PlayerProvider";
import { Cover } from "./Cover";
import { CoffeeCup } from "./Decor";

type NavItem = { to: "/" | "/musicas" | "/playlists" | "/sobre"; label: string; icon: LucideIcon };

const MAIN_NAV: NavItem[] = [
  { to: "/", label: "Início", icon: Home },
  { to: "/musicas", label: "Buscar músicas", icon: Search },
  { to: "/playlists", label: "Playlists", icon: ListMusic },
  { to: "/sobre", label: "Sobre o projeto", icon: Info },
];

const SOON: { secao: string; label: string; icon: LucideIcon }[] = [
  { secao: "devocional", label: "Devocional", icon: BookOpen },
  { secao: "podcast", label: "Podcast", icon: Mic },
  { secao: "blog", label: "Blog", icon: Newspaper },
  { secao: "loja", label: "Loja", icon: ShoppingBag },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
        <CoffeeCup className="h-6 w-6" />
      </span>
      {!compact && (
        <span className="font-hand text-[22px] leading-none text-[var(--text)]">
          Café, Música
          <br />e Cristo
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
          Em breve
        </p>
        <ul className="space-y-1">
          {SOON.map((item) => (
            <li key={item.secao}>
              <Link
                to="/em-breve/$secao"
                params={{ secao: item.secao }}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                activeProps={{ className: "bg-[var(--surface-2)] !text-[var(--text)]" }}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-[var(--bg)]/85 px-4 py-3 backdrop-blur md:hidden">
      <Logo />
      <Link
        to="/musicas"
        aria-label="Buscar"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)]"
      >
        <Search size={20} />
      </Link>
    </header>
  );
}

function MobileNav() {
  const items: { to: NavItem["to"]; label: string; icon: LucideIcon }[] = [
    { to: "/", label: "Início", icon: Home },
    { to: "/musicas", label: "Buscar", icon: Search },
    { to: "/playlists", label: "Biblioteca", icon: Library },
    { to: "/sobre", label: "O projeto", icon: Coffee },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)] to-[var(--bg)]/80 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-4">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-[var(--text-muted)]"
            activeProps={{ className: "!text-[var(--text)] font-semibold" }}
          >
            <item.icon size={24} />
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--stroke)] px-4 py-10 text-sm text-[var(--text-muted)] sm:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-hand text-2xl text-[var(--text)]">Café, Música e Cristo</p>
          <p className="mt-1">Para ler, ouvir e se apaixonar... por Jesus.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/musicas" className="hover:text-[var(--text)]">Músicas</Link>
          <Link to="/playlists" className="hover:text-[var(--text)]">Playlists</Link>
          <Link to="/sobre" className="hover:text-[var(--text)]">Sobre</Link>
          {SOON.map((s) => (
            <Link
              key={s.secao}
              to="/em-breve/$secao"
              params={{ secao: s.secao }}
              className="hover:text-[var(--text)]"
            >
              {s.label}
            </Link>
          ))}
        </div>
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
