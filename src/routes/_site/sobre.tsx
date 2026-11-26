import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Heart, Music2, Play, QrCode, Smartphone } from "lucide-react";
import { PillarGrid } from "@/components/site/AboutBlocks";
import { BrushCross, CoffeeCup, MusicNote } from "@/components/site/Decor";

export const Route = createFileRoute("/_site/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre o projeto — Café, Música e Cristo" },
      {
        name: "description",
        content:
          "Um livro para ler, ouvir e se apaixonar por Jesus: músicas autorais, histórias reais e um convite para um café com Deus.",
      },
    ],
  }),
  component: Sobre,
});

const STEPS = [
  { icon: BookOpen, title: "Leia o capítulo", text: "A letra, a mensagem e a história por trás da canção." },
  { icon: Smartphone, title: "Aponte a câmera", text: "Use o celular no QR Code impresso no capítulo." },
  { icon: Play, title: "Ouça e adore", text: "A música abre aqui e toca na hora, com a letra na tela." },
];

function Sobre() {
  return (
    <div>
      {/* Topo */}
      <section className="relative overflow-hidden bg-[radial-gradient(120%_100%_at_50%_0%,oklch(0.45_0.08_60)_0%,oklch(0.25_0.03_50)_55%,transparent_100%)] px-4 pb-16 pt-14 text-center sm:px-8 sm:pt-20">
        <BrushCross className="pointer-events-none absolute left-1/2 top-0 h-full -translate-x-1/2 text-white/[0.06]" />
        <MusicNote className="pointer-events-none absolute left-[10%] top-[30%] h-14 text-white/15" />
        <MusicNote className="pointer-events-none absolute right-[12%] top-[55%] h-12 text-white/10" />
        <div className="relative mx-auto max-w-3xl">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--text)] text-[var(--coffee)] shadow-2xl">
            <CoffeeCup className="h-12 w-12" />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
            Sobre o projeto
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Café, Música e Cristo
          </h1>
          <p className="mt-5 text-xl text-[var(--text)]/90">
            Para ler, ouvir e se apaixonar...{" "}
            <span className="font-hand text-3xl text-[var(--brand)]">por Jesus.</span>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        {/* O que é */}
        <section className="grid gap-8 py-10 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">O que é</h2>
            <p className="mt-4 text-lg leading-relaxed text-[var(--text-muted)]">
              É um projeto para falar do amor de Jesus e levar o evangelho por meio de música e de
              histórias. Um livro que você lê e também escuta: cada capítulo nasce de uma música
              autoral, e junto dela vêm a mensagem e a história por trás da canção.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-2)] p-6">
            <Heart className="text-[var(--brand)]" size={28} />
            <p className="mt-3 text-xl font-bold leading-snug">
              "Um livro para ler, ouvir e se apaixonar por Jesus, onde cada capítulo une uma música,
              uma história e um convite para tomar um café com Deus."
            </p>
          </div>
        </section>

        {/* Pilares */}
        <section className="py-6">
          <h2 className="mb-6 text-3xl font-extrabold tracking-tight">Do que é feito</h2>
          <PillarGrid />
        </section>

        {/* O café */}
        <section className="mt-10 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,oklch(0.42_0.07_55),oklch(0.24_0.03_50))] p-8 sm:p-12">
          <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
            <CoffeeCup className="h-24 w-24 text-[var(--text)]" />
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Por que "café"?</h2>
              <p className="mt-3 text-lg leading-relaxed text-[var(--text)]/85">
                O café é um convite para uma pausa. É chamar você para um momento só seu, para parar,
                pensar, refletir, aprender e ouvir, sem correria, a sós com Deus.
              </p>
            </div>
          </div>
        </section>

        {/* As músicas e as histórias */}
        <section className="grid gap-4 py-12 md:grid-cols-2">
          <div className="rounded-2xl bg-[var(--surface-2)] p-6 sm:p-8">
            <Music2 className="text-[var(--brand)]" size={28} />
            <h3 className="mt-3 text-2xl font-bold">As músicas</h3>
            <p className="mt-2 leading-relaxed text-[var(--text-muted)]">
              São músicas originais que falam de Jesus, do Seu amor, de que Ele sara, cura e
              restaura. Cada uma é um jeito de anunciar o evangelho, em linguagem simples e popular,
              e de tocar o coração de quem ouve.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-2)] p-6 sm:p-8">
            <BookOpen className="text-[var(--brand)]" size={28} />
            <h3 className="mt-3 text-2xl font-bold">As histórias</h3>
            <p className="mt-2 leading-relaxed text-[var(--text-muted)]">
              Junto com as músicas vêm histórias: o testemunho de um encontro com Jesus e as
              experiências por trás de cada canção. Elas mostram o evangelho na vida real e ajudam o
              leitor a se reconhecer ali.
            </p>
          </div>
        </section>

        {/* Como funciona */}
        <section className="pb-6">
          <h2 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight">
            <QrCode className="text-[var(--brand)]" /> Como funciona o QR Code
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl bg-[var(--surface-2)] p-6">
                <span className="absolute right-5 top-4 text-5xl font-extrabold text-white/[0.06]">
                  {i + 1}
                </span>
                <s.icon className="text-[var(--brand)]" size={26} />
                <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-wrap justify-center gap-3 py-10">
          <Link
            to="/musicas"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-7 py-3.5 font-bold text-[var(--brand-ink)] transition hover:scale-[1.03]"
          >
            <Play size={18} fill="currentColor" /> Ouvir as músicas
          </Link>
          <Link
            to="/em-breve/$secao"
            params={{ secao: "loja" }}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-bold transition hover:border-white"
          >
            <BookOpen size={18} /> O livro (em breve)
          </Link>
        </div>
      </div>
    </div>
  );
}
