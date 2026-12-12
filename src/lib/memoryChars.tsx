// Personagens bíblicos do jogo da memória: desenhos simples feitos em SVG (ilustração própria do projeto).
export type MemChar = {
  id: string;
  name: string;
  skin: string;
  hair: string;
  robe: string;
  beard?: boolean;
  head?: "turban" | "crown" | "veil" | "hood" | "none";
  headColor?: string;
  symbol: string;
};

export const MEM_CHARS: MemChar[] = [
  { id: "noe", name: "Noé", skin: "#e2b48b", hair: "#d9d6d0", robe: "#6b8f4e", beard: true, head: "none", symbol: "🚢" },
  { id: "davi", name: "Davi", skin: "#e8b995", hair: "#a24a1f", robe: "#b8553a", head: "none", symbol: "🪨" },
  { id: "moises", name: "Moisés", skin: "#d9a67c", hair: "#c9c4bb", robe: "#7a5a9a", beard: true, head: "none", symbol: "📜" },
  { id: "daniel", name: "Daniel", skin: "#c98f63", hair: "#2f2118", robe: "#2f6f8f", head: "none", symbol: "🦁" },
  { id: "jonas", name: "Jonas", skin: "#e0b088", hair: "#4a3326", robe: "#3f7c85", head: "none", symbol: "🐋" },
  { id: "ester", name: "Ester", skin: "#e8bd9a", hair: "#2b1b14", robe: "#a23d6a", head: "crown", headColor: "#e0a94a", symbol: "👑" },
  { id: "sansao", name: "Sansão", skin: "#d9a074", hair: "#3a2416", robe: "#8a5a2b", head: "none", symbol: "💪" },
  { id: "abraao", name: "Abraão", skin: "#d6a37a", hair: "#e0ddd6", robe: "#c79a4e", beard: true, head: "turban", headColor: "#f1e7d0", symbol: "⭐" },
  { id: "maria", name: "Maria", skin: "#e6bd9a", hair: "#3a2a20", robe: "#3a6fb0", head: "veil", headColor: "#e9eef7", symbol: "🕊️" },
  { id: "pedro", name: "Pedro", skin: "#d49b6f", hair: "#5a4636", robe: "#4f7aa0", beard: true, head: "none", symbol: "🔑" },
  { id: "paulo", name: "Paulo", skin: "#dfae86", hair: "#5b4a3d", robe: "#7d5a3c", beard: true, head: "none", symbol: "✉️" },
  { id: "jose", name: "José", skin: "#d5a077", hair: "#2f2118", robe: "#d4733a", head: "none", symbol: "🧥" },
  { id: "elias", name: "Elias", skin: "#cf9a6e", hair: "#6a4a32", robe: "#8a6b3f", beard: true, head: "hood", headColor: "#6b4f2e", symbol: "🔥" },
  { id: "rute", name: "Rute", skin: "#e4b995", hair: "#3b2a1f", robe: "#6f9a57", head: "veil", headColor: "#e8d9b8", symbol: "🌾" },
  { id: "zaqueu", name: "Zaqueu", skin: "#dca880", hair: "#4a3326", robe: "#9a7a2c", head: "none", symbol: "🌳" },
];

export function CharArt({ c, size = 64 }: { c: MemChar; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" data-size={size} aria-hidden="true">
      <defs>
        <radialGradient id={`bg-${c.id}`} cx="50%" cy="30%" r="80%"><stop offset="0" stopColor="#fff8e6" /><stop offset="1" stopColor="#e9d9b6" /></radialGradient>
        <radialGradient id={`sk-${c.id}`} cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></radialGradient>
        <linearGradient id={`rb-${c.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#000" stopOpacity=".25" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#bg-${c.id})`} />
      <ellipse cx="50" cy="96" rx="34" ry="6" fill="rgba(0,0,0,.18)" />
      {/* corpo */}
      <path d="M14 100c0-22 14-34 36-34s36 12 36 34Z" fill={c.robe} />
      <path d="M14 100c0-22 14-34 36-34s36 12 36 34Z" fill={`url(#rb-${c.id})`} />
      <path d="M38 66c4 8 20 8 24 0" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="3" strokeLinecap="round" />
      {/* cabelo atrás */}
      <ellipse cx="50" cy="38" rx="21" ry="21" fill={c.hair} />
      {/* barba */}
      {c.beard && <path d="M31 42c0 20 9 28 19 28s19-8 19-28c-6 8-12 10-19 10s-13-2-19-10Z" fill={c.hair} />}
      {/* rosto */}
      <ellipse cx="50" cy="42" rx="16" ry="18" fill={c.skin} />
      <ellipse cx="50" cy="42" rx="16" ry="18" fill={`url(#sk-${c.id})`} />
      <ellipse cx="41" cy="50" rx="3.2" ry="2" fill="#e9806a" opacity=".35" />
      <ellipse cx="59" cy="50" rx="3.2" ry="2" fill="#e9806a" opacity=".35" />
      {c.beard && <path d="M36 52c4 8 9 10 14 10s10-2 14-10c-5 3-9 4-14 4s-9-1-14-4Z" fill={c.hair} />}
      {/* franja */}
      <path d="M34 36c4-12 28-12 32 0-8-5-24-5-32 0Z" fill={c.hair} />
      {/* olhos e sorriso */}
      <circle cx="43.5" cy="43" r="2" fill="#2a1d14" />
      <circle cx="56.5" cy="43" r="2" fill="#2a1d14" />
      {!c.beard && <path d="M44 52c4 4 8 4 12 0" fill="none" stroke="#7a3b2a" strokeWidth="2" strokeLinecap="round" />}
      {/* acessórios */}
      {c.head === "crown" && <path d="M33 26l6 8 5-10 6 10 5-10 6 8 4-6v12H33Z" fill={c.headColor} />}
      {c.head === "turban" && <path d="M30 32c0-12 40-12 40 0-6-4-34-4-40 0Z M32 28c4-12 32-12 36 0Z" fill={c.headColor} />}
      {c.head === "veil" && <path d="M28 64c-8-34 8-46 22-46s30 12 22 46c-4-18-10-24-22-24s-18 6-22 24Z" fill={c.headColor} opacity=".96" />}
      {c.head === "hood" && <path d="M30 64c-10-34 4-48 20-48s30 14 20 48c-2-16-8-22-20-22s-18 6-20 22Z" fill={c.headColor} />}
      {(c.head === "veil" || c.head === "hood") && <ellipse cx="50" cy="44" rx="14" ry="16" fill={c.skin} />}
      {(c.head === "veil" || c.head === "hood") && (
        <g>
          <circle cx="43.5" cy="43" r="2" fill="#2a1d14" />
          <circle cx="56.5" cy="43" r="2" fill="#2a1d14" />
          {c.beard ? null : <path d="M44 52c4 4 8 4 12 0" fill="none" stroke="#7a3b2a" strokeWidth="2" strokeLinecap="round" />}
        </g>
      )}
      {/* símbolo */}
      <circle cx="80" cy="80" r="15" fill="#fff8ea" stroke="rgba(0,0,0,.15)" />
      <text x="80" y="87" textAnchor="middle" fontSize="19">{c.symbol}</text>
    </svg>
  );
}
