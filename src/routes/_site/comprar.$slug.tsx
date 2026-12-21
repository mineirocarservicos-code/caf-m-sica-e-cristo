import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, BookOpen, Crown, Heart, Sparkles } from "lucide-react";
import { getBookBySlug, coverPath } from "@/lib/books";
import { fileUrl } from "@/lib/db";
import { safe, pageMeta } from "@/lib/ssr";
import { useAuth } from "@/lib/authContext";
import { BookMockup } from "@/components/site/BooksCarousel";

// Página de vendas de um livro: criada a partir do cadastro (título, subtítulo, descrição e link de compra).
export const Route = createFileRoute("/_site/comprar/$slug")({
  loader: async ({ params }) => {
    const book = await safe(getBookBySlug(params.slug));
    if (!book) throw notFound();
    return { book };
  },
  head: ({ loaderData }) => ({
    meta: pageMeta({
      title: `Compre o livro ${loaderData?.book.title ?? ""} | Café, Música e Cristo`,
      description: loaderData?.book.subtitle ?? "Conheça o livro e leve para casa.",
      image: loaderData ? fileUrl("covers", coverPath(loaderData.book)) : null,
      path: `/comprar/${loaderData?.book.slug ?? ""}`,
    }),
  }),
  component: VendasLivro,
  notFoundComponent: () => (
    <div className="px-6 py-20 text-center">
      <p className="text-xl font-extrabold">Livro não encontrado</p>
      <Link to="/livros" className="btn btn-primary mt-5 inline-flex">Ver a biblioteca</Link>
    </div>
  ),
});

function VendasLivro() {
  const { book } = Route.useLoaderData();
  const { needPro } = useAuth();
  const buy = book.buy_url || null;
  const paragraphs = (book.description ?? "").split(/\n+/).map((t) => t.trim()).filter(Boolean);
  const buyBtn =
    "mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#e4c49a] px-8 py-4 text-base font-black uppercase tracking-wide text-[#30251e] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#f0d3aa]";
  return (
    <div className="overflow-hidden bg-[#f5efe5] text-[#30251e]">
      <section className="relative isolate bg-[radial-gradient(ellipse_at_15%_10%,#76553b_0%,#39291f_48%,#211914_100%)] px-5 py-14 text-[#fff9ef] sm:px-8 sm:py-20">
        <div className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full border-[35px] border-white/5 sm:h-[28rem] sm:w-[28rem]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.1fr_.9fr]">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d8b98e]/40 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[.22em] text-[#e7c99f]">
              <Heart size={14} /> Café, Música e Cristo
            </p>
            <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">{book.title}</h1>
            {book.subtitle && <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-[#e7c99f] sm:text-3xl">{book.subtitle}</h2>}
            {paragraphs.slice(0, 2).map((t, i) => (
              <p key={i} className="mt-4 max-w-xl text-base leading-relaxed text-[#f3e8d9]/90 sm:text-lg">{t}</p>
            ))}
            <a href="#conheca" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#e4c49a] px-6 py-3.5 font-extrabold text-[#30251e] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#f0d3aa]">
              Conheça o livro <ArrowDown size={18} />
            </a>
          </div>
          <div className="relative mx-auto w-full max-w-[340px]">
            <div className="absolute inset-8 rounded-full bg-[#d9ad75]/20 blur-3xl" />
            <div className="relative mx-auto w-[78%] -rotate-3 transition-transform duration-500 hover:rotate-0">
              <BookMockup book={book} className="shadow-[22px_25px_35px_rgba(0,0,0,.45)]" />
            </div>
            <p className="mt-7 text-center text-xs font-semibold uppercase tracking-[.2em] text-[#e7c99f]/80">Uma leitura para o coração</p>
          </div>
        </div>
      </section>

      <section id="conheca" className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#9a7049]">Mais que páginas</p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl">Uma leitura para se aproximar de Jesus.</h2>
          </div>
          <div className="space-y-4 text-base leading-8 text-[#65564a]">
            {(paragraphs.length > 2 ? paragraphs.slice(2) : paragraphs.slice(0, 2)).map((t, i) => <p key={i}>{t}</p>)}
            {!paragraphs.length && <p>Um livro do projeto Café, Música e Cristo para ler com calma, refletir e levar a Palavra para o seu dia.</p>}
          </div>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
          {[
            { icon: BookOpen, t: "Leitura e reflexão", d: "Textos para acompanhar com calma, refletir e aprender mais sobre a Palavra." },
            { icon: Heart, t: "Feito com carinho", d: "Um livro do projeto Café, Música e Cristo, escrito para aproximar você de Jesus." },
            { icon: Crown, t: "Também no digital", d: "Leia aqui no portal, no celular, por apenas R$ 9,90 com a biblioteca completa." },
          ].map(({ icon: Icon, t, d }) => (
            <article key={t} className="rounded-2xl border border-[#e4d8c8] bg-white/70 p-6 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eadcc9] text-[#805b3d]"><Icon size={23} /></span>
              <h3 className="mt-5 text-lg font-extrabold">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-[#76685c]">{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8 sm:pb-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 rounded-3xl bg-[#30251e] p-7 text-[#fff9ef] shadow-xl sm:p-12 md:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#e4c49a]"><Sparkles size={15} /> Seu próximo momento de leitura</p>
            <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight sm:text-4xl">Leve este livro com você.</h2>
            {buy ? (
              <>
                <p className="mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base">O livro físico está disponível na loja. Ao clicar abaixo, você será direcionado à página de compra.</p>
                <a href={buy} target="_blank" rel="noopener noreferrer" className={buyBtn}>
                  Comprar agora <ArrowRight size={20} />
                </a>
                <p className="mt-3 text-xs text-white/50">Compra realizada diretamente na loja.</p>
              </>
            ) : (
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base">O livro físico chega em breve. Enquanto isso, você já pode ler no digital.</p>
            )}
            <button type="button" onClick={() => needPro("book-pro")} className="mt-4 block text-sm font-bold text-[#e4c49a] underline-offset-4 hover:underline">
              Ou leia no digital por R$ 9,90
            </button>
          </div>
          <div className="mx-auto w-36 rotate-3 sm:w-44"><BookMockup book={book} className="shadow-2xl" /></div>
        </div>
        <div className="mt-8 text-center">
          <Link to="/" className="text-sm font-semibold text-[#806044] underline-offset-4 hover:underline">Voltar ao portal Café, Música e Cristo</Link>
        </div>
      </section>
    </div>
  );
}
