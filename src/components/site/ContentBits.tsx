import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

/** Mostrado quando uma seção ainda não tem nada publicado. */
export function ComingSoon({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="px-4 py-16 text-center sm:px-8">
      <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
        <Icon size={44} />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">Em breve</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-[var(--text-muted)]">{text}</p>
      <Link
        to="/musicas"
        className="mt-10 inline-block rounded-full bg-[var(--brand)] px-7 py-3 font-bold text-[var(--brand-ink)]"
      >
        Enquanto isso, ouça as músicas
      </Link>
    </div>
  );
}

/** Topo simples das seções (Loja, Blog, Devocional, Podcast). */
export function SectionHero({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-[linear-gradient(180deg,oklch(0.38_0.06_55)_0%,transparent_100%)] px-4 pb-6 pt-10 sm:px-8 sm:pt-14">
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] sm:h-16 sm:w-16">
          <Icon size={28} />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-1 text-[var(--text-muted)]">{text}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

/** Texto longo com quebras de linha preservadas. */
export function Prose({ text }: { text: string | null | undefined }) {
  if (!text) return null;
  return (
    <div className="space-y-4 text-lg leading-relaxed text-[var(--text)]/90">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${active ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface-2)] text-[var(--text)] hover:bg-[var(--surface-3)]"}`}
    >
      {children}
    </button>
  );
}
