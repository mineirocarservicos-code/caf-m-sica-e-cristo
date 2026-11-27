import { Link } from "@tanstack/react-router";
import { Pause, Play, type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";
import { Cover } from "./Cover";
import { Vinyl } from "./Decor";

/** Botão redondo de play (cor caramelo), como o botão verde do Spotify. */
export function PlayCircle({
  playing = false,
  size = "md",
  onClick,
  label,
  className = "",
}: {
  playing?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: (e: React.MouseEvent) => void;
  label?: string;
  className?: string;
}) {
  const dims = size === "lg" ? "h-14 w-14" : size === "sm" ? "h-9 w-9" : "h-12 w-12";
  const icon = size === "lg" ? 26 : size === "sm" ? 16 : 22;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label ?? (playing ? "Pausar" : "Tocar")}
      className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)] shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition hover:scale-105 hover:bg-[var(--brand-strong)] active:scale-95 ${dims} ${className}`}
    >
      {playing ? (
        <Pause size={icon} fill="currentColor" />
      ) : (
        <Play size={icon} fill="currentColor" className="translate-x-[1px]" />
      )}
    </button>
  );
}

type LinkTarget =
  | { kind: "song"; slug: string }
  | { kind: "playlist"; slug: string };

/** Cartão quadrado com capa, título e botão de play que aparece no hover. */
export function MediaCard({
  title,
  subtitle,
  cover,
  target,
  onPlay,
  playing = false,
  rounded = false,
}: {
  title: string;
  subtitle?: ReactNode;
  cover: string | null;
  target: LinkTarget;
  onPlay?: (() => void) | undefined;
  playing?: boolean;
  rounded?: boolean;
}) {
  const body = (
    <>
      <div className="relative">
        {target.kind === "song" && !rounded && (
          <Vinyl
            label={cover}
            spinning={playing}
            className={`absolute inset-y-[5%] right-0 w-[90%] transition-transform duration-500 ease-out ${playing ? "translate-x-[22%]" : "translate-x-0 group-hover:translate-x-[22%]"}`}
          />
        )}
        <Cover
          src={cover}
          alt={title}
          className={`relative aspect-square shadow-[0_8px_24px_rgba(0,0,0,0.5)] ${rounded ? "rounded-full" : "rounded-md"} ${target.kind === "song" && !rounded ? "w-[88%]" : "w-full"}`}
        />
        {onPlay && (
          <PlayCircle
            playing={playing}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPlay();
            }}
            className={`absolute bottom-2 right-2 transition-all duration-300 ${playing ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"}`}
          />
        )}
      </div>
      <p className="mt-3 text-[15px] font-bold leading-snug text-[var(--text)] break-words [overflow-wrap:anywhere]">
        {title}
      </p>
      {subtitle && <p className="mt-1 line-clamp-1 text-[13px] text-[var(--text-muted)]">{subtitle}</p>}
    </>
  );
  const cls =
    "group block w-full rounded-xl p-2.5 text-left transition-colors duration-200 hover:bg-[var(--surface-2)]";
  return target.kind === "song" ? (
    <Link to="/m/$slug" params={{ slug: target.slug }} className={cls}>
      {body}
    </Link>
  ) : (
    <Link to="/p/$slug" params={{ slug: target.slug }} className={cls}>
      {body}
    </Link>
  );
}

/** Prateleira horizontal (como as fileiras do Spotify/Deezer). */
export function Shelf({
  title,
  icon: Icon,
  action,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="section-title">
          {Icon && <Icon size={20} className="text-[var(--brand)]" />}
          {title}
        </h2>
        {action}
      </div>
      <div className="scrollbar-none -mx-4 flex snap-x gap-2 overflow-x-auto px-2 sm:-mx-3 sm:px-0 [&>*]:w-[42%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[190px]">
        {children}
      </div>
    </section>
  );
}
