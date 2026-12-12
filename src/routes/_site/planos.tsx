import { createFileRoute } from "@tanstack/react-router";
import { PlansView } from "@/components/site/AuthModals";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/planos")({
  head: () => ({
    meta: pageMeta({
      title: "Planos",
      description: "A conta é grátis e sempre será. A biblioteca completa, com todos os livros e arquivos de colorir e atividades, custa R$ 9,90.",
      path: "/planos",
    }),
  }),
  component: Planos,
});

function Planos() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <p className="kicker">Planos</p>
      <h1 className="page-title">Grátis, e sempre será</h1>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Ouvir as músicas e a Palavra é livre para todos. Só a biblioteca completa é paga: leia todos os livros e baixe todos os arquivos de colorir e atividades por apenas R$ 9,90.
      </p>
      <div className="mt-8">
        <PlansView />
      </div>
    </div>
  );
}
