import { WaitOverlay } from "@/components/site/WaitOverlay";
import { PasswordInput } from "@/components/PasswordInput";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Crown, Download, Heart, Loader2, LogOut, Share2, ShoppingBag } from "lucide-react";
import { downloadBlob } from "@/lib/verseImage";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AuthForm } from "@/components/site/AuthModals";
import { useQuery } from "@tanstack/react-query";
import { INVITE_MESSAGES, getMyInvite, redeemInvite, resizePhoto, saveProfile, setNewPassword, useMyFavorites, useMyPurchases, useReadingHistory } from "@/lib/account";
import { renderMemberCard } from "@/lib/memberCard";
import { ShareSheet } from "@/components/site/ShareSheet";
import { STATES, useAuth } from "@/lib/authContext";
import { useNotice } from "@/lib/notice";
import { MyPlaylists } from "@/components/site/MyPlaylists";
import { useProfileOptions } from "@/lib/profileOptions";

export const Route = createFileRoute("/_site/conta")({
  head: () => ({ meta: [{ title: "Minha conta — Café, Música e Cristo" }, { name: "robots", content: "noindex" }] }),
  component: Conta,
});

const field =
  "w-full rounded-lg border border-transparent bg-[var(--surface-3)] px-3 py-3 text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand)]";

function Conta() {
  const { ready, session, profile, profileLoading, profileError, plan, refreshProfile, signOut } = useAuth();
  const [recovery, setRecovery] = useState(false);
  // volta do Mercado Pago: confere o plano algumas vezes até o aviso do pagamento chegar
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !new URLSearchParams(window.location.search).has("assinatura")) return;
    setPaid(true);
    let n = 0;
    const t = window.setInterval(() => {
      void refreshProfile();
      if (++n >= 8) window.clearInterval(t);
    }, 4000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("cmc-recovery")) setRecovery(true);
    } catch {
      /* sem armazenamento */
    }
  }, []);

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-[var(--brand)]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md px-4 py-8">
        <p className="kicker">Minha conta</p>
        <h1 className="page-title">Entre no Café</h1>
        <p className="mt-2 text-[var(--text-muted)]">Crie sua conta grátis para favoritar, comentar e marcar onde parou nos livros.</p>
        <div className="mt-6 rounded-2xl bg-[var(--surface-2)] p-5">
          <AuthForm />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6 md:px-8">
      <p className="kicker">Minha conta</p>
      <h1 className="page-title">Meu perfil</h1>
      {paid && (
        <p className="mt-3 rounded-xl bg-[var(--brand)]/15 px-4 py-3 text-sm font-semibold text-[var(--brand)]">
          {plan === "pro" ? "Pagamento confirmado! A biblioteca completa está liberada ☕ Obrigado!" : "Recebemos seu retorno do Mercado Pago. Em instantes a biblioteca libera sozinha."}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${plan === "pro" ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)]"}`}
        >
          {plan === "pro" && <Crown size={14} />} {plan === "pro" ? "Biblioteca completa" : "Conta grátis"}
        </span>
        {plan !== "pro" && (
          <Link to="/planos" className="underline text-[var(--text-muted)]">
            Biblioteca completa
          </Link>
        )}
        <span className="text-[var(--text-muted)]">{session.user.email}</span>
        <button type="button" onClick={() => void signOut()} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-1 font-semibold">
          <LogOut size={14} /> Sair
        </button>
      </div>

      {recovery && <NewPassword onDone={() => setRecovery(false)} />}

      {profileLoading ? (
        <p className="mt-6 text-[var(--text-muted)]">Carregando seu perfil…</p>
      ) : (
        <>
          {!profile && (
            <div className="mt-5 rounded-2xl bg-[var(--surface-2)] p-4 text-sm">
              <p className="font-bold">Não consegui carregar seu perfil salvo.</p>
              <p className="mt-1 text-[var(--text-muted)]">
                Você já pode preencher e salvar abaixo. {profileError ? `(Detalhe: ${profileError})` : ""}
              </p>
              <button type="button" onClick={() => void refreshProfile()} className="mt-2 underline">
                Tentar de novo
              </button>
            </div>
          )}
          <ProfileForm key={session.user.id + (profile ? "p" : "n")} onSaved={refreshProfile} />
        </>
      )}

      {profile && <MemberCard />}

      <Purchases />
      <Favorites />
      <MyPlaylists />

      <button
        type="button"
        onClick={() => void signOut()}
        className="btn btn-outline mt-10 inline-flex items-center gap-2"
      >
        <LogOut size={16} /> Sair da conta
      </button>
    </div>
  );
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const { notify } = useNotice();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return notify({ kind: "error", title: "Senha muito curta", text: "A senha precisa ter pelo menos 6 caracteres." });
    setBusy(true);
    try {
      await setNewPassword(pw);
      try {
        window.sessionStorage.removeItem("cmc-recovery");
      } catch {
        /* sem armazenamento */
      }
      onDone();
      notify({ kind: "success", title: "Senha alterada!", text: "Sua nova senha já está valendo." });
    } catch (err) {
      notify({ kind: "error", title: "Não consegui salvar a senha", text: err instanceof Error ? err.message : "Tente de novo." });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="mt-5 space-y-2 rounded-2xl bg-[var(--surface-2)] p-4">
      <p className="font-bold">Crie sua nova senha</p>
      <PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Nova senha" autoComplete="new-password" className={field} />
      <button type="submit" disabled={busy} className="btn btn-primary">
        Salvar nova senha
      </button>
    </form>
  );
}

