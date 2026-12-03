import { createFileRoute } from "@tanstack/react-router";
import { PlansView } from "@/components/site/AuthModals";
import { pageMeta } from "@/lib/ssr";

export const Route = createFileRoute("/_site/planos")({
  head: () => ({
    meta: pageMeta({
      title: "Planos",
      description: "Conta grátis e plano Pro do Café, Música e Cristo: veja o que cada um libera.",
      path: "/planos",
    }),
  }),
  component: Planos,
});

function Planos() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <p className="kicker">Planos</p>
      <h1 className="page-title">Escolha como quer tomar seu café</h1>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Ouvir as músicas e a Palavra é livre para todos. A conta grátis e o plano Pro liberam mais.
      </p>
      <div className="mt-8">
        <PlansView />
      </div>
    </div>
  );
}
