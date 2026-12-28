import { Link } from "@tanstack/react-router";
import { PasswordInput } from "@/components/PasswordInput";
import { Bookmark, BookOpenText, Crown, ListMusic, Loader2, MessageCircle, Music2, Palette, Share2, Star, X, type LucideIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth, type GateReason } from "@/lib/authContext";
import { shareSite } from "@/lib/shareSite";
import { rememberInviteCode, sendPasswordReset, signInWithEmail, signUpWithEmail } from "@/lib/account";
import { CoffeeCup } from "./Decor";

const OPS_ACCOUNT = "Ops! Para acessar isso você precisa de uma conta.";
const OPS_PRO = "Este conteúdo faz parte da biblioteca completa.";
const START = "Que tal começar agora?";

// Quando a pessoa ainda não tem conta
const REASON_TEXT: Record<GateReason, { title: string; text: string }> = {
  comment: { title: "Quer comentar?", text: `${OPS_ACCOUNT} Crie sua conta grátis para deixar seu comentário, seu testemunho ou seu amém. ${START}` },
  favorite: { title: "Quer guardar nos favoritos?", text: `${OPS_ACCOUNT} Crie sua conta grátis e tenha suas músicas favoritas sempre à mão. ${START}` },
  bookmark: { title: "Quer marcar onde parou?", text: `${OPS_ACCOUNT} Crie sua conta grátis e volte ao livro na página em que parou. ${START}` },
  book: { title: "Quer continuar lendo?", text: `${OPS_ACCOUNT} Crie sua conta grátis para ler o livro inteiro. É rapidinho e não custa nada. ${START}` },
  "book-pro": { title: "Este livro é da biblioteca completa", text: `${OPS_ACCOUNT} Entre ou crie sua conta grátis para continuar. Por R$ 9,90 você lê todos os livros da biblioteca. ${START}` },
  playlist: { title: "Quer criar suas playlists?", text: `${OPS_ACCOUNT} Entre ou crie sua conta grátis. É grátis. ${START}` },
  kids: { title: "Quer baixar as atividades?", text: `${OPS_ACCOUNT} Crie sua conta grátis. Por R$ 9,90 você baixa todos os arquivos de colorir e atividades. ${START}` },
  leave: { title: "A paz do Senhor esteja com você 🙏", text: "Fica mais um pouquinho! Crie sua conta grátis, sem pagar nada, e tenha a Bíblia online, estudos de cada versículo, músicas que tocam o coração e vídeos para compartilhar com quem você ama. Que o seu dia seja melhor. Jesus ama você. 🤍" },
  studio: { title: "Quer criar vídeos?", text: `${OPS_ACCOUNT} Entre ou crie sua conta grátis. É grátis. ${START}` },
  jejum: { title: "Seu diário de jejum e oração ☕", text: "Para fazer o jejum digital, crie sua conta grátis e libere a biblioteca completa. Leia todos os livros e faça quantos jejuns quiser, tudo por R$ 9,90." },
  invite: { title: "Venha tomar um café com a gente ☕", text: "Crie sua conta grátis: favorite músicas, comente, marque a página dos livros e muito mais. Leva 1 minuto." },
  friend: { title: "Você ganhou um convite ☕", text: "Um amigo do time Café, Música e Cristo te convidou! Crie sua conta grátis e é grátis, e sempre será." },
  welcome: { title: "Bem-vindo ao time!", text: "" },
  paid: { title: "Bem-vindo ao time!", text: "" },
  generic: { title: "Entre no Café", text: `${OPS_ACCOUNT} Crie sua conta grátis ou entre. ${START}` },
};

