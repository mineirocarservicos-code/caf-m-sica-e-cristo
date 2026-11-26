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
