import { useState } from "react";
import { Vinyl } from "./Decor";

/** Capa da música/playlist. Sem imagem, mostra a xícara do livro. */
export function Cover({
  src,
  alt,
  className = "",
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (src && failed !== src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(src)}
        className={`shrink-0 bg-[var(--surface-3)] object-cover ${className}`}
      />
    );
  }
  return (
    <div
      aria-label={alt}
      role="img"
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-[oklch(0.42_0.07_55)] to-[oklch(0.22_0.03_50)] ${className}`}
    >
      <Vinyl className="w-[78%]" />
    </div>
  );
}
