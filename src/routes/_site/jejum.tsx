import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, ChevronLeft, ChevronRight, List, Loader2, Plus, Trash2, Users, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/authContext";
import { pageMeta } from "@/lib/ssr";
import {
  ATALHOS,
  atualizarJornada,
  carregarRespostas,
  carregarTextos,
  diaConcluidoKey,
  aceitarConvite,
  fmtData,
  linkConvite,
  listarJornadas,
  montarPaginas,
  novaJornada,
  paginaInicial,
  qtdParticipantes,
  salvarResposta,
  verConvite,
  type Convite,
  type Jornada,
  type Oracao,
  type Pagina,
  type Respostas,
} from "@/lib/jejum";
import { CoffeeCup } from "@/components/site/Decor";
import { BookMockup } from "@/components/site/BooksCarousel";
import { getBookBySlug, salesPath, type Book } from "@/lib/books";
import { PushToggle } from "@/components/PushNotifications";
import { makeJejumConviteCard } from "@/lib/gameCard";
import { ShareButton, type SharePayload } from "@/components/site/ShareSheet";

export const Route = createFileRoute("/_site/jejum")({
  head: () => ({
    meta: pageMeta({
      title: "Jejum | Café, Jejum e Oração",
      description: "Seu diário de jejum e oração de 7 dias, para preencher pelo celular. Grátis, com a sua conta.",
      path: "/jejum",
    }),
  }),
  validateSearch: (s: Record<string, unknown>): { convite?: string | undefined } => {
    const c = s["convite"];
    return { convite: typeof c === "string" && /^[a-z0-9]{4,16}$/i.test(c) ? c : undefined };
  },
  component: Jejum,
});

const CONVITE_KEY = "cmc-jejum-convite";

// Cores do livro: creme, marrom, dourado e oliva.
const PAPEL = "#f6f0e4";
const TINTA = "#30251e";
const DOURADO = "#a9783f";
const OLIVA = "#6b7440";

