import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, BookOpen, Headphones, Heart, Music2, Sparkles } from "lucide-react";
import { listLatestBooks, listSections } from "@/lib/books";
import { safe } from "@/lib/ssr";
import { BookMockup } from "@/components/site/BooksCarousel";
import { pageMeta } from "@/lib/ssr";

const BUY_URL = "https://loja.uiclap.com/titulo/ua238901";

export const Route = createFileRoute("/_site/livro")({
  loader: async () => {
    const [books, sections] = await Promise.all([safe(listLatestBooks(10)), safe(listSections())]);
    const list = books ?? [];
    const libraryId = sections?.find((s) => s.slug === "biblioteca")?.id;
    const mainBook = [...list].reverse().find((b) => !libraryId || b.section_id === libraryId) ?? list[list.length - 1] ?? null;
    return { mainBook };
  },
  head: () => ({
    meta: pageMeta({
      title: "Compre o livro | Café, Música e Cristo",
      description:
        "Conheça Café, Música e Cristo: uma história real de fé, reflexões, músicas autorais e o testemunho de um encontro com Jesus.",
      path: "/livro",
    }),
  }),
  component: ComprarLivro,
});

function ComprarLivro() {
  const { mainBook } = Route.useLoaderData();
  return (
    <div className="overflow-hidden bg-[#f5efe5] text-[#30251e]">
      <section className="relative isolate bg-[radial-gradient(ellipse_at_15%_10%,#76553b_0%,#39291f_48%,#211914_100%)] px-5 py-14 text-[#fff9ef] sm:px-8 sm:py-20">
        <div className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full border-[35px] border-white/5 sm:h-[28rem] sm:w-[28rem]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.1fr_.9fr]">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d8b98e]/40 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[.22em] text-[#e7c99f]">
              <Heart size={14} /> Uma história de fé, música e entrega
            </p>
            <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
              Eu não sou escritor. Não sou cantor.
              <span className="mt-2 block text-[#e7c99f]">Eu só senti que precisava começar.</span>
            </h1>
            <div className="mt-7 max-w-xl">
              <h2 className="font-serif text-2xl font-bold leading-tight text-[#e7c99f] sm:text-3xl">
                Canções que nasceram de um encontro. Histórias que merecem ser contadas.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#f3e8d9]/90 sm:text-lg">
                Depois do meu encontro com Jesus e do chamado que recebi, algumas canções começaram a nascer. E, junto com elas, vieram histórias, experiências e acontecimentos que marcaram profundamente minha caminhada com Deus.
              </p>
              <p className="mt-3 text-base leading-relaxed text-[#f3e8d9]/90 sm:text-lg">
                Cada música carrega um pedaço dessa trajetória. Neste livro, compartilho não apenas as canções, mas também as histórias por trás delas: o que aconteceu, o que vivi e como Deus foi conduzindo cada passo dessa jornada.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#f3e8d9]/70 sm:text-base">
                <strong className="text-white">Café, Música e Cristo</strong> é um convite para conhecer a história que existe por trás de cada canção.
              </p>
            </div>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#f3e8d9]/70 sm:text-base">
              Deus não quer que a gente saiba fazer tudo. Ele quer que estejamos disponíveis para Ele.
            </p>
            <a href="#conheca" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#e4c49a] px-6 py-3.5 font-extrabold text-[#30251e] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#f0d7b4]">
              Conheça o livro <ArrowDown size={18} />
            </a>
          </div>
          <div className="relative mx-auto w-full max-w-[340px]">
            <div className="absolute inset-8 rounded-full bg-[#d9ad75]/20 blur-3xl" />
            {mainBook ? (
              <div className="relative mx-auto w-[78%] -rotate-3 transition-transform duration-500 hover:rotate-0">
                <BookMockup book={mainBook} className="shadow-[22px_25px_35px_rgba(0,0,0,.45)]" />
              </div>
            ) : (
              <div className="rounded-2xl border border-white/20 p-6 text-center text-sm text-white/70">Livro indisponível no momento.</div>
            )}
            <p className="mt-7 text-center text-xs font-semibold uppercase tracking-[.2em] text-[#e7c99f]/80">Uma leitura para o coração</p>
          </div>
        </div>
      </section>

      <section id="conheca" className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.22em] text-[#9a7049]">Mais que páginas</p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl">Uma experiência para ler, ouvir e se aproximar de Jesus.</h2>
          </div>
          <p className="text-base leading-8 text-[#65564a]">
            Este livro reúne palavras, reflexões e músicas autorais em uma experiência que vai além da leitura. Cada parte carrega um pouco da caminhada, das perguntas e da fé que deram origem ao projeto Café, Música e Cristo.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-[#e4d8c8] bg-white/70 p-6 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eadcc9] text-[#805b3d]"><BookOpen size={23} /></span>
            <h3 className="mt-5 text-lg font-extrabold">Leitura e reflexão</h3>
            <p className="mt-2 text-sm leading-6 text-[#76685c]">Textos para acompanhar com calma, refletir e aprender mais sobre a Palavra.</p>
          </article>
          <article className="rounded-2xl border border-[#e4d8c8] bg-white/70 p-6 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eadcc9] text-[#805b3d]"><Headphones size={23} /></span>
            <h3 className="mt-5 text-lg font-extrabold">Músicas autorais</h3>
            <p className="mt-2 text-sm leading-6 text-[#76685c]">Canções ligadas ao projeto, que você também poderá ouvir aqui no portal.</p>
          </article>
          <article className="rounded-2xl border border-[#e4d8c8] bg-white/70 p-6 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eadcc9] text-[#805b3d]"><Heart size={23} /></span>
            <h3 className="mt-5 text-lg font-extrabold">Um testemunho real</h3>
            <p className="mt-2 text-sm leading-6 text-[#76685c]">O relato e como foi o meu encontro real com Jesus — contado com sinceridade.</p>
          </article>
        </div>
      </section>

      <section className="bg-[#e9dfd1] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#d8c4aa] text-[#725237]"><Music2 size={26} /></span>
          <p className="mt-5 text-xs font-extrabold uppercase tracking-[.22em] text-[#9a7049]">A origem do projeto</p>
          <h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">Tudo começou quando Jesus me encontrou.</h2>
          <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-[#65564a]">
            Recentemente, Jesus me encontrou. E, junto com tudo de novo que Ele começou a fazer em minha vida, nasceu também um projeto: Café, Música e Cristo. Confesso que não sei muito bem onde tudo isso vai dar. Não sei exatamente o que vou fazer daqui para frente. Não sei se estou fazendo tudo certo, não sei escrever tão bem, não sou cantor… Mas, de alguma forma, senti que precisava começar.
          </p>
          <p className="mt-6 font-serif text-xl font-bold italic text-[#765638]">“E se Deus pode usar o pouco que temos, que a nossa resposta seja: estou disponível.”</p>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 rounded-3xl bg-[#30251e] p-7 text-[#fff9ef] shadow-xl sm:p-12 md:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#e4c49a]"><Sparkles size={15} /> Seu próximo momento de leitura</p>
            <h2 className="mt-4 max-w-xl font-serif text-3xl font-bold leading-tight sm:text-4xl">Leve essa história com você.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base">O livro físico está disponível na UICLAP. Ao clicar abaixo, você será direcionado à página de compra.</p>
            <a href={BUY_URL} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#e4c49a] px-8 py-4 text-base font-black uppercase tracking-wide text-[#30251e] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#f0d7b4]">
              Comprar agora <ArrowRight size={20} />
            </a>
            <p className="mt-3 text-xs text-white/50">Compra realizada diretamente na loja UICLAP.</p>
          </div>
          <div className="mx-auto w-36 rotate-3 sm:w-44">{mainBook && <BookMockup book={mainBook} className="shadow-2xl" />}</div>
        </div>
        <div className="mt-8 text-center">
          <Link to="/" className="text-sm font-semibold text-[#806044] underline-offset-4 hover:underline">Voltar ao portal Café, Música e Cristo</Link>
        </div>
      </section>
    </div>
  );
}
