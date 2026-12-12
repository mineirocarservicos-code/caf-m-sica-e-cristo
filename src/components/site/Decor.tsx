/** Desenhos no estilo do livro: xícara a traço, cruz em pincelada e nota musical. */

export function CoffeeCup({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 110" fill="none" className={className} aria-hidden="true">
      <path
        d="M58 8c-6 8 6 12 0 22M70 4c-7 10 7 14 0 26M46 14c-4 6 4 9 0 16"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M18 46h76c0 28-14 52-38 52S18 74 18 46Z"
        fill="var(--cream)"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <ellipse cx="56" cy="46" rx="38" ry="7" fill="currentColor" />
      <path
        d="M92 56c14-4 22 4 18 14-4 10-16 12-24 8"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrushCross({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 420" className={className} aria-hidden="true">
      <path
        d="M152 8c-6 30-4 70-8 110-3 40-1 80-6 130-4 50-10 100-12 160l26-2c2-60 8-110 10-160 3-50 1-90 4-130 3-40 6-75 8-106Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M14 128c40-10 90-6 140-8 46-2 90-4 134 6l-2 22c-44-8-88-6-134-4-48 2-96 0-136 6Z"
        fill="currentColor"
        opacity="0.9"
      />
    </svg>
  );
}

export function MusicNote({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 60" fill="none" className={className} aria-hidden="true">
      <path d="M26 4v40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M26 4c8 6 12 12 8 22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse
        cx="16"
        cy="46"
        rx="11"
        ry="7.5"
        transform="rotate(-18 16 46)"
        stroke="currentColor"
        strokeWidth="2.5"
      />
    </svg>
  );
}

/** Disco de vinil (com selo no centro: imagem ou xícara). */
export function Vinyl({
  label,
  spinning = false,
  className = "",
}: {
  label?: string | null;
  spinning?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} aspect-square ${className}`}
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.6)] ${spinning ? "animate-[spin_6s_linear_infinite]" : ""}`}
        style={{
          background:
            "repeating-radial-gradient(circle at 50% 50%, #111 0px, #111 2px, #1c1c1c 3px, #111 4px), radial-gradient(circle, #222 0%, #050505 100%)",
        }}
      >
        {/* reflexo */}
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0deg,rgba(255,255,255,0.12)_40deg,transparent_80deg,transparent_180deg,rgba(255,255,255,0.08)_220deg,transparent_260deg)]" />
        {/* selo */}
        <div className="absolute left-1/2 top-1/2 flex h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
          {label ? (
            <img src={label} alt="" className="h-full w-full object-cover" />
          ) : (
            <CoffeeCup className="h-[60%] w-[60%]" />
          )}
          <span className="absolute h-[12%] w-[12%] rounded-full bg-[var(--bg)]" />
        </div>
      </div>
    </div>
  );
}

/** Barras de som animadas (onda/equalizador decorativo). */
export function SoundBars({
  bars = 32,
  className = "",
  animated = true,
}: {
  bars?: number;
  className?: string;
  animated?: boolean;
}) {
  return (
    <div className={`flex items-end gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => {
        const h = 25 + Math.round(70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
        return (
          <span
            key={i}
            className={`flex-1 rounded-full bg-current ${animated ? "soundbar" : ""}`}
            style={{ height: `${h}%`, animationDelay: `${-(i % 7) * 0.18}s` }}
          />
        );
      })}
    </div>
  );
}

/**
 * Ícone de "curtir" do site: xícara de café com um coraçãozinho em cima.
 * Vazia (só contorno) ou cheia (colorida) quando a pessoa já ofereceu o café.
 */
export function CoffeeHeart({
  filled = false,
  size = 24,
  className = "",
}: {
  filled?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* coraçãozinho saindo da xícara */}
      <path
        d="M10.5 2.6c-.9-.9-2.4-.8-3 .3-.5.9-.2 1.9.5 2.6L10.5 8l2.5-2.5c.7-.7 1-1.7.5-2.6-.6-1.1-2.1-1.2-3-.3Z"
        fill={filled ? "currentColor" : "none"}
      />
      {/* xícara */}
      <path
        d="M3.5 10.5h14v4.5a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-4.5Z"
        fill={filled ? "currentColor" : "none"}
      />
      {/* alça */}
      <path d="M17.5 12h1.25a2.25 2.25 0 0 1 0 4.5H17" />
      {/* café dentro (aparece quando vazia) */}
      {!filled && <path d="M6 13.2h9" opacity={0.55} />}
    </svg>
  );
}

/** Cruz (símbolo de Cristo), no mesmo traço dos ícones do site. */
export function LatinCross({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2v20M6 8h12" />
    </svg>
  );
}

/** Marca do projeto: fones de ouvido, xícara de café e livro aberto. */
export function BrandMark({ className = "", mono = false }: { className?: string; mono?: boolean }) {
  const gold = mono ? "currentColor" : "#e0a94a";
  const cream = mono ? "currentColor" : "#f2e3c4";
  const green = mono ? "currentColor" : "#8aa83a";
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <path d="M22 66V58a38 38 0 0 1 76 0v8" stroke={gold} strokeWidth="6" strokeLinecap="round" />
      <rect x="14" y="58" width="12" height="26" rx="6" fill={green} />
      <rect x="94" y="58" width="12" height="26" rx="6" fill={green} />
      <path d="M52 30c-4-5 4-8 0-13M62 30c-4-5 4-8 0-13" stroke={gold} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M40 40h40v18a20 20 0 0 1-40 0V40Z" fill={cream} />
      <path d="M80 44h6a8 8 0 0 1 0 16h-7" stroke={cream} strokeWidth="5" strokeLinecap="round" />
      <path d="M14 82c14-5 30-3 46 6 16-9 32-11 46-6v12c-14-4-30-2-46 7-16-9-32-11-46-7V82Z" fill={gold} />
      <path d="M16 100c14-3 30 0 44 8 14-8 30-11 44-8" stroke={green} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
