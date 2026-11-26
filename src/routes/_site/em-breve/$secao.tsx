import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Mic, Newspaper, ShoppingBag, type LucideIcon } from "lucide-react";

const SECOES: Record<string, { titulo: string; texto: string; icon: LucideIcon }> = {
  devocional: {
    titulo: "Devocional",
    texto: "Um café com Deus todos os dias: uma palavra, uma música e um momento de oração.",
    icon: BookOpen,
  },
  podcast: {
    titulo: "Podcast",
    texto: "Conversas e ministrações sobre as histórias por trás de cada canção.",
    icon: Mic,
  },
  blog: {
    titulo: "Blog",
    texto: "Textos sobre fé, família e o amor de Jesus no dia a dia.",
    icon: Newspaper,
  },
  loja: {
    titulo: "Loja",
    texto: "O livro Café, Música e Cristo, canecas e outros presentes.",
    icon: ShoppingBag,
  },
};

export const Route = createFileRoute("/_site/em-breve/$secao")({
  head: () => ({ meta: [{ title: "Em breve — Café, Música e Cristo" }] }),
  component: EmBreve,
});

function EmBreve() {
  const { secao } = Route.useParams();
  const info = SECOES[secao] ?? SECOES["devocional"]!;
  const Icon = info.icon;
  return (
    <div className="px-4 py-16 text-center sm:px-8">
      <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
        <Icon size={44} />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[var(--brand)]">Em breve</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{info.titulo}</h1>
      <p className="mx-auto mt-3 max-w-md text-[var(--text-muted)]">{info.texto}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {Object.entries(SECOES).map(([key, s]) => (
          <Link
            key={key}
            to="/em-breve/$secao"
            params={{ secao: key }}
            className="flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-3)]"
            activeProps={{ className: "!bg-[var(--text)] !text-[var(--bg)]" }}
          >
            <s.icon size={16} /> {s.titulo}
          </Link>
        ))}
      </div>
      <Link
        to="/musicas"
        className="mt-10 inline-block rounded-full bg-[var(--brand)] px-7 py-3 font-bold text-[var(--brand-ink)]"
      >
        Enquanto isso, ouça as músicas
      </Link>
    </div>
  );
}
