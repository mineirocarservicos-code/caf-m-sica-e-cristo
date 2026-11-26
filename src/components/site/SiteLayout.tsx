import { Link, Outlet } from "@tanstack/react-router";
import { BookOpen, Home, ListMusic, Music2, Sparkles } from "lucide-react";
import { type ReactNode } from "react";
import { usePlayer } from "@/components/player/PlayerProvider";
import { CoffeeCup } from "./Decor";

const NAV = [
  { to: "/", label: "Início", icon: Home },
  { to: "/musicas", label: "Músicas", icon: Music2 },
  { to: "/playlists", label: "Playlists", icon: ListMusic },
] as const;

const SOON = [
  { secao: "devocional", label: "Devocional" },
  { secao: "podcast", label: "Podcast" },
  { secao: "blog", label: "Blog" },
  { secao: "loja", label: "Loja" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--cream)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-[var(--coffee)]">
          <CoffeeCup className="h-8 w-8" />
          <span className="font-hand text-xl leading-none sm:text-2xl">Café, Música e Cristo</span>
        </Link>
        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--sand)]"
              activeProps={{ className: "bg-[var(--coffee)] !text-[var(--cream)] hover:!bg-[var(--coffee)]" }}
            >
              {item.label}
            </Link>
          ))}
          {SOON.map((item) => (
            <Link
              key={item.secao}
              to="/em-breve/$secao"
              params={{ secao: item.secao }}
              className="rounded-full px-3 py-2 text-sm text-[var(--muted-ink)] hover:bg-[var(--sand)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

function MobileNav() {
  const { current } = usePlayer();
  return (
    <nav
      className={`fixed inset-x-0 z-30 border-t border-[var(--line)] bg-[var(--cream)] md:hidden ${current ? "bottom-[67px]" : "bottom-0 pb-[env(safe-area-inset-bottom)]"}`}
    >
      <div className="grid grid-cols-4">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-[var(--muted-ink)]"
            activeProps={{ className: "!text-[var(--coffee)] font-semibold" }}
          >
            <item.icon size={22} />
            {item.label}
          </Link>
        ))}
        <Link
          to="/em-breve/$secao"
          params={{ secao: "devocional" }}
          className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-[var(--muted-ink)]"
          activeProps={{ className: "!text-[var(--coffee)] font-semibold" }}
        >
          <BookOpen size={22} />
          Mais
        </Link>
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--line)] py-10 text-center text-sm text-[var(--muted-ink)]">
      <p className="font-hand text-lg text-[var(--coffee)]">
        Para ler, ouvir e se apaixonar... por Jesus.
      </p>
      <p className="mt-2 flex items-center justify-center gap-1">
        <Sparkles size={14} /> Café, Música e Cristo
      </p>
    </footer>
  );
}

/** Moldura das páginas públicas: cabeçalho, conteúdo, rodapé e espaço para o player. */
export function SiteLayout({ children }: { children?: ReactNode }) {
  const { current } = usePlayer();
  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4">{children ?? <Outlet />}</main>
      <SiteFooter />
      <div className={current ? "h-[140px] md:h-[90px]" : "h-[64px] md:h-0"} />
      <MobileNav />
    </div>
  );
}
