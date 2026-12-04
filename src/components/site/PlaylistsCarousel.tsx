import { Link } from "@tanstack/react-router";
import type { PlaylistCard } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { Cover } from "./Cover";
import { Marquee } from "./Marquee";

/** Playlists do site: capa, nome, estilo e quantidade de músicas. */
export function PlaylistsCarousel({ playlists }: { playlists: PlaylistCard[] }) {
  return (
    <Marquee
      itemWidth={140}
      items={playlists.map((p) => ({
        key: p.id,
        node: (
          <Link to="/p/$slug" params={{ slug: p.slug }} className="group block">
            <Cover
              src={fileUrl("covers", p.cover_path)}
              alt={p.title}
              className="aspect-square w-full rounded-xl shadow-[0_14px_26px_-10px_rgba(0,0,0,.7)]"
            />
            <p className="mt-2 line-clamp-1 text-sm font-bold leading-tight">{p.title}</p>
            {p.description && <p className="line-clamp-1 text-xs text-[var(--text-muted)]">{p.description}</p>}
            <p className="text-xs font-semibold text-[var(--brand)]">
              {p.count === 1 ? "1 música" : `${p.count} músicas`}
            </p>
          </Link>
        ),
      }))}
    />
  );
}
