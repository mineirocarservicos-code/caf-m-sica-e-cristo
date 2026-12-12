import { createFileRoute } from "@tanstack/react-router";
import { Crown, Image as ImageIcon, Music2, Quote, Share2, Sparkles } from "lucide-react";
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
  const { plan, needPro, ready } = useAuth();
  const isPro = plan === "pro";
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <p className="kicker">Estúdio</p>
      <h1 className="page-title">Criar vídeos</h1>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Faça vídeos curtos com versículos, frases e músicas para espalhar a Palavra nas suas redes. É tudo feito no seu celular, rápido e sem complicação.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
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

      {!ready ? null : isPro ? (
        <div className="theme-dark mt-6 rounded-3xl bg-[var(--bg)] p-3 text-[var(--text)] sm:p-5">
          <StudioApp />
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-[var(--brand)]/40 bg-[var(--surface-2)] p-5 text-center">
          <Crown size={28} className="mx-auto text-[var(--brand)]" />
          <p className="mt-2 text-lg font-extrabold text-[var(--text)]">Exclusivo para quem é Pro</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--text-muted)]">
            Seja Pro por R$ 9,90 a cada 30 dias e crie quantos vídeos quiser.
          </p>
          <button
            type="button"
            onClick={() => needPro("studio")}
            className="mt-4 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 text-sm font-extrabold text-[var(--brand-ink)]"
          >
            <ImageIcon size={17} /> Quero ser Pro
          </button>
        </div>
      )}
    </div>
  );
}