function ProfileForm({ onSaved }: { onSaved: () => Promise<void> }) {
  const { profile, session } = useAuth();
  const { notify } = useNotice();
  const options = useProfileOptions();
  const p = profile ?? {
    name:
      (typeof session?.user.user_metadata?.["name"] === "string" ? (session.user.user_metadata["name"] as string) : "") ||
      session?.user.email?.split("@")[0] ||
      "",
    photo: null,
    interests: [] as string[],
    city: null,
    state: null,
    birthday: null,
    whatsapp: null,
    bio: null,
    music_styles: [] as string[],
    book_styles: [] as string[],
  };
  const [name, setName] = useState(p.name);
  const [bio, setBio] = useState(p.bio ?? "");
  const [musicStyles, setMusicStyles] = useState<string[]>(p.music_styles ?? []);
  const [bookStyles, setBookStyles] = useState<string[]>(p.book_styles ?? []);
  const [photo, setPhoto] = useState<string | null>(p.photo);
  const [interests, setInterests] = useState<string[]>(p.interests ?? []);
  const [city, setCity] = useState(p.city ?? "");
  const [state, setState] = useState(p.state ?? "");
  const [birthday, setBirthday] = useState(p.birthday ?? "");
  const [whatsapp, setWhatsapp] = useState(p.whatsapp ?? "");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const values = (ph: string | null) => ({
    name: name.trim() || p.name,
    photo: ph,
    interests,
    city,
    state: state || null,
    birthday: birthday || null,
    whatsapp,
    bio,
    music_styles: musicStyles,
    book_styles: bookStyles,
  });

  // a foto é salva na hora (sem precisar tocar em "Salvar perfil")
  const persistPhoto = async (next: string | null) => {
    const before = photo;
    setPhoto(next);
    try {
      await saveProfile(session!.user.id, values(next), session!.user.email);
      await onSaved();
      notify({ kind: "success", title: next ? "Foto atualizada!" : "Foto removida", text: next ? "Ficou linda! Ela já aparece no seu perfil e nos comentários." : undefined });
    } catch (err) {
      setPhoto(before);
      notify({ kind: "error", title: "Não consegui salvar a foto", text: err instanceof Error ? err.message : "Tente de novo." });
    }
  };

  const pick = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    // limpa o campo: assim dá para escolher a mesma foto (ou outra) de novo
    input.value = "";
    if (!file) return;
    try {
      await persistPhoto(await resizePhoto(file));
    } catch (err) {
      notify({
        kind: "error",
        title: "Não consegui adicionar essa foto",
        text: err instanceof Error ? err.message : "Escolha outra foto.",
      });
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return notify({ kind: "error", title: "Falta o seu nome", text: "Digite o nome que vai aparecer no seu perfil." });
    setBusy(true);
    try {
      await saveProfile(session!.user.id, { name, photo, interests, city, state: state || null, birthday: birthday || null, whatsapp, bio, music_styles: musicStyles, book_styles: bookStyles }, session!.user.email);
      await onSaved();
      notify({ kind: "success", title: "Perfil salvo com sucesso!", text: "Sua credencial de membro já está atualizada." });
    } catch (err) {
      notify({ kind: "error", title: "Não consegui salvar", text: err instanceof Error ? err.message : "Tente de novo." });
    } finally {
      setBusy(false);
    }
  };


  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-label="Trocar foto"
          className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--surface-2)] text-3xl font-bold uppercase text-[var(--brand)]"
        >
          {photo ? <img src={photo} alt="Sua foto" className="h-full w-full object-cover" /> : (name.trim().charAt(0) || "☕")}
          <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
            <Camera size={16} />
          </span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => void pick(e.currentTarget)} />
        <div className="text-sm text-[var(--text-muted)]">
          Sua foto aparece nos comentários.
          {photo && (
            <button type="button" onClick={() => void persistPhoto(null)} className="ml-2 underline">
              Tirar foto
            </button>
          )}
        </div>
      </div>

      <label className="block text-sm font-semibold">
        Nome que aparece para os outros
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={`${field} mt-1 font-normal`} />
      </label>

      <label className="block text-sm font-semibold">
        Sobre mim
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={300}
          rows={3}
          placeholder="Conte um pouco sobre você…"
          className={`${field} mt-1 font-normal`}
        />
        <span className="mt-1 block text-right text-xs font-normal text-[var(--text-muted)]">{bio.length}/300</span>
      </label>

      <Chips legend="Temas que eu gosto" options={options.theme} value={interests} onChange={setInterests} />

      <Chips legend="Tipo de música que eu amo" options={options.music} value={musicStyles} onChange={setMusicStyles} />
      <Chips legend="Tipo de livro que eu amo" options={options.book} value={bookStyles} onChange={setBookStyles} />

      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <label className="block text-sm font-semibold">
          Cidade
          <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} className={`${field} mt-1 font-normal`} />
        </label>
        <label className="block text-sm font-semibold">
          Estado
          <select value={state} onChange={(e) => setState(e.target.value)} className={`${field} mt-1 font-normal`}>
            <option value="">—</option>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-semibold">
        Aniversário
        <input type="date" value={birthday} onChange={(e) => setBirthday(e.target.value)} className={`${field} mt-1 font-normal`} />
      </label>

      <label className="block text-sm font-semibold">
        WhatsApp
        <input
          type="tel"
          inputMode="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          maxLength={30}
          placeholder="(11) 90000-0000"
          className={`${field} mt-1 font-normal`}
        />
      </label>

      <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">
        {busy && <Loader2 size={16} className="animate-spin" />} Salvar perfil
      </button>
    </form>
  );
}

