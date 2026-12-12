import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Camera, ChevronDown, Headphones, Play } from "lucide-react";
import { useSiteSettings } from "@/lib/content";
import { pageMeta } from "@/lib/ssr";
import { TriadGrid } from "@/components/site/AboutBlocks";
import { PushToggle } from "@/components/PushNotifications";
import { ShareButton } from "@/components/site/ShareSheet";

export const Route = createFileRoute("/_site/sobre")({
  head: () => ({
    meta: pageMeta({
      title: "Sobre o projeto",
      description:
        "O que é o Café, Música e Cristo: um livro para ler, ouvir e se apaixonar por Jesus, com músicas autorais e histórias que mostram o evangelho na vida real.",
      path: "/sobre",
    }),
  }),
  component: Sobre,
});

const STEPS = [
  { icon: BookOpen, title: "Leia o capítulo", text: "A letra, a mensagem e a história por trás da canção." },
  { icon: Camera, title: "Aponte a câmera", text: "Use a câmera do celular no QR Code impresso no capítulo." },
  { icon: Play, title: "Ouça e adore", text: "A música abre aqui no site e toca na hora, com a letra na tela." },
];

/** Pergunta que abre com um toque (a página fica curta e organizada). */
function Block({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <details open={n <= 2} className="group border-b border-[var(--stroke)]">
      <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
        <span className="kicker w-6 shrink-0">{String(n).padStart(2, "0")}</span>
        <h2 className="flex-1 text-lg font-extrabold leading-snug tracking-tight sm:text-xl">{title}</h2>
        <ChevronDown size={20} className="shrink-0 text-[var(--text-muted)] transition group-open:rotate-180" />
      </summary>
      <div className="space-y-4 pb-7 pl-10 text-[15px] leading-relaxed text-[var(--text)]/85 sm:text-base">{children}</div>
    </details>
  );
}

function Sobre() {
  const settings = useSiteSettings();
  const socials = [
    { url: settings.instagram, label: "Instagram" },
    { url: settings.youtube, label: "YouTube" },
    { url: settings.spotify, label: "Spotify" },
    { url: settings.whatsapp, label: "WhatsApp" },
  ].filter((s) => s.url);

  return (
    <div>
      <header className="bg-[linear-gradient(180deg,var(--surface-2)_0%,transparent_100%)] px-4 pb-8 pt-10 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-3xl">
          <p className="kicker">Sobre o projeto</p>
          <h1 className="page-title mt-2">Café, Música e Cristo</h1>
          <p className="mt-3 text-lg font-semibold text-[var(--text)]/90 sm:text-xl">
            Para ler, ouvir e se apaixonar... <span className="font-hand text-2xl text-[var(--brand)]">por Jesus.</span>
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 sm:px-8">
        <Block n={1} title="O que é o Café, Música e Cristo?">
          <p>
            É um projeto que leva o amor de Jesus por meio de música e de histórias. No centro dele está um livro que você
            lê e também escuta: cada capítulo nasce de uma música autoral.
          </p>
        </Block>

        <Block n={2} title="O que você encontra aqui">
          <ul className="grid gap-2 sm:grid-cols-2">
            {[
              "O livro Café, Música e Cristo, o principal do projeto",
              "Livros para colorir, com desenhos para pintar",
              "Versículo do dia e uma palavra de vida",
              "Devocional completo, para estudar",
              "Quiz devocional, para se divertir e ganhar pontos",
              "Músicas, louvor e ministrações",
            ].map((t) => (
              <li key={t} className="rounded-xl bg-[var(--surface-2)] px-4 py-3 text-[15px]">{t}</li>
            ))}
          </ul>
          <div className="rounded-2xl bg-[var(--brand)]/15 p-5 ring-1 ring-[var(--brand)]/40">
            <p className="display text-2xl font-semibold text-[var(--brand-strong)]">Plano grátis, e sempre será.</p>
            <p className="mt-2 text-[15px]">Obtenha acesso a outros conteúdos exclusivos por apenas <b>R$ 9,90</b>.</p>
            <p className="mt-1 text-[15px]">Leia todos os livros da biblioteca por <b>R$ 9,90</b>.</p>
            <Link to="/planos" className="btn btn-primary btn-sm mt-3">Ver os planos <ArrowRight size={15} /></Link>
          </div>
        </Block>

        <Block n={3} title="Qual é o propósito?">
          <p>
            Falar de Jesus e anunciar o evangelho de um jeito simples e próximo. As músicas e as histórias mostram, na
            vida real, que Ele ama, sara, cura e restaura, e ajudam quem lê a se reconhecer ali.
          </p>
        </Block>

        <Block n={4} title="Por que café, música e Cristo?">
          <p className="mb-2">Os três elementos do nome contam a experiência que o projeto quer proporcionar:</p>
          <TriadGrid />
        </Block>

        <Block n={5} title="Como funciona a experiência do livro?">
          <p>
            Você lê a letra da música, a mensagem e a história por trás da canção, e entende o que o evangelho diz para a
            sua vida. Junto com as músicas vêm testemunhos e as experiências que deram origem a cada uma delas.
          </p>
          <Link to="/livro" className="btn btn-outline btn-sm">
            Conhecer o livro <ArrowRight size={15} />
          </Link>
        </Block>

        <Block n={6} title="Como ouvir as músicas pelo QR Code?">
          <ol className="grid gap-3 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-xl bg-[var(--surface-2)] p-5">
                <span className="absolute right-4 top-3 text-3xl font-extrabold text-[var(--on)]/[0.06]">{i + 1}</span>
                <s.icon size={22} className="text-[var(--brand)]" />
                <h3 className="mt-3 font-bold text-[var(--text)]">{s.title}</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-[var(--text-muted)]">
            Não tem o livro em mãos? Todas as músicas também estão aqui no site.
          </p>
        </Block>

        <Block n={7} title="Como participar e acompanhar?">
          <ul className="space-y-3">
            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-2)] p-4">
              <span>
                <b className="text-[var(--text)]">Receba o versículo do dia</b>
                <span className="block text-sm text-[var(--text-muted)]">Uma notificação por dia no seu celular.</span>
              </span>
              <PushToggle className="btn btn-primary btn-sm" />
            </li>
            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-2)] p-4">
              <span>
                <b className="text-[var(--text)]">Ouça e compartilhe as músicas</b>
                <span className="block text-sm text-[var(--text-muted)]">Envie para quem precisa ouvir hoje.</span>
              </span>
              <Link to="/musicas" className="btn btn-outline btn-sm">
                <Headphones size={15} /> Ouvir
              </Link>
            </li>
            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-2)] p-4">
              <span>
                <b className="text-[var(--text)]">Indique o projeto</b>
                <span className="block text-sm text-[var(--text-muted)]">Compartilhe o site com amigos e família.</span>
              </span>
              <ShareButton
                payload={{
                  title: "Café, Música e Cristo",
                  text: "☕ Café, Música e Cristo: para ler, ouvir e se apaixonar... por Jesus.",
                  url: typeof window !== "undefined" ? window.location.origin : "https://cafemusicaecristo.com.br",
                }}
                label="Compartilhar"
                size={15}
                className="btn btn-outline btn-sm"
              />
            </li>
            {socials.length > 0 && (
              <li className="rounded-xl bg-[var(--surface-2)] p-4">
                <b className="text-[var(--text)]">Siga nas redes</b>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socials.map((s) => (
                    <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                      {s.label}
                    </a>
                  ))}
                </div>
              </li>
            )}
          </ul>
        </Block>
      </div>
    </div>
  );
}
