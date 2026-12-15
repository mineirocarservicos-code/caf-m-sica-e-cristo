import { BookOpen, Coffee, Headphones, Music2, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { LatinCross } from "./Decor";

export const PILLARS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Coffee,
    title: "A pausa",
    text: "O café é um convite para parar, respirar e ter um momento só seu, sem correria, a sós com Jesus.",
  },
  {
    icon: Music2,
    title: "As músicas",
    text: "Canções autorais que falam de Jesus, do Seu amor e de que Ele sara, cura e restaura, em linguagem simples.",
  },
  {
    icon: BookOpen,
    title: "O livro",
    text: "Cada capítulo nasce de uma música: a letra, a mensagem e a história por trás da canção.",
  },
  {
    icon: Headphones,
    title: "Ouça pelo QR Code",
    text: "Aponte a câmera do celular para o QR Code do capítulo e a música toca na hora.",
  },
];

export function PillarGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PILLARS.map((p) => (
        <div
          key={p.title}
          className="rounded-xl bg-[var(--surface-2)] p-5 transition hover:bg-[var(--surface-3)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
            <p.icon size={24} />
          </span>
          <h3 className="mt-4 text-lg font-bold text-[var(--text)]">{p.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{p.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Os três pilares do nome: Café, Música e Cristo. */
export const TRIAD: { icon: LucideIcon | ComponentType<{ size?: number; className?: string }>; title: string; text: string }[] = [
  {
    icon: Coffee,
    title: "Café",
    text: "Uma pausa no dia: um momento de tranquilidade e intimidade com Jesus, sem correria.",
  },
  {
    icon: Music2,
    title: "Música",
    text: "Adoração e louvor em canções autorais que falam do amor de Jesus, que sara, cura e restaura.",
  },
  {
    icon: LatinCross,
    title: "Cristo",
    text: "O centro de tudo. Cada música, cada história e cada página existem para levar até Ele.",
  },
];

export function TriadGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {TRIAD.map((p) => (
        <div key={p.title} className="rounded-xl bg-[var(--surface-3)]/60 p-5">
          <p.icon size={22} className="text-[var(--brand)]" />
          <h3 className="mt-3 text-base font-bold text-[var(--text)]">{p.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{p.text}</p>
        </div>
      ))}
    </div>
  );
}