// Quando a pessoa tem conta grátis e tentou algo do plano Pro
const PRO_TEXT: Record<GateReason, { title: string; text: string }> = {
  comment: { title: "Quase lá!", text: "" },
  favorite: { title: "Quase lá!", text: "" },
  bookmark: { title: "Quase lá!", text: "" },
  book: { title: "Este livro é da biblioteca completa", text: `${OPS_PRO} Por R$ 9,90 você lê todos os livros e baixa todos os arquivos. ${START}` },
  "book-pro": { title: "Este livro é da biblioteca completa", text: `${OPS_PRO} Por R$ 9,90 você lê todos os livros e baixa todos os arquivos. ${START}` },
  playlist: { title: "Quer criar suas playlists?", text: "Criar playlists é grátis." },
  kids: { title: "Arquivos para baixar", text: `${OPS_PRO} Baixe todos os arquivos de colorir e atividades por R$ 9,90. ${START}` },
  leave: { title: "A paz do Senhor esteja com você 🙏", text: "" },
  studio: { title: "Criar vídeos", text: "Criar vídeos é grátis." },
  invite: { title: "Biblioteca completa", text: "Leia todos os livros por R$ 9,90." },
  jejum: { title: "Jejum digital e biblioteca completa", text: `Leia todos os livros da biblioteca e faça quantos jejuns quiser, tudo por R$ 9,90. ${START}` },
  friend: { title: "Você ganhou um convite ☕", text: "" },
  paid: { title: "Pagamento confirmado! 👑", text: "Obrigado por apoiar o Café, Música e Cristo. A biblioteca completa está liberada por 30 dias. Veja o que é seu:" },
  welcome: { title: "Bem-vindo! 👑", text: "A biblioteca completa está liberada para você." },
  generic: { title: "Biblioteca completa", text: `${OPS_PRO} Veja o que está incluído. ${START}` },
};

const PLANS_TEXT: Record<GateReason, string> = {
  comment: "",
  favorite: "",
  bookmark: "",
  book: "Este livro faz parte da biblioteca completa.",
  "book-pro": "Este livro faz parte da biblioteca completa.",
  playlist: "",
  kids: "Os arquivos completos fazem parte da biblioteca completa.",
  leave: "",
  studio: "",
  invite: "",
  jejum: "O diário de jejum faz parte da biblioteca completa.",
  friend: "",
  welcome: "",
  paid: "",
  generic: "Veja o que está incluído.",
};

const field =
  "w-full rounded-lg border border-transparent bg-[var(--surface-3)] px-3 py-3 text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand)]";

