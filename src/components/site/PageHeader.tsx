import { type ReactNode } from "react";
import { useDominantColor } from "@/lib/color";
import { Cover } from "./Cover";
import { Vinyl } from "./Decor";

/** Cabeçalho estilo Spotify: capa grande e degradê com a cor da capa. */
export function PageHeader({
  kind,
  title,
  cover,
  meta,
  description,
  vinyl = false,
  spinning = false,
  children,
}: {
  kind: string;
  title: string;
  cover: string | null;
  meta?: ReactNode;
  description?: ReactNode;
  /** Mostra o disco de vinil saindo da capa (páginas de música). */
  vinyl?: boolean;
  spinning?: boolean;
  children?: ReactNode;
}) {
  const tint = useDominantColor(cover);
  return (
    <div style={{ background: `linear-gradient(180deg, ${tint} 0%, transparent 100%)` }}>
      <div
        className="px-4 pb-6 pt-8 sm:px-8 sm:pt-16"
        style={{ background: `linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.25) 100%)` }}
      >
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
          <div className={`relative shrink-0 ${vinyl ? "mr-16 sm:mr-20" : ""}`}>
            {vinyl && (
              <Vinyl
                label={cover}
                spinning={spinning}
                className="absolute inset-y-[4%] left-[30%] w-[92%]"
              />
            )}
            <Cover
              src={cover}
              alt={title}
              className="relative aspect-square w-56 rounded-md shadow-[0_8px_40px_rgba(0,0,0,0.6)] sm:w-60"
            />
          </div>
          <div className="w-full min-w-0 text-center sm:text-left">
            <p className="text-sm font-bold text-[var(--text)]">{kind}</p>
            <h1 className="mt-1 text-4xl font-extrabold leading-[1.05] tracking-tight text-[var(--text)] sm:text-6xl lg:text-7xl">
              {title}
            </h1>
            {description && <p className="mt-3 text-[var(--text)]/80">{description}</p>}
            {meta && <p className="mt-2 text-sm font-medium text-[var(--text)]/80">{meta}</p>}
          </div>
        </div>
      </div>
      {children && (
        <div className="bg-gradient-to-b from-black/20 to-transparent px-4 py-5 sm:px-8">{children}</div>
      )}
    </div>
  );
}
