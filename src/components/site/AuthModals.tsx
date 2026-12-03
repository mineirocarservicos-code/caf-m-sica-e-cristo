import { Link } from "@tanstack/react-router";
import { BookOpenText, Check, Crown, Heart, ListMusic, Loader2, MessageCircle, Bookmark, Palette, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth, type GateReason } from "@/lib/authContext";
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

const FREE_ITEMS = [
  "Ouvir todas as músicas e ministrações",
  "Bíblia, devocional, blog e podcast",
  "Ler os livros liberados",
  "Marcar a página em que parou",
  "Favoritar músicas e ministrações",
  "Comentar com seu nome e foto",
  "Baixar algumas atividades Kids",
];
const PRO_ITEMS = [
  "Tudo do plano grátis",
  "Biblioteca completa: todos os livros",
  "Criar suas próprias playlists",
  "Centenas de atividades Kids para baixar, colorir e pintar",
];

/** Planos e o que cada um libera. */
export function PlansView({ reason = "generic", compact = false }: { reason?: GateReason; compact?: boolean }) {
  const { plan, openAuth, closeGate } = useAuth();
  const note = PLANS_TEXT[reason];
  return (
    <div className="space-y-4">
      {note && <p className="rounded-lg bg-[var(--brand)]/15 px-3 py-2 text-sm font-semibold text-[var(--brand)]">{note}</p>}
      <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        <section className="rounded-2xl border border-[var(--stroke)] bg-[var(--surface-2)] p-4">
          <p className="text-lg font-extrabold">Conta grátis</p>
          <p className="text-sm text-[var(--text-muted)]">R$ 0, para sempre</p>
          <ul className="mt-3 space-y-2 text-sm">
            {FREE_ITEMS.map((t) => (
              <li key={t} className="flex gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-[var(--brand)]" /> {t}
              </li>
            ))}
          </ul>
          {plan === "visitor" ? (
            <button type="button" onClick={() => openAuth(reason, "signup")} className="btn btn-outline mt-4 w-full justify-center">
              Criar conta grátis
            </button>
          ) : (
            <p className="mt-4 text-center text-sm font-semibold text-[var(--brand)]">{plan === "free" ? "Seu plano atual" : "Incluído no Pro"}</p>
          )}
        </section>
        <section className="relative rounded-2xl border-2 border-[var(--brand)] bg-[var(--surface-2)] p-4">
          <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-[var(--brand)] px-3 py-1 text-xs font-bold text-[var(--brand-ink)]">
            <Crown size={12} /> Pro
          </span>
          <p className="text-lg font-extrabold">Plano Pro</p>
          <p className="text-sm text-[var(--text-muted)]">Assinatura mensal por Pix</p>
          <ul className="mt-3 space-y-2 text-sm">
            {PRO_ITEMS.map((t) => (
              <li key={t} className="flex gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-[var(--brand)]" /> {t}
              </li>
            ))}
          </ul>
          {plan === "pro" ? (
            <p className="mt-4 text-center text-sm font-semibold text-[var(--brand)]">Seu plano atual ☕</p>
          ) : (
            <>
              <button type="button" disabled className="btn btn-primary mt-4 w-full justify-center opacity-70">
                Assinar o Pro — em breve
              </button>
              <p className="mt-2 text-center text-xs text-[var(--text-muted)]">
                Estamos preparando o pagamento por Pix. Crie sua conta grátis agora e você será avisado.
              </p>
            </>
          )}
        </section>
      </div>
      {!compact && (
        <ul className="grid grid-cols-2 gap-2 text-xs text-[var(--text-muted)] sm:grid-cols-5">
          {[
            [BookOpenText, "Livros"],
            [Bookmark, "Marcador"],
            [Heart, "Favoritos"],
            [MessageCircle, "Comentários"],
            [ListMusic, "Playlists"],
            [Palette, "Kids"],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Heart;
            return (
              <li key={label as string} className="flex items-center gap-1.5">
                <I size={14} className="text-[var(--brand)]" /> {label as string}
              </li>
            );
          })}
        </ul>
      )}
      {compact && (
        <Link to="/planos" onClick={closeGate} className="block text-center text-sm underline text-[var(--text-muted)]">
          Ver todos os detalhes dos planos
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