/** Formulário de cadastro / entrada (usado no pop-up e na página da conta). */
export function AuthForm({ initialMode = "signup", onDone }: { initialMode?: "signup" | "login"; onDone?: () => void }) {
  const [mode, setMode] = useState<"signup" | "login" | "reset">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState(() => {
    try {
      return typeof window !== "undefined" ? (window.localStorage.getItem("cmc-invite") ?? "").toUpperCase() : "";
    } catch {
      return "";
    }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim()) return setError("Digite seu e-mail.");
    if (mode === "signup" && !name.trim()) return setError("Digite seu nome.");
    if (mode !== "reset" && password.length < 6) return setError("A senha precisa ter pelo menos 6 caracteres.");
    setBusy(true);
    try {
      if (mode === "reset") {
        await sendPasswordReset(email);
        setInfo("Enviamos um e-mail com o link para criar uma nova senha.");
      } else if (mode === "login") {
        await signInWithEmail(email, password);
        onDone?.();
      } else {
        if (code.trim()) rememberInviteCode(code);
        const r = await signUpWithEmail(name, email, password);
        if (r.needsConfirm) setInfo("Quase lá! Enviamos um e-mail: toque no link para confirmar sua conta e depois entre.");
        else onDone?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível agora. Tente de novo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {mode !== "reset" && (
        <div className="grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-3)] p-1 text-sm font-semibold">
          {(["signup", "login"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setInfo(null);
              }}
              className={`rounded-full py-2 transition ${mode === m ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "text-[var(--text-muted)]"}`}
            >
              {m === "signup" ? "Criar conta grátis" : "Entrar"}
            </button>
          ))}
        </div>
      )}
      {mode === "reset" && <p className="text-sm text-[var(--text-muted)]">Digite seu e-mail e enviaremos o link para criar uma nova senha.</p>}
      {mode === "signup" && (
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" placeholder="Seu nome" className={field} />
      )}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        inputMode="email"
        placeholder="Seu e-mail"
        className={field}
      />
      {mode !== "reset" && (
        <PasswordInput
                    value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          placeholder="Senha (mínimo 6 caracteres)"
          className={field}
        />
      )}
      {mode === "signup" && (
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={20}
          autoCapitalize="characters"
          placeholder="Código de convite (opcional)"
          className={field}
        />
      )}
      {error && <p className="text-sm text-red-400">{error}</p>}
      {info && <p className="text-sm text-[var(--brand)]">{info}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">
        {busy && <Loader2 size={16} className="animate-spin" />}
        {mode === "signup" ? "Criar minha conta grátis" : mode === "login" ? "Entrar" : "Enviar link"}
      </button>
      <div className="flex justify-between text-sm text-[var(--text-muted)]">
        {mode === "login" ? (
          <button type="button" onClick={() => setMode("reset")} className="underline">
            Esqueci a senha
          </button>
        ) : mode === "reset" ? (
          <button type="button" onClick={() => setMode("login")} className="underline">
            Voltar
          </button>
        ) : (
          <span />
        )}
        {mode === "signup" && <span>É grátis e leva 1 minuto.</span>}
      </div>
    </form>
  );
}

type Benefit = { icon: LucideIcon; text: string };

const FREE_BENEFITS: Benefit[] = [
  { icon: Music2, text: "Ouça todas as músicas e ministrações" },
  { icon: BookOpenText, text: "Leia os livros gratuitos da biblioteca" },
  { icon: Bookmark, text: "Marque a página onde parou" },
  { icon: Star, text: "Favorite músicas e ministrações" },
  { icon: MessageCircle, text: "Comente com seu nome e foto" },
  { icon: ListMusic, text: "Crie suas próprias playlists" },
  { icon: Palette, text: "Crie vídeos com versículos e músicas" },
];
const PRO_BENEFITS: Benefit[] = [
  { icon: BookOpenText, text: "Leia todos os livros da biblioteca" },
  { icon: Palette, text: "Baixe todos os arquivos de colorir e atividades" },
];

function BenefitList({ items }: { items: Benefit[] }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((b) => (
        <li key={b.text} className="flex items-center gap-3 text-[15px] leading-snug">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)]/15 text-[var(--brand)]">
            <b.icon size={16} />
          </span>
          {b.text}
        </li>
      ))}
    </ul>
  );
}

