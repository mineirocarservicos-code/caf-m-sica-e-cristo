import type { ReactNode } from "react";
import { CharArt, MEM_CHARS, type MemChar } from "@/lib/memoryChars";

export type MemItem = { id: string; name: string; art: (size: number) => ReactNode };
export type MemTheme = { id: string; title: string; emoji: string; desc: string; items: MemItem[] };

const HUES = [28, 140, 200, 340, 48, 262, 12, 170, 90, 310, 220, 70, 0, 120, 190];

function emojiItem(id: string, name: string, emoji: string, i: number): MemItem {
  const h = HUES[i % HUES.length]!;
  return {
    id,
    name,
    art: (size) => (
      <div
        className="flex h-full w-full items-center justify-center rounded-[inherit]"
        style={{ background: `linear-gradient(160deg, hsl(${h} 70% 90%), hsl(${h} 60% 74%))` }}
      >
        <span style={{ fontSize: size * 0.62, lineHeight: 1 }}>{emoji}</span>
      </div>
    ),
  };
}
const set = (prefix: string, list: [string, string][]): MemItem[] => list.map(([n, e], i) => emojiItem(`${prefix}${i}`, n, e, i));
const charItem = (c: MemChar): MemItem => ({ id: c.id, name: c.name, art: (size) => <CharArt c={c} size={size} /> });

const APOSTLES: MemChar[] = [
  { id: "ap-pedro", name: "Pedro", skin: "#d49b6f", hair: "#5a4636", robe: "#4f7aa0", beard: true, head: "none", symbol: "🔑" },
  { id: "ap-andre", name: "André", skin: "#dca880", hair: "#7a4a2a", robe: "#3f8a7a", beard: true, head: "none", symbol: "🎣" },
  { id: "ap-tiago", name: "Tiago", skin: "#cf9a6e", hair: "#2f2118", robe: "#9a4a3a", head: "none", symbol: "🐚" },
  { id: "ap-joao", name: "João", skin: "#e6bd9a", hair: "#8a5a32", robe: "#6a7fb8", head: "none", symbol: "🦅" },
  { id: "ap-filipe", name: "Filipe", skin: "#d9a67c", hair: "#3a2416", robe: "#b8863a", beard: true, head: "none", symbol: "🍞" },
  { id: "ap-bartolomeu", name: "Bartolomeu", skin: "#c98f63", hair: "#2a1d14", robe: "#6b8f4e", beard: true, head: "turban", headColor: "#efe3c8", symbol: "🌿" },
  { id: "ap-mateus", name: "Mateus", skin: "#e0b088", hair: "#4a3326", robe: "#8a5aa0", head: "none", symbol: "💰" },
  { id: "ap-tome", name: "Tomé", skin: "#d5a077", hair: "#2f2118", robe: "#3a6f8f", beard: true, head: "none", symbol: "✋" },
  { id: "ap-tiagomenor", name: "Tiago Menor", skin: "#dfae86", hair: "#6a4a32", robe: "#a8643a", head: "none", symbol: "📖" },
  { id: "ap-tadeu", name: "Tadeu", skin: "#e2b48b", hair: "#3b2a1f", robe: "#5a8a5a", head: "hood", headColor: "#7a6a4a", symbol: "✉️" },
  { id: "ap-simao", name: "Simão", skin: "#cf9a6e", hair: "#3a2416", robe: "#a23d4a", beard: true, head: "none", symbol: "🔥" },
  { id: "ap-judas", name: "Judas", skin: "#d9a074", hair: "#2a1d14", robe: "#5a5a6a", head: "none", symbol: "👛" },
];

export const MEM_THEMES: MemTheme[] = [
  { id: "personagens", title: "Personagens da Bíblia", emoji: "🧔", desc: "Noé, Davi, Ester e mais 12 heróis da fé", items: MEM_CHARS.map(charItem) },
  { id: "apostolos", title: "Os 12 apóstolos", emoji: "🙌", desc: "Os seguidores mais próximos de Jesus", items: APOSTLES.map(charItem) },
  {
    id: "arca", title: "Arca de Noé", emoji: "🚢", desc: "Os animais que entraram na arca",
    items: set("arca", [["Leão", "🦁"], ["Elefante", "🐘"], ["Girafa", "🦒"], ["Ovelha", "🐑"], ["Tartaruga", "🐢"], ["Zebra", "🦓"], ["Macaco", "🐒"], ["Jacaré", "🐊"], ["Pato", "🦆"], ["Porco", "🐖"], ["Coelho", "🐇"], ["Coruja", "🦉"], ["Esquilo", "🐿️"], ["Raposa", "🦊"], ["Urso", "🐻"]]),
  },
  {
    id: "milagres", title: "Milagres de Jesus", emoji: "✨", desc: "Sinais do poder e do amor de Jesus",
    items: set("mil", [["Água em vinho", "🍷"], ["Cinco pães", "🍞"], ["Andou no mar", "🌊"], ["Tempestade", "⛈️"], ["Cego vê", "👁️"], ["Paralítico", "🛏️"], ["Lázaro", "⚰️"], ["Pesca", "🐟"], ["Leproso", "✋"], ["Filha de Jairo", "👧"], ["Mulher curada", "🧵"], ["Moeda no peixe", "🪙"], ["Gadarenos", "🐷"], ["Surdo ouve", "👂"], ["Servo curado", "🛡️"]]),
  },
  {
    id: "criacao", title: "A Criação", emoji: "🌍", desc: "O que Deus criou em seis dias",
    items: set("cri", [["Luz", "✨"], ["Céu", "☁️"], ["Mares", "🌊"], ["Terra", "⛰️"], ["Plantas", "🌱"], ["Árvores", "🌳"], ["Sol", "☀️"], ["Lua", "🌙"], ["Estrelas", "⭐"], ["Peixes", "🐟"], ["Aves", "🐦"], ["Animais", "🦁"], ["Adão e Eva", "👫"], ["Jardim", "🍎"], ["Descanso", "🛌"]]),
  },
  {
    id: "simbolos", title: "Símbolos da fé", emoji: "✝️", desc: "Imagens que a Bíblia usa para falar de Deus",
    items: set("sim", [["Cruz", "✝️"], ["Bíblia", "📖"], ["Pomba", "🕊️"], ["Pão", "🍞"], ["Videira", "🍇"], ["Luz", "🕯️"], ["Âncora", "⚓"], ["Cordeiro", "🐑"], ["Chaves", "🔑"], ["Jarro", "🏺"], ["Arco-íris", "🌈"], ["Sarça", "🔥"], ["Trombeta", "🎺"], ["Lâmpada", "🪔"], ["Coroa", "👑"]]),
  },
];

// Cartas extras: completam a mesa quando o jogador pede mais pares do que o tema tem.
export const EXTRA_ITEMS: MemItem[] = set("ex", [["Harpa", "🎵"], ["Barco", "⛵"], ["Estrela", "🌟"], ["Palmeira", "🌴"], ["Coração", "❤️"], ["Montanha", "🏔️"], ["Oliveira", "🫒"], ["Camelo", "🐪"], ["Vela", "🕯️"], ["Sino", "🔔"], ["Pergaminho", "📜"], ["Trigo", "🌾"], ["Figo", "🥭"], ["Deserto", "🏜️"], ["Tenda", "⛺"], ["Cetro", "🔱"], ["Tambor", "🥁"], ["Rio", "🏞️"], ["Muralha", "🧱"], ["Peixe", "🐠"]]);
