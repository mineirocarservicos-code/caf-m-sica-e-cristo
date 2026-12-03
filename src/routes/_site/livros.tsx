import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, BookOpenText, Crown, Lock } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { coverPath, listBooks } from "@/lib/books";
import { fileUrl } from "@/lib/db";
import { pageMeta, safe } from "@/lib/ssr";
import { ErrorState } from "@/components/site/States";

export const Route = createFileRoute("/_site/livros")({
  loader: async () => ({ books: await safe(listBooks()) }),
  head: () => ({
    meta: pageMeta({
      title: "Biblioteca",
      description: "Folheie o livro Café, Música e Cristo aqui no site, página por página.",
      path: "/livros",
    }),
  }),
  component: Livros,
});

function Livros() {
  const initial = Route.useLoaderData();
  const { session, plan } = useAuth();
  const q = useQuery({ queryKey: ["books"], queryFn: () => listBooks(), initialData: initial.books ?? undefined });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8">
      <p className="kicker">Livros</p>
      <h1 className="page-title">Nossa biblioteca</h1>
      <p className="mt-2 max-w-xl text-[var(--text-muted)]">
        Pegue seu café e folheie o livro página por página, como se estivesse com ele nas mãos.
      </p>

      {q.isError ? (
        <ErrorState onRetry={() => void q.refetch()} />
      ) : q.isLoading ? (
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
          {[0, 1].map((i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : !q.data?.length ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center text-[var(--text-muted)]">
          <BookOpen size={40} className="text-[var(--brand)]" />
          <p>Em breve o livro estará disponível para folhear aqui.</p>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {q.data.map((b) => {
            const cover = fileUrl("covers", coverPath(b));
            return (
              <li key={b.id}>
                <Link to="/ler/$slug" params={{ slug: b.slug }} className="group block">
                  <div className="relative mx-auto w-[88%] [perspective:900px]">
                    <div className="relative aspect-[148/210] overflow-hidden rounded-[2px_6px_6px_2px] bg-[var(--surface-2)] shadow-[0_22px_40px_-12px_rgba(0,0,0,.7),6px_0_0_-2px_#e9e2d6,9px_2px_0_-3px_#d8cfc0] transition duration-500 [transform:rotateY(-14deg)] group-hover:[transform:rotateY(-4deg)]">
                      {cover ? (
                        <img src={cover} alt={b.title} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center">
                          <BookOpen size={36} className="text-[var(--brand)]" />
                        </span>
                      )}
                      <span className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/40 via-white/10 to-transparent" />
                    </div>
                  </div>
                  <p className="mt-5 font-bold leading-tight">{b.title}</p>
                  {b.subtitle && <p className="mt-0.5 text-sm text-[var(--text-muted)]">{b.subtitle}</p>}
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)]">
                    {b.access === "pro" && plan !== "pro" ? (
                      <>
                        <Crown size={16} /> Livro do plano Pro
                      </>
                    ) : !session ? (
                      <>
                        <Lock size={16} /> Entre para ler
                      </>
                    ) : (
                      <>
                        <BookOpenText size={16} /> Folhear o livro
                      </>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