/** Planos: Grátis e Pro, cada um no seu cartão. */
export function PlansView({ reason = "generic", compact = false }: { reason?: GateReason; compact?: boolean }) {
  const { plan, openAuth, closeGate, session, refreshProfile, profile } = useAuth();
  const [copied, setCopied] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [pix, setPix] = useState<{ code: string; qr: string | null } | null>(null);
  const [pixCopied, setPixCopied] = useState(false);
  const payPix = async () => {
    if (!session) {
      openAuth(reason, "signup");
      return;
    }
    setPaying(true);
    setPayError(null);
    try {
      const res = await fetch("/api/pix", { method: "POST", headers: { authorization: `Bearer ${session.access_token}` } });
      const data = (await res.json()) as { code?: string; qr?: string | null; error?: string };
      if (!res.ok || !data.code) throw new Error(data.error ?? "Não foi possível gerar o Pix.");
      try {
        window.localStorage.setItem("cmc-pix-base", profile?.plan_until ?? "");
      } catch {
        /* sem armazenamento */
      }
      setPix({ code: data.code, qr: data.qr ?? null });
      // confere o plano a cada poucos segundos até o pagamento ser confirmado
      let n = 0;
      const t = window.setInterval(() => {
        void refreshProfile();
        if (++n >= 60) window.clearInterval(t);
      }, 5000);
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "Não foi possível gerar o Pix.");
    } finally {
      setPaying(false);
    }
  };
  const note = PLANS_TEXT[reason];
  const isPro = plan === "pro";
  return (
    <div className="space-y-4">
      {isPro && (
        <div className="flex items-center gap-3 rounded-2xl bg-amber-400/15 p-4 ring-1 ring-amber-400/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950">
            <Crown size={20} />
          </span>
          <div>
            <p className="font-extrabold">Biblioteca liberada ☕</p>
            <p className="text-sm text-[var(--text-muted)]">Tudo está liberado para você. Obrigado por fazer parte!</p>
          </div>
        </div>
      )}
      {note && !isPro && (
        <p className="rounded-xl bg-[var(--brand)]/15 px-4 py-3 text-sm font-semibold text-[var(--brand)]">{note}</p>
      )}

      {/* PRO */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-400/50 bg-gradient-to-b from-amber-400/10 to-transparent p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-2xl font-extrabold">
              <Crown size={22} className="text-amber-400" /> Biblioteca completa
            </p>
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">Tudo do grátis, e mais:</p>
          </div>
          {isPro ? (
            <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950">Ativo</span>
          ) : (
            <span className="rounded-full bg-[var(--on)]/10 px-3 py-1 text-xs font-semibold">R$ 9,90 / 30 dias</span>
          )}
        </div>
        <BenefitList items={PRO_BENEFITS} />
        {(
          <>
            <p className="mt-5 text-sm text-[var(--text-muted)]">R$ 9,90 por Pix e a biblioteca completa fica liberada por 30 dias. Para continuar, é só pagar de novo.</p>
            {pix ? (
              <div className="mt-3 rounded-2xl bg-[var(--on)]/5 p-4 text-center">
                <p className="font-bold">Pague R$ 9,90 por Pix</p>
                {pix.qr && <img alt="QR Code do Pix" src={`data:image/png;base64,${pix.qr}`} className="mx-auto mt-3 h-44 w-44 rounded-xl bg-white p-2" />}
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(pix.code).then(() => {
                      setPixCopied(true);
                      window.setTimeout(() => setPixCopied(false), 2500);
                    });
                  }}
                  className="btn btn-primary mt-3 w-full justify-center"
                >
                  {pixCopied ? "Código copiado!" : "Copiar código Pix (copia e cola)"}
                </button>
                <p className="mt-2 text-xs text-[var(--text-muted)]">Abra o app do seu banco, escolha Pix e cole o código. Assim que pagar, a biblioteca libera sozinha (pode levar alguns segundos).</p>
              </div>
            ) : (
              <button type="button" onClick={() => void payPix()} disabled={paying} className="btn btn-primary mt-3 w-full justify-center disabled:opacity-60">
                {paying ? <Loader2 size={18} className="animate-spin" /> : <Crown size={18} />} {isPro ? "Renovar mais 30 dias (Pix)" : "Liberar a biblioteca (Pix)"}
              </button>
            )}
            {payError && <p className="mt-2 text-center text-sm text-red-400">{payError}</p>}
            {!session && <p className="mt-2 text-center text-xs text-[var(--text-muted)]">Primeiro crie sua conta grátis; depois é só pagar.</p>}
          </>
        )}
      </section>

      {/* GRÁTIS */}
      <section className="rounded-3xl border border-[var(--stroke)] bg-[var(--surface-2)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-2xl font-extrabold">Grátis</p>
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">Só criar a conta, sem pagar nada.</p>
          </div>
          {plan === "free" && <span className="rounded-full bg-[var(--brand)] px-3 py-1 text-xs font-bold text-[var(--brand-ink)]">Seu plano</span>}
        </div>
        <BenefitList items={FREE_BENEFITS} />
        {plan === "visitor" && (
          <button type="button" onClick={() => openAuth(reason, "signup")} className="btn btn-primary mt-5 w-full justify-center">
            Criar conta grátis
          </button>
        )}
      </section>

      {!compact && (
        <button
          type="button"
          onClick={async () => {
            const r = await shareSite();
            if (r === "copied") {
              setCopied(true);
              setTimeout(() => setCopied(false), 2500);
            }
          }}
          className="btn btn-outline w-full justify-center gap-2"
        >
          <Share2 size={16} /> {copied ? "Link copiado!" : "Compartilhar o site com um amigo"}
        </button>
      )}
      {compact && (
        <Link to="/planos" onClick={closeGate} className="block text-center text-sm text-[var(--text-muted)] underline">
          Ver a página completa dos planos
        </Link>
      )}
    </div>
  );
}

