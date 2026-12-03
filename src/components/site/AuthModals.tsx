import { Link } from "@tanstack/react-router";
import { Bookmark, BookOpenText, Crown, ListMusic, Loader2, MessageCircle, Music2, Palette, Share2, Star, X, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth, type GateReason } from "@/lib/authContext";
import { shareSite } from "@/lib/shareSite";
import { sendPasswordReset, signInWithEmail, signUpWithEmail } from "@/lib/account";
import { CoffeeCup } from "./Decor";

const REASON_TEXT: Record<GateReason, { title: string; text: string }> = {
  comment: { title: "Quer comentar?", text: "Crie sua conta grátis para deixar seu comentário, seu testemunho ou seu amém." },
  favorite: { title: "Quer guardar nos favoritos?", text: "Crie sua conta grátis e tenha suas músicas e ministrações favoritas sempre à mão." },
  bookmark: { title: "Quer marcar onde parou?", text: "Crie sua conta grátis e volte ao livro exatamente na página em que parou." },
  book: { title: "Quer ler os livros?", text: "Crie sua conta grátis para folhear os livros liberados da nossa biblioteca." },
  "book-pro": { title: "Este livro é do plano Pro", text: "Entre ou crie sua conta grátis. O plano Pro libera a biblioteca inteira." },
  playlist: { title: "Quer criar suas playlists?", text: "Entre ou crie sua conta grátis. Criar playlists faz parte do plano Pro." },
  kids: { title: "Quer baixar as atividades?", text: "Crie sua conta grátis para baixar atividades. O plano Pro libera centenas delas." },
  generic: { title: "Entre no Café", text: "Crie sua conta grátis ou entre para continuar." },
};

const PLANS_TEXT: Record<GateReason, string> = {
  comment: "",
  favorite: "",
  bookmark: "",
  book: "Este livro faz parte do plano Pro.",
  "book-pro": "Este livro faz parte do plano Pro.",
  playlist: "Criar playlists faz parte do plano Pro.",
  kids: "As atividades completas fazem parte do plano Pro.",
  generic: "Veja o que cada plano libera.",
};

const field =
  "w-full rounded-lg border border-transparent bg-[var(--surface-3)] px-3 py-3 text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand)]";

/** Formulário de cadastro / entrada (usado no pop-up e na página da conta). */
export function AuthForm({ initialMode = "signup", onDone }: { initialMode?: "signup" | "login"; onDone?: () => void }) {
  const [mode, setMode] = useState<"signup" | "login" | "reset">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          placeholder="Senha (mínimo 6 caracteres)"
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
  { icon: BookOpenText, text: "Leia os livros liberados" },
  { icon: Bookmark, text: "Marque a página onde parou" },
  { icon: Star, text: "Favorite músicas e ministrações" },
  { icon: MessageCircle, text: "Comente com seu nome e foto" },
  { icon: Palette, text: "Baixe algumas atividades Kids" },
];
const PRO_BENEFITS: Benefit[] = [
  { icon: BookOpenText, text: "Biblioteca completa: todos os livros" },
  { icon: ListMusic, text: "Crie suas próprias playlists" },
  { icon: Palette, text: "Centenas de atividades Kids para baixar, colorir e pintar" },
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
  const { plan, openAuth, closeGate } = useAuth();
  const [copied, setCopied] = useState(false);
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
            <p className="font-extrabold">Você é Pro ☕</p>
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
              <Crown size={22} className="text-amber-400" /> Pro
            </p>
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">Tudo do Grátis, e mais:</p>
          </div>
          {isPro ? (
            <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950">Ativo</span>
          ) : (
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">Em breve</span>
          )}
        </div>
        <BenefitList items={PRO_BENEFITS} />
        {!isPro && (
          <>
            <p className="mt-5 text-sm text-[var(--text-muted)]">R$ 9,90 a cada 30 dias, pago por Pix.</p>
            <button type="button" disabled className="btn btn-primary mt-3 w-full justify-center opacity-60">
              Quero ser Pro
            </button>
            <p className="mt-2 text-center text-xs text-[var(--text-muted)]">
              Estamos preparando o pagamento. Crie sua conta grátis e entre na fila.
            </p>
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
  const { gate, closeGate } = useAuth();
  if (!gate) return null;
  const isPlans = gate.kind === "plans";
  const reasonText = REASON_TEXT[gate.reason];
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Fechar" onClick={closeGate} className="absolute inset-0 bg-black/70" />
      <div
        role="dialog"
        aria-label={isPlans ? "Planos" : reasonText.title}
        className="dark-scroll relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl animate-in slide-in-from-bottom duration-200 sm:rounded-3xl"
      >
        <button type="button" onClick={closeGate} aria-label="Fechar" className="absolute right-3 top-3 rounded-full p-2 hover:bg-white/10">
          <X size={20} />
        </button>
        <div className="mb-4 flex items-center gap-3 pr-8">
          <CoffeeCup className="h-10 w-10 shrink-0 text-[var(--brand)]" />
          <div>
            <p className="text-xl font-extrabold leading-tight">{isPlans ? "Nossos planos" : reasonText.title}</p>
            {!isPlans && <p className="mt-1 text-sm text-[var(--text-muted)]">{reasonText.text}</p>}
          </div>
        </div>
        {isPlans ? <PlansView reason={gate.reason} compact /> : <AuthForm initialMode={gate.mode ?? "signup"} onDone={closeGate} />}
      </div>
    </div>
  );
}
