import { createFileRoute, Link } from "@tanstack/react-router";
import { CoffeeCup } from "@/components/site/Decor";

const SECOES: Record<string, { titulo: string; texto: string }> = {
  devocional: {
    titulo: "Devocional",
    texto: "Um café com Deus todos os dias: uma palavra, uma música e um momento de oração.",
  },
  podcast: {
    titulo: "Podcast",
    texto: "Conversas e ministrações sobre as histórias por trás de cada canção.",
  },
  blog: {
    titulo: "Blog",
    texto: "Textos sobre fé, família e o amor de Jesus no dia a dia.",
  },
  loja: {
    titulo: "Loja",
    texto: "O livro Café, Música e Cristo, canecas e outros presentes.",
  },
};

export const Route = createFileRoute("/_site/em-breve/$secao")({
  head: () => ({ meta: [{ title: "Em breve — Café, Música e Cristo" }] }),
  component: EmBreve,
});

function EmBreve() {
  const { secao } = Route.useParams();
  const info = SECOES[secao] ?? { titulo: "Em breve", texto: "Estamos preparando esta página." };
  return (
    <div className="py-16 text-center">
      <CoffeeCup className="mx-auto h-20 w-20 text-[var(--coffee)]" />
      <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-[var(--accent-brown)]">
        Em breve
      </p>
      <h1 className="mt-1 font-hand text-5xl text-[var(--coffee)]">{info.titulo}</h1>
      <p className="mx-auto mt-3 max-w-md text-[var(--ink)]">{info.texto}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {Object.entries(SECOES).map(([key, s]) => (
          <Link
            key={key}
            to="/em-breve/$secao"
            params={{ secao: key }}
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm hover:bg-[var(--sand)]"
            activeProps={{ className: "bg-[var(--coffee)] text-[var(--cream)]" }}
          >
            {s.titulo}
          </Link>
        ))}
      </div>
      <Link to="/musicas" className="mt-8 inline-block font-semibold text-[var(--accent-brown)]">
        Enquanto isso, ouça as músicas →
      </Link>
    </div>
  );
}