/** Pop-ups que aparecem quando a pessoa tenta algo que pede conta ou plano. */
export function AuthModals() {
  const { gate, closeGate, plan, profile, openPlans } = useAuth();
  // volta do pagamento por Pix: quando o Pro é liberado, mostra a tela de boas-vindas
  const until = profile?.plan_until ?? "";
  useEffect(() => {
    if (plan !== "pro") return;
    try {
      const base = window.localStorage.getItem("cmc-pix-base");
      if (base !== null && base !== until) {
        window.localStorage.removeItem("cmc-pix-base");
        openPlans("paid");
      }
    } catch {
      /* sem armazenamento */
    }
  }, [plan, until, openPlans]);
  if (!gate) return null;
  const welcome = gate.reason === "welcome" || gate.reason === "paid";
  const isPlans = gate.kind === "plans" && !welcome;
  const t = welcome ? PRO_TEXT.welcome :  isPlans ? PRO_TEXT[gate.reason] : REASON_TEXT[gate.reason];
  return (
    <div className="theme-dark fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button type="button" aria-label="Fechar" onClick={closeGate} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-label={t.title}
        className="dark-scroll relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[var(--surface)] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl ring-1 ring-[var(--on)]/10 animate-in slide-in-from-bottom duration-300 sm:rounded-[2rem]"
      >
        <button type="button" onClick={closeGate} aria-label="Fechar" className="absolute right-3 top-3 z-10 rounded-full bg-black/20 p-2 hover:bg-[var(--on)]/10">
          <X size={18} />
        </button>
        <div className="bg-gradient-to-b from-[var(--brand)]/20 to-transparent px-6 pb-2 pt-8 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface-2)] ring-1 ring-[var(--brand)]/40">
            <CoffeeCup className="h-12 w-12 text-[var(--brand)]" />
          </span>
          <p className="mt-4 text-2xl font-extrabold leading-tight">{t.title}</p>
          {t.text && <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-muted)]">{t.text}</p>}
        </div>
        <div className="px-6 pt-3">
          {welcome ? (
            <>
              <BenefitList items={PRO_BENEFITS} />
              <button type="button" onClick={closeGate} className="btn btn-primary mt-5 w-full justify-center">
                <Crown size={17} /> Começar a aproveitar
              </button>
            </>
          ) : isPlans ? (
            <>
              <BenefitList items={PRO_BENEFITS} />
              <p className="mt-4 text-center text-sm text-[var(--text-muted)]">R$ 9,90 a cada 30 dias, pago por Pix.</p>
              <Link to="/planos" onClick={closeGate} className="btn btn-primary mt-3 w-full justify-center">
                <Crown size={17} /> Liberar a biblioteca
              </Link>
              <button type="button" onClick={closeGate} className="mt-2 w-full py-2 text-sm text-[var(--text-muted)]">
                Agora não
              </button>
            </>
          ) : (
            <>
              <AuthForm initialMode={gate.mode ?? "signup"} onDone={closeGate} />
              <button type="button" onClick={closeGate} className="mt-2 w-full py-2 text-sm text-[var(--text-muted)]">
                Agora não
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