function Purchases() {
  const q = useMyPurchases();
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        <ShoppingBag size={18} className="text-[var(--brand)]" /> Meus produtos comprados
      </h2>
      {q.isLoading ? (
        <p className="mt-2 text-sm text-[var(--text-muted)]">Carregando…</p>
      ) : !q.data?.length ? (
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Livros e ebooks que você comprar por Pix no <Link to="/recomendo" className="underline">Recomendo</Link> ficam salvos aqui, para baixar quando quiser.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--stroke)]">
          {q.data.map((p) => (
            <li key={p.id}>
              <Link to="/recomendo/$slug" params={{ slug: p.slug }} className="flex items-center justify-between gap-3 py-3 font-medium hover:text-[var(--brand)]">
                <span>{p.name}</span>
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--brand)]"><Download size={16} /> Baixar</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Favorites() {
  const q = useMyFavorites();
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        <Heart size={18} className="text-[var(--brand)]" /> Meus favoritos
      </h2>
      {q.isLoading ? (
        <p className="mt-2 text-sm text-[var(--text-muted)]">Carregando…</p>
      ) : !q.data?.length ? (
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Quando você favoritar uma música ou ministração, ela aparece aqui.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--stroke)]">
          {q.data.map((s) => (
            <li key={s.id}>
              <Link to="/m/$slug" params={{ slug: s.slug }} className="block py-3 font-medium hover:text-[var(--brand)]">
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function MemberCard() {
  const { profile, plan } = useAuth();
  const { notify } = useNotice();
  const history = useReadingHistory();
  const isPro = false; // convites de Pro desativados por enquanto
  const inviteQ = useQuery({ queryKey: ["my-invite"], enabled: isPro, queryFn: getMyInvite, staleTime: 60_000, retry: 1 });
  const invite = isPro && inviteQ.data && !inviteQ.data.used ? inviteQ.data : null;
  const [preview, setPreview] = useState<string | null>(null);
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const p = profile!;
  const data = {
    name: p.name,
    photo: p.photo,
    since: p.created_at ?? null,
    interests: p.interests ?? [],
    place: [p.city?.trim(), p.state].filter(Boolean).join(", "),
    birthday: p.birthday ? `${p.birthday.slice(8, 10)}/${p.birthday.slice(5, 7)}` : "",
    musicStyle: (p.music_styles ?? []).join(", "),
    bookStyle: (p.book_styles ?? []).join(", "),
    readingNow: (history.data?.reading ?? []).slice(0, 2).join(", "),
    booksRead: (history.data?.read ?? []).slice(0, 4).join(", "),
    host: typeof window !== "undefined" ? window.location.host : "",
    invite: !!invite,
  };
  const key = JSON.stringify(data);
  const getImage = () => renderMemberCard(data);

  useEffect(() => {
    let url: string | null = null;
    let dead = false;
    void renderMemberCard(data)
      .then((b) => {
        if (dead) return;
        url = URL.createObjectURL(b);
        setPreview(url);
      })
      .catch(() => undefined);
    return () => {
      dead = true;
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <section className="mt-10">
      <h2 className="text-lg font-extrabold">Sua credencial de membro ☕</h2>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Você faz parte do time Café, Música e Cristo! Ela se monta sozinha com o seu perfil e a sua leitura. Compartilhe no Status do WhatsApp ou baixe a imagem.
      </p>
      {isPro && inviteQ.data && (
        <p className="mt-3 rounded-xl bg-amber-400/15 px-4 py-3 text-sm ring-1 ring-amber-400/40">
          <Crown size={14} className="mr-1 inline text-amber-400" />
          {inviteQ.data.used
            ? "Seu convite já foi usado: seu amigo ganhou 30 dias de Pro. Obrigado por espalhar o Café!"
            : `Como você é Pro, pode convidar 1 amigo: ele ganha 30 dias de Pro grátis ao criar a conta pelo seu card, ou digitando o seu código${invite ? `: ${invite.code.toUpperCase()}` : ""}.`}
        </p>
      )}
      <div className="mx-auto mt-4 aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-2xl bg-[var(--surface-2)] ring-1 ring-[var(--on)]/10">
        {preview ? (
          <img src={preview} alt="Sua credencial de membro" className="h-full w-full" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="animate-spin text-[var(--brand)]" />
          </div>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setShare(true)} className="btn btn-primary justify-center gap-2">
          <Share2 size={16} /> {invite ? "Convidar amigo" : "Compartilhar"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              downloadBlob(await getImage(), "credencial-cafe-musica-e-cristo.png");
              notify({ kind: "success", title: "Credencial baixada!", text: "Agora é só postar no seu Status." });
            } catch {
              notify({ kind: "error", title: "Não consegui baixar", text: "Tente de novo em instantes." });
            } finally {
              setBusy(false);
            }
          }}
          className="btn btn-outline justify-center gap-2"
        >
          <Download size={16} /> Baixar PNG
          <WaitOverlay open={busy} title="Gerando a sua imagem…" />
        </button>
      </div>
      <ShareSheet
        open={share}
        onClose={() => setShare(false)}
        payload={{
          title: "Faço parte do time Café, Música e Cristo",
          text: invite
            ? "Faço parte do time Café, Música e Cristo ☕ Te convido: crie sua conta pelo meu link e ganhe 30 dias de plano Pro grátis!"
            : "Faço parte do time Café, Música e Cristo ☕ Venha tomar um café com a gente!",
          url: typeof window !== "undefined" ? (invite ? `${window.location.origin}/?convite=${invite.code}` : window.location.origin) : "",
          getImage,
          imageName: "credencial-cafe-musica-e-cristo.png",
        }}
      />
    </section>
  );
}

function RedeemCode({ onDone }: { onDone: () => Promise<void> }) {
  const { openPlans } = useAuth();
  const { notify } = useNotice();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    const r = await redeemInvite(code.trim().toLowerCase());
    setBusy(false);
    if (r === "ok") {
      await onDone();
      openPlans("welcome");
    } else notify({ kind: "error", title: "Não consegui usar esse código", text: INVITE_MESSAGES[r] ?? INVITE_MESSAGES["error"]! });
  };
  return (
    <form onSubmit={submit} className="mt-8 rounded-2xl bg-[var(--surface-2)] p-4">
      <p className="font-bold">Tem um código de convite?</p>
      <p className="mt-1 text-sm text-[var(--text-muted)]">Digite e ganhe 30 dias de plano Pro grátis.</p>
      <div className="mt-3 flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} placeholder="CÓDIGO" className={`${field} font-semibold tracking-widest`} />
        <button type="submit" disabled={busy} className="btn btn-primary shrink-0">
          {busy ? <Loader2 size={16} className="animate-spin" /> : "Usar"}
        </button>
      </div>
    </form>
  );
}

function Chips({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {[...options, ...value.filter((v) => !options.includes(v))].map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => toggle(o)}
            aria-pressed={value.includes(o)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${value.includes(o) ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-[var(--surface-2)] text-[var(--text-muted)]"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
