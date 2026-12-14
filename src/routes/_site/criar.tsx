import { useState } from "react";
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

function Boasvindas({ onClose }: { onClose: () => void }) {
  return (
    <div className="theme-dark fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-5" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Boas-vindas ao Estúdio" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl ring-1 ring-[var(--stroke)]">
        <span className="text-5xl">☕</span>
        <h2 className="mt-3 text-xl font-extrabold">Olá, seja bem-vindo!</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-muted)]">
          Aqui você cria versículos, frases e letras de músicas personalizadas para postar nos seus status, stories, WhatsApp e Instagram. Fique à vontade, crie o quanto quiser. <b className="text-[var(--text)]">É de graça e sempre será.</b>
        </p>
        <button type="button" onClick={onClose} className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[var(--brand)] px-6 text-[15px] font-extrabold text-[var(--brand-ink)]">
          Começar a criar
        </button>
      </div>
    </div>
  );
}

function Criar() {
  const { ready } = useAuth();
  const [bemVindo, setBemVindo] = useState(true);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      {bemVindo && <Boasvindas onClose={() => setBemVindo(false)} />}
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