function Jejum() {
  const { ready, session, plan, needPro } = useAuth();
  const qc = useQueryClient();
  const liberado = !!session && plan === "pro";
  const jornadasQ = useQuery({ queryKey: ["jejum-jornadas", session?.user.id], queryFn: listarJornadas, enabled: liberado });
  const textosQ = useQuery({ queryKey: ["jejum-textos"], queryFn: carregarTextos, staleTime: 5 * 60 * 1000 });
  const paginas = useMemo(() => montarPaginas(textosQ.data), [textosQ.data]);
  const [aberta, setAberta] = useState<Jornada | null>(null);
  const [lista, setLista] = useState(false);
  const [novo, setNovo] = useState<false | "abrir" | "convidar">(false);
  const jornadas = jornadasQ.data ?? [];
  const decidiu = useRef(false);
  const convidou = useRef(false);
  const { convite: conviteUrl } = Route.useSearch();
  const [bemVindo, setBemVindo] = useState(false);
  const [apresentar, setApresentar] = useState(false);
  const livroQ = useQuery({ queryKey: ["jejum-livro"], queryFn: () => getBookBySlug("cafe-jejum-e-oracao"), staleTime: 5 * 60 * 1000 });
  const [conviteJ, setConviteJ] = useState<Jornada | null>(null);
  const [recebido, setRecebido] = useState<{ codigo: string; info: Convite } | null>(null);

  // guarda o código do convite (sobrevive ao cadastro e ao pagamento)
  useEffect(() => {
    if (conviteUrl) {
      try { localStorage.setItem(CONVITE_KEY, conviteUrl); } catch { /* sem armazenamento */ }
    }
  }, [conviteUrl]);

  // só o plano Pro faz o jejum digital: quem não é Pro vê o convite (pop-up) ao abrir
  useEffect(() => {
    if (!ready || liberado || convidou.current) return;
    convidou.current = true;
    setBemVindo(true);
  }, [ready, liberado]);

  // QR do livro (página nova): se já há um jejum em andamento, abre direto nele.
  // Vindo do menu do aplicativo: mostra as boas-vindas antes.
  useEffect(() => {
    if (decidiu.current || !jornadasQ.isSuccess) return;
    decidiu.current = true;
    let guardado: string | null = null;
    try { guardado = localStorage.getItem(CONVITE_KEY); } catch { /* sem armazenamento */ }
    if (guardado) {
      const codigo = guardado;
      verConvite(codigo)
        .then((info) => {
          if (info) setRecebido({ codigo, info });
          else try { localStorage.removeItem(CONVITE_KEY); } catch { /* ok */ }
        })
        .catch(() => undefined);
    }
    const andamento = jornadasQ.data.find((j) => j.status === "andamento");
    const idx = (window.history.state as { __TSR_index?: number } | null)?.__TSR_index ?? 0;
    const veioDoMenu = idx > 0;
    if (andamento && !veioDoMenu && !guardado) setAberta(andamento);
    else {
      setLista(true);
      if (!guardado) setBemVindo(true);
    }
  }, [jornadasQ.isSuccess, jornadasQ.data]);

  if (!ready || (liberado && (jornadasQ.isLoading || textosQ.isLoading))) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  if (!liberado || !session) {
    return (
      <Casca>
        <div className="mx-auto max-w-md px-5 py-10 text-center">
          <div className="mx-auto mb-4 w-24"><CoffeeCup /></div>
          <p className="kicker">Jejum</p>
          <h1 className="page-title">Café, Jejum e Oração</h1>
          <p className="mt-3 text-[var(--text-muted)]">
            O diário digital do livro de bolso: 7 dias de leitura, oração e entrega, para preencher pelo celular. Tudo fica salvo para você reler.
          </p>
          <p className="mt-3 font-bold">Leia todos os livros da biblioteca e faça quantos jejuns quiser, tudo por R$ 9,90.</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Quem comprou o livro físico também libera o diário digital por R$ 9,90.</p>
          <button type="button" onClick={() => needPro("jejum")} className="btn btn-primary mt-6 w-full justify-center">
            {session ? "Liberar por R$ 9,90" : "Criar conta e liberar"}
          </button>
        </div>
        {bemVindo && <BemVindo livro={livroQ.data ?? null} pro={false} onClose={() => setBemVindo(false)} onContinuar={() => { setBemVindo(false); needPro("jejum"); }} />}
      </Casca>
    );
  }

  if (aberta) {
    return (
      <Livro
        key={aberta.id}
        jornada={aberta}
        paginas={paginas}
        onSair={() => {
          setAberta(null);
          setLista(true);
          void qc.invalidateQueries({ queryKey: ["jejum-jornadas"] });
        }}
        onMudou={(j) => setAberta(j)}
      />
    );
  }

  return (
    <Casca>
      <div className="mx-auto max-w-md px-5 py-8">
        <p className="kicker">Jejum</p>
        <h1 className="page-title">Meus jejuns</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Comece quantos jejuns quiser. Cada propósito, uma nova jornada.</p>
        <button type="button" onClick={() => setNovo("abrir")} className="btn btn-primary mt-5 w-full justify-center">
          <Plus size={18} /> Começar novo jejum
        </button>
        {lista && !jornadas.length && (
          <p className="mt-8 text-center text-sm text-[var(--text-muted)]">Você ainda não começou nenhum jejum.</p>
        )}
        <ul className="mt-6 space-y-3">
          {jornadas.map((j) => (
            <li key={j.id}>
              <button type="button" onClick={() => setAberta(j)} className="w-full rounded-2xl border border-[var(--edge)] bg-[var(--surface)] p-4 text-left transition hover:-translate-y-0.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold leading-snug">{j.proposito || "Sem propósito escrito"}</p>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase ${j.status === "finalizado" ? "bg-emerald-600/15 text-emerald-600" : "bg-amber-500/20 text-amber-600"}`}>
                    {j.status === "finalizado" ? "Finalizado" : "Em andamento"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Começou em {fmtData(j.iniciado_em)}
                  {j.finalizado_em ? ` · terminou em ${fmtData(j.finalizado_em)}` : ""}
                </p>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {bemVindo && <BemVindo livro={livroQ.data ?? null} pro onClose={() => setBemVindo(false)} onContinuar={() => { setBemVindo(false); setApresentar(true); }} />}
      {apresentar && (
        <Apresentacao
          livro={livroQ.data ?? null}
          onClose={() => setApresentar(false)}
          onIniciar={() => {
            setApresentar(false);
            const andamento = jornadas.find((j) => j.status === "andamento");
            if (andamento) setAberta(andamento);
            else setNovo("abrir");
          }}
          onConvidar={() => {
            setApresentar(false);
            const andamento = jornadas.find((j) => j.status === "andamento");
            if (andamento) setConviteJ(andamento);
            else setNovo("convidar");
          }}
        />
      )}
      {novo && (
        <NovoJejum
          onClose={() => setNovo(false)}
          onCriar={async (proposito) => {
            const j = await novaJornada(session.user.id, proposito);
            const depois = novo;
            setNovo(false);
            void qc.invalidateQueries({ queryKey: ["jejum-jornadas"] });
            if (depois === "convidar") setConviteJ(j);
            else setAberta(j);
          }}
        />
      )}
      {conviteJ && (
        <ConviteModal
          jornada={conviteJ}
          onClose={() => {
            const j = conviteJ;
            setConviteJ(null);
            if (j && !aberta && j.status === "andamento") setAberta(j);
          }}
        />
      )}
      {recebido && (
        <ConviteRecebido
          convite={recebido.info}
          onNao={() => {
            try { localStorage.removeItem(CONVITE_KEY); } catch { /* ok */ }
            setRecebido(null);
            setBemVindo(true);
          }}
          onSim={async () => {
            const id = await aceitarConvite(recebido.codigo);
            try { localStorage.removeItem(CONVITE_KEY); } catch { /* ok */ }
            const lista2 = await qc.fetchQuery({ queryKey: ["jejum-jornadas", session.user.id], queryFn: listarJornadas, staleTime: 0 });
            const nova = lista2.find((j) => j.id === id);
            setRecebido(null);
            if (nova) setAberta(nova);
          }}
        />
      )}
    </Casca>
  );
}

function Casca({ children }: { children: ReactNode }) {
  return <div className="min-h-[70vh]">{children}</div>;
}

function NovoJejum({ onClose, onCriar }: { onClose: () => void; onCriar: (proposito: string) => Promise<void> }) {
  const [texto, setTexto] = useState("");
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="relative w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-[var(--surface-2)]"><X size={18} /></button>
        <h2 className="text-xl font-extrabold">Um propósito de cada vez</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Por quem ou pelo quê você vai jejuar? Família, cura, finanças, uma decisão…</p>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value.slice(0, 120))}
          placeholder="Meu propósito"
          className="mt-4 w-full rounded-xl border border-[var(--edge)] bg-[var(--surface-2)] px-3 py-3 font-semibold"
        />
        {erro && <p className="mt-2 text-sm font-semibold text-red-600">{erro}</p>}
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setErro("");
            try {
              await onCriar(texto.trim());
            } catch (e) {
              setErro(e instanceof Error ? e.message : "Não foi possível começar agora.");
              setBusy(false);
            }
          }}
          className="btn btn-primary mt-4 w-full justify-center"
        >
          {busy ? <Loader2 className="animate-spin" size={18} /> : <BookOpen size={18} />} Abrir o livro
        </button>
      </div>
    </div>
  );
}

function BemVindo({ livro, pro, onClose, onContinuar }: { livro: Book | null; pro: boolean; onClose: () => void; onContinuar: () => void }) {
  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-[var(--surface)] p-6 text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-[var(--surface-2)]"><X size={18} /></button>
        <div className="mx-auto mb-4 w-32">
          {livro ? <BookMockup book={livro} /> : <CoffeeCup />}
        </div>
        <h2 className="text-center text-xl font-extrabold">Olá! Seja bem-vindo ☕</h2>
        <p className="mt-3 text-center text-sm leading-6 text-[var(--text-muted)]">
          Aqui você será conduzido por uma caminhada de 7 dias em busca de algo: um jejum. Tudo fica registrado. Você escreve o seu propósito, marca os seus horários e faz as suas anotações.
        </p>
        <ul className="mt-4 space-y-2 text-sm leading-6">
          <li className="rounded-2xl bg-[var(--surface-2)] px-3 py-2">🔔 O aplicativo lembra você nos horários que escolher.</li>
          <li className="rounded-2xl bg-[var(--surface-2)] px-3 py-2">🪜 Você recebe o passo a passo de cada dia.</li>
          <li className="rounded-2xl bg-[var(--surface-2)] px-3 py-2">📖 E ainda lê o conteúdo exclusivo do livro Café, Jejum e Oração.</li>
          <li className="rounded-2xl bg-[var(--surface-2)] px-3 py-2">🤝 Pode convidar alguém para fazer o mesmo jejum com você.</li>
        </ul>
        {pro ? (
          <button type="button" onClick={onContinuar} className="btn btn-primary mt-5 w-full justify-center">Continuar</button>
        ) : (
          <>
            <p className="mt-4 text-center text-sm font-bold">Leia todos os livros da biblioteca e faça quantos jejuns quiser, tudo por R$ 9,90.</p>
            <button type="button" onClick={onContinuar} className="btn btn-primary mt-3 w-full justify-center">Liberar por R$ 9,90 e começar</button>
            <p className="mt-2 text-center text-xs text-[var(--text-muted)]">Quem comprou o livro físico também libera por R$ 9,90. A conta fica vinculada a você.</p>
          </>
        )}
      </div>
    </div>
  );
}

function Apresentacao({ livro, onClose, onIniciar, onConvidar }: { livro: Book | null; onClose: () => void; onIniciar: () => void; onConvidar: () => void }) {
  return (
    <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-[var(--surface)] p-6 text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-[var(--surface-2)]"><X size={18} /></button>
        <p className="kicker text-center">Antes de começar</p>
        <h2 className="mt-1 text-center text-xl font-extrabold">Café, Jejum e Oração</h2>
        <p className="mt-3 text-sm leading-6">
          Este é um livro de bolso para acompanhar você durante um jejum de 7 dias. Ele é um guia e também um companheiro, que conduz você a uma rotina simples de leitura, oração e entrega, um dia de cada vez.
        </p>
        <p className="mt-3 text-sm font-extrabold">No livro você encontra:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-6">
          <li>o testemunho real de quem jejuou;</li>
          <li>a explicação do que é o jejum e como ele funciona;</li>
          <li>o propósito: criar espaço para Jesus, e não culpa;</li>
          <li>os 7 dias com leitura, oração, entrega e anotações.</li>
        </ul>
        <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">Você não precisa ter jejuado antes, nem saber orar bonito. Precisa de alguns minutos por dia e vontade de estar com Jesus.</p>
        <div className="mt-5 space-y-2.5">
          {livro && (
            <>
              <Link to="/ler/$slug" params={{ slug: livro.slug }} className="btn btn-outline w-full justify-center"><BookOpen size={17} /> Ler o livro no digital</Link>
              <a href={salesPath(livro)} className="btn btn-outline w-full justify-center">Comprar o livro</a>
            </>
          )}
          <button type="button" onClick={onIniciar} className="btn btn-primary w-full justify-center">Iniciar jejum</button>
          <button type="button" onClick={onConvidar} className="inline-flex w-full items-center justify-center gap-2 py-2 text-sm font-bold underline-offset-4 hover:underline"><Users size={15} /> Convidar alguém para fazer junto</button>
        </div>
      </div>
    </div>
  );
}

function ConviteModal({ jornada, onClose }: { jornada: Jornada; onClose: () => void }) {
  const url = linkConvite(jornada.codigo);
  const payload: SharePayload = {
    title: "Faça um jejum comigo — Café, Música e Cristo",
    text: `☕🙏 Faça um jejum comigo! São 7 dias de leitura, oração e entrega com o livro Café, Jejum e Oração${jornada.proposito ? `, pelo propósito: ${jornada.proposito}` : ""}. Entre pelo link, crie sua conta e vamos juntos:`,
    url,
    getImage: () => makeJejumConviteCard({ url, proposito: jornada.proposito }),
    imageName: "convite-jejum.png",
  };
  return (
    <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/70 p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-3 w-20"><CoffeeCup /></div>
        <h2 className="text-xl font-extrabold">Convidar alguém para fazer junto</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Envie o convite. Quem entrar pelo link cria a conta e faz o mesmo jejum, com o mesmo propósito. As anotações de cada um ficam só com cada um.
        </p>
        <div className="mt-5 space-y-2">
          <ShareButton payload={payload} label=" Enviar convite" size={18} className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-5 text-sm font-extrabold text-[var(--brand-ink)]" />
          <button type="button" onClick={onClose} className="btn btn-outline w-full justify-center">Fechar</button>
        </div>
      </div>
    </div>
  );
}

function ConviteRecebido({ convite, onSim, onNao }: { convite: Convite; onSim: () => Promise<void>; onNao: () => void }) {
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  return (
    <div className="fixed inset-0 z-[320] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl">
        <div className="mx-auto mb-3 w-20"><CoffeeCup /></div>
        <h2 className="text-xl font-extrabold">Você foi convidado para um jejum! 🙏</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Fazer junto, com o mesmo propósito{convite.proposito ? `: ${convite.proposito}` : ""}. {convite.participantes > 1 ? `${convite.participantes} pessoas já estão nessa caminhada.` : ""}
        </p>
        {erro && <p className="mt-2 text-sm font-semibold text-red-600">{erro}</p>}
        <div className="mt-5 space-y-2">
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setErro("");
              try { await onSim(); } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível entrar agora."); setBusy(false); }
            }}
            className="btn btn-primary w-full justify-center"
          >
            {busy ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />} Aceitar e começar
          </button>
          <button type="button" onClick={onNao} className="btn btn-outline w-full justify-center">Agora não</button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- o livro

type Ctx = {
  r: Respostas;
  set: (campo: string, valor: unknown) => void;
  /** campo trancado (jornada finalizada) */
  trava: (campo: string) => boolean;
  jornada: Jornada;
  nome: string;
  setProposito: (v: string) => void;
};

function Livro({ jornada: inicial, paginas, onSair, onMudou }: { jornada: Jornada; paginas: Pagina[]; onSair: () => void; onMudou: (j: Jornada) => void }) {
  const { profile } = useAuth();
  const [jornada, setJornada] = useState(inicial);
  const [r, setR] = useState<Respostas | null>(null);
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [menu, setMenu] = useState(false);
  const [fim, setFim] = useState(false);
  const [parabens, setParabens] = useState(false);
  const [convidar, setConvidar] = useState(false);
  const [juntos, setJuntos] = useState(1);
  useEffect(() => {
    void qtdParticipantes(inicial.id).then(setJuntos).catch(() => undefined);
  }, [inicial.id]);
  const [estado, setEstado] = useState<"salvo" | "salvando" | "erro">("salvo");
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const pend = useRef(new Map<string, unknown>());
  const topo = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let vivo = true;
    carregarRespostas(inicial.id)
      .then((resp) => {
        if (!vivo) return;
        setR(resp);
        const n = paginaInicial(inicial, resp);
        const i = paginas.findIndex((p) => p.n === n);
        setIdx(i >= 0 ? i : 0);
      })
      .catch(() => vivo && setR({}));
    return () => {
      vivo = false;
    };
    // só ao abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inicial.id]);

  const flush = useCallback(async () => {
    const itens = [...pend.current.entries()];
    pend.current.clear();
    timers.current.forEach((t) => clearTimeout(t));
    timers.current.clear();
    if (!itens.length) return;
    setEstado("salvando");
    try {
      await Promise.all(itens.map(([campo, valor]) => salvarResposta(inicial.id, campo, valor)));
      setEstado("salvo");
    } catch {
      itens.forEach(([c, v]) => pend.current.set(c, v));
      setEstado("erro");
    }
  }, [inicial.id]);

  useEffect(() => {
    const sair = () => void flush();
    document.addEventListener("visibilitychange", sair);
    window.addEventListener("pagehide", sair);
    return () => {
      document.removeEventListener("visibilitychange", sair);
      window.removeEventListener("pagehide", sair);
      void flush();
    };
  }, [flush]);

  const finalizado = jornada.status === "finalizado";
  const set = useCallback(
    (campo: string, valor: unknown) => {
      setR((c) => ({ ...(c ?? {}), [campo]: valor }));
      pend.current.set(campo, valor);
      setEstado("salvando");
      const t = timers.current.get(campo);
      if (t) clearTimeout(t);
      timers.current.set(campo, setTimeout(() => void flush(), 700));
    },
    [flush],
  );

  const ir = useCallback(
    (novo: number) => {
      const i = Math.max(0, Math.min(paginas.length - 1, novo));
      setDir(i >= idx ? 1 : -1);
      setIdx(i);
      void flush();
      const p = paginas[i];
      if (p) void atualizarJornada(inicial.id, { pagina_atual: p.n }).catch(() => undefined);
      topo.current?.scrollIntoView({ block: "start" });
    },
    [paginas, idx, inicial.id, flush],
  );

  const irParaN = (n: number) => {
    const i = paginas.findIndex((p) => p.n === n);
    if (i >= 0) ir(i);
    setMenu(false);
  };

  // folhear com o dedo
  const toque = useRef<{ x: number; y: number } | null>(null);

  if (!r) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="animate-spin" /></div>;
  const pagina = paginas[idx];
  if (!pagina) return null;

  const ctx: Ctx = {
    r,
    set,
    trava: (campo) => finalizado && campo !== "oracoes",
    jornada: { ...jornada, proposito: jornada.proposito },
    nome: profile?.name ?? "",
    setProposito: (v) => {
      setJornada((j) => ({ ...j, proposito: v }));
      const t = timers.current.get("__prop");
      if (t) clearTimeout(t);
      timers.current.set(
        "__prop",
        setTimeout(() => {
          setEstado("salvando");
          atualizarJornada(inicial.id, { proposito: v }).then(() => setEstado("salvo")).catch(() => setEstado("erro"));
        }, 700),
      );
    },
  };

  const mostrarFinalizar = !finalizado && (pagina.n === 101 || pagina.n === 110);
  const origem = typeof window !== "undefined" ? window.location.origin : "https://cafemusicaecristo.com.br";
  const compartilhar: SharePayload = {
    title: "Finalizei meu jejum — Café, Música e Cristo",
    text: "🙏☕ Finalizei meu jejum no aplicativo Café, Música e Cristo, no complemento digital do livro Café, Jejum e Oração. Vem fazer o seu também:",
    url: `${origem}/jejum`,
  };
  const btnShare = "inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-extrabold bg-[var(--brand)] text-[var(--brand-ink)]";
  const finalizar = async () => {
    await flush();
    const agora = new Date().toISOString();
    await atualizarJornada(inicial.id, { status: "finalizado", finalizado_em: agora });
    const nova = { ...jornada, status: "finalizado" as const, finalizado_em: agora };
    setJornada(nova);
    onMudou(nova);
    setFim(false);
    setParabens(true);
  };

  return (
    <div className="mx-auto w-full max-w-md px-3 pb-6 pt-3" ref={topo}>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => { void flush(); onSair(); }} className="rounded-full bg-[var(--surface-2)] px-3 py-2 text-xs font-bold">
          Meus jejuns
        </button>
        <span className="text-[11px] font-semibold text-[var(--text-muted)]" role="status">
          {estado === "salvando" ? "Salvando…" : estado === "erro" ? "Sem conexão, tentando de novo" : "Salvo ✓"}
        </span>
        <button type="button" onClick={() => setMenu(true)} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-3 py-2 text-xs font-extrabold text-[var(--brand-ink)]">
          <List size={14} /> Atalhos
        </button>
      </div>

      {juntos > 1 && (
        <p className="mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-center text-xs font-bold">🤝 {juntos} pessoas fazem este jejum juntas</p>
      )}
      {finalizado && (
        <p className="mt-3 rounded-xl bg-emerald-600/15 px-3 py-2 text-center text-xs font-bold text-emerald-700">
          Jejum finalizado em {fmtData(jornada.finalizado_em)}. Os textos estão só para leitura. As orações respondidas continuam abertas.
        </p>
      )}

      <div
        className="mt-3 overflow-hidden rounded-2xl shadow-xl"
        style={{ background: PAPEL, color: TINTA }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          toque.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const s = toque.current;
          const t = e.changedTouches[0];
          toque.current = null;
          if (!s || !t) return;
          const dx = t.clientX - s.x;
          const dy = t.clientY - s.y;
          if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) ir(idx + (dx < 0 ? 1 : -1));
        }}
      >
        <style>{`@keyframes jj-in-r{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}@keyframes jj-in-l{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}`}</style>
        <div key={pagina.n} className="min-h-[62vh] px-5 pb-6 pt-6" style={{ animation: `${dir === 1 ? "jj-in-r" : "jj-in-l"} .25s ease-out` }}>
          <VerPagina p={pagina} ctx={ctx} />
          {finalizado && (pagina.n === 101 || pagina.n === 110) && (
            <div className="mt-8">
              <ShareButton payload={compartilhar} label=" Compartilhar meu jejum" size={18} className={btnShare} />
            </div>
          )}
          {mostrarFinalizar && (
            <button type="button" onClick={() => setFim(true)} className="mt-8 w-full rounded-full px-6 py-4 text-base font-black uppercase tracking-wide text-white shadow-lg" style={{ background: OLIVA }}>
              Finalizar jejum
            </button>
          )}
        </div>
        <div className="flex items-center justify-between border-t px-4 py-2 text-xs font-bold" style={{ borderColor: "#e0d3bd", color: DOURADO }}>
          <span>Página {pagina.n}</span>
          <span>{idx + 1} de {paginas.length}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" disabled={idx === 0} onClick={() => ir(idx - 1)} className="btn btn-outline flex-1 justify-center disabled:opacity-40">
          <ChevronLeft size={18} /> Anterior
        </button>
        <button type="button" disabled={idx === paginas.length - 1} onClick={() => ir(idx + 1)} className="btn btn-primary flex-1 justify-center disabled:opacity-40">
          Próxima <ChevronRight size={18} />
        </button>
      </div>

      {menu && (
        <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={() => setMenu(false)} role="dialog" aria-modal="true">
          <div className="relative w-full max-w-sm rounded-3xl bg-[var(--surface)] p-5 text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setMenu(false)} aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-[var(--surface-2)]"><X size={18} /></button>
            <h2 className="text-lg font-extrabold">Ir para</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {ATALHOS.map((a) => {
                const feito = a.label.startsWith("Dia ") ? !!r[diaConcluidoKey(Number(a.label.slice(4)))] : false;
                return (
                  <button key={a.label} type="button" onClick={() => irParaN(a.n)} className="flex items-center justify-between gap-1 rounded-xl bg-[var(--surface-2)] px-3 py-3 text-left text-sm font-bold">
                    <span>{a.label}</span>
                    {feito && <Check size={15} className="text-emerald-600" />}
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => { setMenu(false); setConvidar(true); }} className="mt-4 w-full rounded-xl bg-[var(--surface-2)] px-4 py-3 text-sm font-extrabold">
              <Users size={15} className="mr-1.5 inline" /> Convidar alguém para fazer junto
            </button>
            {!finalizado && (
              <button type="button" onClick={() => { setMenu(false); setFim(true); }} className="mt-4 w-full rounded-xl px-4 py-3 text-sm font-extrabold text-white" style={{ background: OLIVA }}>
                Finalizar jejum
              </button>
            )}
          </div>
        </div>
      )}

      {convidar && <ConviteModal jornada={jornada} onClose={() => setConvidar(false)} />}

      {parabens && (
        <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/70 p-4" onClick={() => setParabens(false)} role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-3 w-20"><CoffeeCup /></div>
            <h2 className="text-xl font-extrabold">Jejum finalizado! 🙏</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Que Jesus abençoe a sua caminhada. Quer contar para alguém?</p>
            <div className="mt-5 space-y-2">
              <ShareButton payload={compartilhar} label=" Compartilhar meu jejum" size={18} className={btnShare} />
              <button type="button" onClick={() => setParabens(false)} className="btn btn-outline w-full justify-center">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {fim && (
        <div className="fixed inset-0 z-[310] flex items-center justify-center bg-black/70 p-4" onClick={() => setFim(false)} role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 text-center text-[var(--text)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-3 w-20"><CoffeeCup /></div>
            <h2 className="text-xl font-extrabold">Finalizar este jejum?</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Vamos gravar a data de hoje como término. Depois disso os textos ficam só para leitura. As orações respondidas continuam abertas para você registrar quando Jesus responder.</p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setFim(false)} className="btn btn-outline flex-1 justify-center">Ainda não</button>
              <button type="button" onClick={() => void finalizar()} className="btn btn-primary flex-1 justify-center">Finalizar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- páginas

const naoVazias = (l: string[]) => l.filter((x) => x.trim());
const ehMaiuscula = (s: string) => s.length > 2 && s === s.toUpperCase() && /[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(s);

function Leitura({ linhas }: { linhas: string[] }) {
  const ls = naoVazias(linhas);
  const chars = ls.join("").length;
  if (ls.length <= 14 && chars < 340 && ls.every((l) => l.length < 80)) {
    return (
      <div className="flex min-h-[48vh] flex-col items-center justify-center gap-1 text-center">
        {ls.map((l, i) =>
          ehMaiuscula(l) ? (
            <p key={i} className="font-serif text-3xl font-extrabold leading-tight" style={{ color: DOURADO }}>{l}</p>
          ) : (
            <p key={i} className="font-serif text-xl leading-snug">{l}</p>
          ),
        )}
      </div>
    );
  }
  const [titulo, ...resto] = ls;
  const sub = resto[0] && resto[0].length < 70 && !/[.:]$/.test(resto[0]) ? resto.shift() : null;
  return (
    <div>
      {titulo && <h2 className="font-serif text-2xl font-extrabold leading-tight">{titulo}</h2>}
      {sub && <p className="mt-1 font-serif text-lg font-bold" style={{ color: DOURADO }}>{sub}</p>}
      <div className="mt-4 space-y-3 text-[15px] leading-7">
        {resto.map((l, i) => (ehMaiuscula(l) ? <p key={i} className="font-serif text-xl font-extrabold" style={{ color: DOURADO }}>{l}</p> : <p key={i}>{l}</p>))}
      </div>
    </div>
  );
}

function Titulo({ children }: { children: ReactNode }) {
  return <h2 className="font-serif text-2xl font-extrabold leading-tight">{children}</h2>;
}

function Rotulo({ children }: { children: ReactNode }) {
  return <label className="mt-5 block text-sm font-extrabold" style={{ color: DOURADO }}>{children}</label>;
}

const campoCls = "mt-1.5 w-full rounded-xl border bg-white/80 px-3 py-2.5 text-[15px] font-medium outline-none focus:border-[#a9783f] disabled:opacity-70";
const campoBorda = { borderColor: "#d9c9ad", color: TINTA } as const;

function Txt({ ctx, campo, linhas = 4, curto = false, rotulo, placeholder }: { ctx: Ctx; campo: string; linhas?: number; curto?: boolean; rotulo?: ReactNode; placeholder?: string }) {
  const v = typeof ctx.r[campo] === "string" ? (ctx.r[campo] as string) : "";
  const trava = ctx.trava(campo);
  return (
    <div>
      {rotulo && <Rotulo>{rotulo}</Rotulo>}
      {curto ? (
        <input value={v} disabled={trava} placeholder={placeholder} onChange={(e) => ctx.set(campo, e.target.value)} className={campoCls} style={campoBorda} />
      ) : (
        <textarea value={v} disabled={trava} placeholder={placeholder} rows={linhas} onChange={(e) => ctx.set(campo, e.target.value)} className={campoCls} style={campoBorda} />
      )}
    </div>
  );
}

function Marca({ ctx, campo, valor, rotulo }: { ctx: Ctx; campo: string; valor: string; rotulo: string }) {
  const atual = Array.isArray(ctx.r[campo]) ? (ctx.r[campo] as string[]) : [];
  const on = atual.includes(valor);
  const trava = ctx.trava(campo);
  return (
    <button
      type="button"
      disabled={trava}
      onClick={() => ctx.set(campo, on ? atual.filter((x) => x !== valor) : [...atual, valor])}
      className="mt-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-[15px] font-semibold disabled:opacity-70"
      style={{ borderColor: on ? OLIVA : "#d9c9ad", background: on ? "#6b744022" : "#ffffff99" }}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2" style={{ borderColor: on ? OLIVA : "#bda983", background: on ? OLIVA : "transparent" }}>
        {on && <Check size={15} color="#fff" />}
      </span>
      <span>{rotulo}</span>
    </button>
  );
}

function Check1({ ctx, campo, rotulo }: { ctx: Ctx; campo: string; rotulo: string }) {
  const on = ctx.r[campo] === true;
  const trava = ctx.trava(campo);
  return (
    <button
      type="button"
      disabled={trava}
      onClick={() => ctx.set(campo, !on)}
      className="mt-3 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-[15px] font-extrabold disabled:opacity-70"
      style={{ borderColor: on ? OLIVA : "#d9c9ad", background: on ? "#6b744033" : "#ffffff99" }}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2" style={{ borderColor: on ? OLIVA : "#bda983", background: on ? OLIVA : "transparent" }}>
        {on && <Check size={15} color="#fff" />}
      </span>
      <span>{rotulo}</span>
    </button>
  );
}

function Hora({ ctx, campo, rotulo }: { ctx: Ctx; campo: string; rotulo: string }) {
  const v = typeof ctx.r[campo] === "string" ? (ctx.r[campo] as string) : "";
  return (
    <label className="block text-sm font-bold">
      {rotulo}
      <input type="time" value={v} disabled={ctx.trava(campo)} onChange={(e) => ctx.set(campo, e.target.value)} className={campoCls} style={campoBorda} />
    </label>
  );
}

function Data({ ctx, campo, rotulo }: { ctx: Ctx; campo: string; rotulo: string }) {
  const v = typeof ctx.r[campo] === "string" ? (ctx.r[campo] as string) : "";
  return (
    <label className="block text-sm font-bold">
      {rotulo}
      <input type="date" value={v} disabled={ctx.trava(campo)} onChange={(e) => ctx.set(campo, e.target.value)} className={campoCls} style={campoBorda} />
    </label>
  );
}

function VerPagina({ p, ctx }: { p: Pagina; ctx: Ctx }) {
  const L = naoVazias(p.linhas);
  const g = (i: number) => L[i] ?? "";
  const d = p.dia;
  switch (p.tipo) {
    case "nome":
      return (
        <div>
          <Titulo>{g(0)} {g(1)}</Titulo>
          <Rotulo>Nome</Rotulo>
          <p className="mt-1.5 rounded-xl border px-3 py-2.5 text-[15px] font-bold" style={{ borderColor: "#d9c9ad", background: "#ffffff66" }}>{ctx.nome || "—"}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><p className="font-bold" style={{ color: DOURADO }}>Comecei em</p><p className="mt-1 font-bold">{fmtData(ctx.jornada.iniciado_em)}</p></div>
            <div><p className="font-bold" style={{ color: DOURADO }}>Terminei em</p><p className="mt-1 font-bold">{ctx.jornada.finalizado_em ? fmtData(ctx.jornada.finalizado_em) : "—"}</p></div>
          </div>
          <div className="mt-8 space-y-2 text-xs leading-5 opacity-80">{L.slice(2).map((l, i) => <p key={i}>{l}</p>)}</div>
        </div>
      );
    case "proposito":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          <p className="font-serif text-2xl font-extrabold" style={{ color: DOURADO }}>{g(1)}</p>
          <p className="mt-3 text-[15px] leading-7">{g(2)}</p>
          <p className="mt-3 text-sm font-extrabold" style={{ color: DOURADO }}>{g(3)}</p>
          <p className="text-[15px] leading-7">{g(4)}</p>
          <p className="mt-2 text-sm font-extrabold" style={{ color: DOURADO }}>{g(5)}</p>
          <p className="text-[15px] leading-7">{g(6)}</p>
          <Rotulo>Propósito desta jornada</Rotulo>
          <input value={ctx.jornada.proposito} disabled={ctx.trava("proposito")} onChange={(e) => ctx.setProposito(e.target.value.slice(0, 120))} placeholder="família, cura, finanças, decisão…" className={campoCls} style={campoBorda} />
          <p className="mt-6 text-center font-serif text-lg">{g(7)}</p>
          <p className="text-center font-serif text-2xl font-extrabold" style={{ color: DOURADO }}>{g(8)}</p>
        </div>
      );
    case "anot":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          {d > 0 && <p className="font-bold" style={{ color: DOURADO }}>Dia {d}</p>}
          <Txt ctx={ctx} campo={`anot_${p.n}`} linhas={14} placeholder="Escreva aqui…" />
        </div>
      );
    case "cultivar":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          <p className="mt-1 text-[15px]">{g(1)}</p>
          {L.slice(2, 8).map((o) => <Marca key={o} ctx={ctx} campo="cultivar" valor={o} rotulo={o} />)}
          <Txt ctx={ctx} campo="cultivar_palavras" rotulo={g(8)} linhas={4} />
        </div>
      );
    case "horarios":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          <p className="mt-1 text-[15px]">{g(1)}</p>
          <div className="mt-3 rounded-xl border-2 p-3 text-[14px] leading-6" style={{ borderColor: OLIVA, background: "#6b744014" }}>
            <p className="font-extrabold" style={{ color: OLIVA }}>Passo 1: como você vai jejuar?</p>
            <p>O nível é só quanto tempo você fica sem comer, trocando esse tempo por oração. Escolha o que é seguro para você, sem comparar com ninguém.</p>
            <p className="mt-1"><b>Nível 1:</b> troca uma refeição (café da manhã ou almoço) por oração. É o melhor jeito de começar.</p>
            <p><b>Nível 2:</b> do jantar da noite anterior até o almoço.</p>
            <p><b>Nível 3:</b> até as 15h ou 18h, para quem já jejuou e está com a saúde em dia.</p>
            <p><b>Não vou jejuar de alimento:</b> você faz a jornada entregando outra coisa, como o celular ou um hábito.</p>
          </div>
          <Rotulo>Meu nível</Rotulo>
          {[["1", "Nível 1"], ["2", "Nível 2"], ["3", "Nível 3"], ["nao", "Não vou jejuar de alimento"]].map(([v, t]) => {
            const on = ctx.r["nivel"] === v;
            return (
              <button key={v} type="button" disabled={ctx.trava("nivel")} onClick={() => ctx.set("nivel", v)} className="mt-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-[15px] font-semibold disabled:opacity-70" style={{ borderColor: on ? OLIVA : "#d9c9ad", background: on ? "#6b744022" : "#ffffff99" }}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2" style={{ borderColor: on ? OLIVA : "#bda983" }}>{on && <span className="h-3 w-3 rounded-full" style={{ background: OLIVA }} />}</span>
                {t}
              </button>
            );
          })}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Hora ctx={ctx} campo="sem_comer_das" rotulo="Sem comer das" />
            <Hora ctx={ctx} campo="sem_comer_as" rotulo="às" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Hora ctx={ctx} campo="h_manha" rotulo={g(3)} />
            <Hora ctx={ctx} campo="h_meiodia" rotulo={g(4)} />
            <Hora ctx={ctx} campo="h_tarde" rotulo={g(5)} />
            <Hora ctx={ctx} campo="h_noite" rotulo={g(6)} />
          </div>
          <Rotulo>{g(7)}</Rotulo>
          {L.slice(8, 11).map((o) => <Marca key={o} ctx={ctx} campo="separe" valor={o} rotulo={o} />)}
          <p className="mt-5 text-sm leading-6">{g(11)}</p>
          <div className="mt-5 rounded-2xl border-2 p-3 text-sm leading-6" style={{ borderColor: OLIVA, background: "#6b744014" }}>
            <p className="font-extrabold" style={{ color: OLIVA }}>🔔 Avisos das pausas</p>
            <p>Ative as notificações para receber o lembrete de cada pausa nos horários que você marcou acima.</p>
            <PushToggle className="mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-extrabold" />
          </div>
        </div>
      );
    case "temas": {
      const primeira = p.n === 52;
      const inicio = primeira ? 3 : 0;
      const qtd = primeira ? 4 : 5;
      const itens = Array.from({ length: qtd }, (_, i) => ({ t: g(inicio + i * 3), ref: g(inicio + i * 3 + 1), dica: g(inicio + i * 3 + 2) }));
      return (
        <div>
          {primeira && (
            <>
              <Titulo>{g(0)} {g(1)}</Titulo>
              <p className="mt-2 text-[15px] leading-7">{g(2)}</p>
            </>
          )}
          {itens.map((it) => {
            const atual = Array.isArray(ctx.r["temas"]) ? (ctx.r["temas"] as string[]) : [];
            const on = atual.includes(it.t);
            return (
              <button key={it.t} type="button" disabled={ctx.trava("temas")} onClick={() => ctx.set("temas", on ? atual.filter((x) => x !== it.t) : [...atual, it.t])} className="mt-3 block w-full rounded-xl border px-3 py-3 text-left disabled:opacity-70" style={{ borderColor: on ? OLIVA : "#d9c9ad", background: on ? "#6b744022" : "#ffffff99" }}>
                <span className="flex items-center gap-2 font-extrabold">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border-2" style={{ borderColor: on ? OLIVA : "#bda983", background: on ? OLIVA : "transparent" }}>{on && <Check size={13} color="#fff" />}</span>
                  {it.t}
                </span>
                <span className="mt-0.5 block text-xs font-bold" style={{ color: DOURADO }}>{it.ref}</span>
                <span className="mt-1 block text-[14px] leading-6">{it.dica}</span>
              </button>
            );
          })}
          {!primeira && (
            <div className="mt-6 space-y-2 text-center">
              <p className="text-sm leading-6">{g(15)}</p>
              <p className="font-serif text-xl font-extrabold" style={{ color: DOURADO }}>{g(16)}</p>
            </div>
          )}
        </div>
      );
    }
    case "combinado":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          <p className="font-serif text-lg font-bold" style={{ color: DOURADO }}>{g(1)}</p>
          <Txt ctx={ctx} campo="comb_porque" rotulo={g(2)} linhas={3} />
          <Txt ctx={ctx} campo="comb_entregar" rotulo={g(3)} linhas={3} />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Data ctx={ctx} campo="comb_inicio" rotulo="Começo" />
            <Data ctx={ctx} campo="comb_fim" rotulo="Término" />
          </div>
          <Txt ctx={ctx} campo="comb_quem" rotulo={g(4)} linhas={2} />
          <Txt ctx={ctx} campo="comb_assinatura" curto rotulo="Assinado com sinceridade" />
          <p className="mt-6 text-xs leading-5 opacity-80">{g(5)} {g(6)}</p>
        </div>
      );
    case "dia-cafe":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          <p className="font-serif text-lg font-bold" style={{ color: DOURADO }}>{g(1)}</p>
          <div className="mt-3 space-y-3 text-[15px] leading-7">{L.slice(2, -1).map((l, i) => <p key={i}>{l}</p>)}</div>
          <Txt ctx={ctx} campo={`d${d}_aprendi`} rotulo={L[L.length - 1] ?? ""} linhas={5} />
          <Check1 ctx={ctx} campo={`d${d}_manha`} rotulo="Fiz a pausa da manhã" />
        </div>
      );
    case "dia-oracao":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          <p className="mt-2 font-serif text-[16px] italic leading-7">{g(1)}</p>
          <p className="mt-6 text-lg font-extrabold" style={{ color: DOURADO }}>{g(2)}</p>
          <p className="text-[15px] leading-7">{g(3)}</p>
          <Check1 ctx={ctx} campo={`d${d}_meiodia`} rotulo="Fiz a pausa do meio-dia" />
          <Txt ctx={ctx} campo={`d${d}_meiodia_txt`} linhas={2} placeholder="Anotação (opcional)" />
          <p className="mt-6 text-lg font-extrabold" style={{ color: DOURADO }}>{g(4)}</p>
          <p className="text-[15px] leading-7">{g(5)}</p>
          <Check1 ctx={ctx} campo={`d${d}_tarde`} rotulo="Fiz a entrega do fim da tarde" />
          <Txt ctx={ctx} campo={`d${d}_tarde_txt`} linhas={2} placeholder="Anotação (opcional)" />
        </div>
      );
    case "dia-entrega":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          {L.slice(1, 4).map((o) => <Marca key={o} ctx={ctx} campo={`d${d}_entregou`} valor={o} rotulo={o} />)}
          <Txt ctx={ctx} campo={`d${d}_entregou_outra`} curto placeholder="outra coisa: …" />
          <p className="mt-7 text-lg font-extrabold" style={{ color: DOURADO }}>{g(4)}</p>
          <p className="text-[15px] leading-7">{g(5)}</p>
          <Txt ctx={ctx} campo={`d${d}_dormir`} linhas={4} />
          <Txt ctx={ctx} campo={`d${d}_jesus`} rotulo={g(6)} linhas={4} />
          <Check1 ctx={ctx} campo={diaConcluidoKey(d)} rotulo={`Dia ${d} concluído`} />
        </div>
      );
    case "aprendi":
      return (
        <div>
          <Titulo>{g(0)}</Titulo>
          {[1, 2, 3, 4].map((i) => <Txt key={i} ctx={ctx} campo={`aprendi_${i}`} rotulo={g(i)} linhas={3} />)}
        </div>
      );
    case "oracoes":
      return <Oracoes ctx={ctx} titulo={g(0)} sub={g(1)} resp={g(2)} />;
    default:
      return <Leitura linhas={p.linhas} />;
  }
}

function Oracoes({ ctx, titulo, sub, resp }: { ctx: Ctx; titulo: string; sub: string; resp: string }) {
  const lista: Oracao[] = Array.isArray(ctx.r["oracoes"]) ? (ctx.r["oracoes"] as Oracao[]) : [];
  const vazia: Oracao = { pedidoEm: "", pedido: "", respondidoEm: "", resposta: "" };
  const itens = lista.length ? lista : [vazia];
  const salvar = (nova: Oracao[]) => ctx.set("oracoes", nova);
  const mudar = (i: number, parte: Partial<Oracao>) => salvar(itens.map((o, k) => (k === i ? { ...o, ...parte } : o)));
  return (
    <div>
      <Titulo>{titulo}</Titulo>
      <p className="mt-1 text-[15px]">{sub}</p>
      {itens.map((o, i) => (
        <div key={i} className="mt-5 rounded-2xl border p-3" style={{ borderColor: "#d9c9ad", background: "#ffffff66" }}>
          <p className="text-sm font-extrabold" style={{ color: DOURADO }}>Pedi em</p>
          <input type="date" value={o.pedidoEm} onChange={(e) => mudar(i, { pedidoEm: e.target.value })} className={campoCls} style={campoBorda} aria-label="Pedi em" />
          <textarea value={o.pedido} onChange={(e) => mudar(i, { pedido: e.target.value })} rows={2} placeholder="O pedido" className={campoCls} style={campoBorda} />
          <p className="mt-3 text-sm font-extrabold" style={{ color: DOURADO }}>{resp}</p>
          <input type="date" value={o.respondidoEm} onChange={(e) => mudar(i, { respondidoEm: e.target.value })} className={campoCls} style={campoBorda} aria-label="Data da resposta" />
          <textarea value={o.resposta} onChange={(e) => mudar(i, { resposta: e.target.value })} rows={2} placeholder="Como Jesus respondeu" className={campoCls} style={campoBorda} />
          {lista.length > 0 && (
            <button type="button" onClick={() => salvar(itens.filter((_, k) => k !== i))} className="mt-2 inline-flex items-center gap-1 text-xs font-bold opacity-70">
              <Trash2 size={13} /> Apagar
            </button>
          )}
        </div>
      ))}
      <button type="button" onClick={() => salvar([...itens, vazia])} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-3 py-3 text-sm font-extrabold" style={{ borderColor: DOURADO, color: DOURADO }}>
        <Plus size={16} /> Adicionar outra oração
      </button>
    </div>
  );
}
