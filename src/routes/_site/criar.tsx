import { createFileRoute } from "@tanstack/react-router";
import { Music2, Quote, Share2, Sparkles } from "lucide-react";
import { StudioApp } from "@/routes/admin/estudio";
import { useAuth } from "@/lib/authContext";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/criar")({
  head: () => ({
    meta: pageMeta({
      title: "Criar vídeos",
      description: "Crie vídeos com versículos, frases e trechos de música para postar no Instagram, no WhatsApp e no Status.",
      path: "/criar",
    }),
  }),
  component: Criar,
});

const WHAT = [
  { icon: Sparkles, t: "Versículo", d: "Escolha um versículo e ganhe um vídeo pronto, com música de fundo se quiser." },
  { icon: Quote, t: "Frase", d: "Escreva a sua frase e transforme em vídeo bonito para compartilhar." },
  { icon: Music2, t: "Trecho de música", d: "Escolha a música e a frase onde ela começa. A letra passa no vídeo." },
  { icon: Share2, t: "Compartilhar", d: "Envie direto para o Instagram, WhatsApp e Status, ou baixe no aparelho." },
];

function Criar() {
  const { ready } = useAuth();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <p className="kicker">Estúdio</p>
      <h1 className="page-title">Crie vídeos e versículos</h1>
      {!ready ? null : (
        <div className="theme-dark mt-4 rounded-3xl bg-[var(--bg)] p-3 text-[var(--text)] sm:p-5">
          <StudioApp />
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-lg font-extrabold">Como funciona</h2>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Faça vídeos e imagens com versículos, frases e músicas para espalhar a Palavra nas suas redes. É tudo feito no seu celular, rápido e sem complicação.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {WHAT.map((w) => (
          <div key={w.t} className="flex gap-3 rounded-2xl bg-[var(--surface-2)] p-4">
            <w.icon size={20} className="mt-0.5 shrink-0 text-[var(--brand)]" />
            <div>
              <p className="font-bold text-[var(--text)]">{w.t}</p>
              <p className="text-sm text-[var(--text-muted)]">{w.d}</p>
            </div>
          </div>
        ))}
      </div>

      </section>
    </div>
  );
}
