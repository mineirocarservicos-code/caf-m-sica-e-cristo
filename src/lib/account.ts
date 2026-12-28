// Conta do leitor: cadastro, entrada, perfil, favoritos e marcador de página.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "./db";
import { useAuth, type Profile } from "./authContext";

export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou senha incorretos.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Este e-mail já tem conta. Toque em “Entrar”.";
  if (m.includes("password") && (m.includes("least") || m.includes("weak") || m.includes("short")))
    return "A senha precisa ter pelo menos 6 caracteres.";
  if (m.includes("email") && m.includes("invalid")) return "Confira o e-mail digitado.";
  if (m.includes("not confirmed")) return "Confirme seu e-mail pelo link que enviamos e tente de novo.";
  if (m.includes("rate") || m.includes("too many")) return "Muitas tentativas. Espere um minutinho.";
  if (m.includes("fetch") || m.includes("network") || m.includes("timeout") || m.includes("503") || m.includes("unavailable") || m.includes("paused"))
    return "O servidor não respondeu agora. Espere um minuto e tente de novo.";
  return "Não foi possível agora. Tente de novo.";
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<{ needsConfirm: boolean }> {
  const { data, error } = await db().auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { name: name.trim() },
      ...(typeof window !== "undefined" ? { emailRedirectTo: `${window.location.origin}/conta` } : {}),
    },
  });
  if (error) throw new Error(friendlyAuthError(error.message));
  // sem sessão = o e-mail precisa ser confirmado antes de entrar
  return { needsConfirm: !data.session };
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  const { error } = await db().auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await db().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/conta`,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export async function setNewPassword(password: string): Promise<void> {
  const { error } = await db().auth.updateUser({ password });
  if (error) throw new Error(friendlyAuthError(error.message));
}

const BASE_COLS = "user_id,email,name,photo,interests,city,state,birthday,whatsapp,plan,plan_until";
const PROFILE_COLS = `${BASE_COLS},bio,music_styles,book_styles,created_at`;

async function selectProfile(userId: string): Promise<{ data: Profile | null; error: string | null }> {
  const client = db();
  let r = await client.from("profiles").select(PROFILE_COLS).eq("user_id", userId).maybeSingle();
  // se a coluna nova ainda não existe no banco, lê sem ela
  if (r.error) r = await client.from("profiles").select(BASE_COLS).eq("user_id", userId).maybeSingle();
  return { data: (r.data as Profile | null) ?? null, error: r.error ? r.error.message : null };
}

/** Busca o perfil; se for a primeira vez, cria um com o nome do cadastro. Em caso de problema, avisa (não fica mudo). */
export async function ensureProfile(user: {
  id: string;
  email?: string | undefined;
  user_metadata?: Record<string, unknown> | undefined;
}): Promise<Profile> {
  const first = await selectProfile(user.id);
  if (first.data) return first.data;
  if (first.error) throw new Error(first.error);
  const metaName = typeof user.user_metadata?.["name"] === "string" ? (user.user_metadata["name"] as string) : "";
  const name = (metaName || user.email?.split("@")[0] || "").slice(0, 60);
  const ins = await db().from("profiles").insert({ user_id: user.id, email: user.email ?? null, name });
  // 23505 = já existia (outra aba criou ao mesmo tempo): segue e lê
  if (ins.error && ins.error.code !== "23505") throw new Error(ins.error.message);
  // conta nova: avisa o administrador (push e e-mail); falhas aqui não atrapalham a pessoa
  if (!ins.error) {
    void db()
      .auth.getSession()
      .then(({ data }) =>
        fetch("/api/novo-cadastro", { method: "POST", headers: { authorization: `Bearer ${data.session?.access_token ?? ""}` } }),
      )
      .catch(() => undefined);
  }
  const again = await selectProfile(user.id);
  if (again.data) return again.data;
  throw new Error(again.error ?? "Perfil não encontrado.");
}

export type ProfileEdit = Pick<Profile, "name" | "photo" | "interests" | "city" | "state" | "birthday" | "whatsapp"> & {
  bio?: string | null;
  music_styles?: string[] | null;
  book_styles?: string[] | null;
};

export async function saveProfile(userId: string, v: ProfileEdit, email?: string | null): Promise<void> {
  const client = db();
  const base = {
    name: v.name.trim().slice(0, 60),
    photo: v.photo,
    interests: v.interests,
    city: v.city?.trim() || null,
    state: v.state || null,
    birthday: v.birthday || null,
    whatsapp: v.whatsapp?.trim() || null,
  };
  const clean = (x: string | null | undefined, n: number) => x?.trim().slice(0, n) || null;
  const withBio = {
    ...base,
    bio: clean(v.bio, 300),
    music_styles: v.music_styles ?? [],
    book_styles: v.book_styles ?? [],
  };
  let r = await client.from("profiles").update(withBio).eq("user_id", userId).select("user_id");
  if (r.error) r = await client.from("profiles").update(base).eq("user_id", userId).select("user_id");
  if (r.error) throw new Error(`Não foi possível salvar: ${r.error.message}`);
  if (!r.data?.length) {
    // o perfil ainda não existia: cria agora
    const ins = await client.from("profiles").insert({ user_id: userId, email: email ?? null, ...base });
    if (ins.error) throw new Error(`Não foi possível salvar: ${ins.error.message}`);
  }
}

export class PhotoError extends Error {}

const PHOTO_MAX_MB = 20;

/** Reduz a foto para uma miniatura quadrada (guardada no perfil, usada nos comentários e na credencial). */
export async function resizePhoto(file: File, size = 320): Promise<string> {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const heic = /heic|heif/.test(type) || /\.(heic|heif)$/.test(name);
  const okType = /^image\/(png|jpe?g|webp|gif|bmp)$/.test(type) || /\.(png|jpe?g|webp|gif|bmp)$/.test(name);
  if (file.size > PHOTO_MAX_MB * 1024 * 1024) {
    throw new PhotoError(`A foto é grande demais (máximo ${PHOTO_MAX_MB} MB). Escolha outra foto.`);
  }
  if (!okType && !heic) {
    throw new PhotoError("Formato não suportado. Use uma foto em JPG ou PNG. Escolha outra foto.");
  }

  let source: CanvasImageSource & { width: number; height: number };
  try {
    // respeita a rotação da foto (celular)
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      source = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error("decode"));
        i.src = url;
      });
    } catch {
      throw new PhotoError(
        heic
          ? "Esse formato de foto do iPhone (HEIC) não abre aqui. Escolha outra foto em JPG ou PNG."
          : "Não consegui abrir essa foto. Ela pode estar danificada. Escolha outra foto.",
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const sw = (source as ImageBitmap).width || (source as HTMLImageElement).naturalWidth;
  const sh = (source as ImageBitmap).height || (source as HTMLImageElement).naturalHeight;
  if (!sw || !sh) throw new PhotoError("Não consegui abrir essa foto. Escolha outra foto.");
  const side = Math.min(sw, sh);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoError("Não consegui preparar a foto. Tente de novo.");
  // fundo claro: PNG com transparência não vira preto no JPEG
  ctx.fillStyle = "#f4f0e8";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(source, (sw - side) / 2, (sh - side) / 2, side, side, 0, 0, size, size);
  let q = 0.82;
  let out = canvas.toDataURL("image/jpeg", q);
  while (out.length > 55000 && q > 0.4) {
    q -= 0.1;
    out = canvas.toDataURL("image/jpeg", q);
  }
  return out;
}

// ---------------- Favoritos ----------------

export function useFavorite(songId: string | null | undefined) {
  const { session } = useAuth();
  const uid = session?.user.id;
  const queryClient = useQueryClient();
  const key = ["favorite", uid, songId];
  const query = useQuery({
    queryKey: key,
    enabled: !!uid && !!songId,
    queryFn: async () => {
      const { data } = await db()
        .from("song_favorites")
        .select("song_id")
        .eq("user_id", uid!)
        .eq("song_id", songId!)
        .maybeSingle();
      return !!data;
    },
  });
  const mutation = useMutation({
    mutationFn: async (next: boolean) => {
      const t = db().from("song_favorites");
      const { error } = next
        ? await t.upsert({ user_id: uid!, song_id: songId! }, { onConflict: "user_id,song_id", ignoreDuplicates: true })
        : await t.delete().eq("user_id", uid!).eq("song_id", songId!);
      if (error) throw new Error(error.message);
      return next;
    },
    onMutate: async (next) => {
      const prev = queryClient.getQueryData<boolean>(key);
      queryClient.setQueryData(key, next);
      return { prev };
    },
    onError: (_e, _v, ctx) => queryClient.setQueryData(key, ctx?.prev ?? false),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["my-favorites"] }),
  });
  return {
    favorite: query.data ?? false,
    toggle: () => mutation.mutate(!(query.data ?? false)),
  };
}

export type FavoriteSong = { id: string; slug: string; title: string };

export function useMyFavorites() {
  const { session } = useAuth();
  const uid = session?.user.id;
  return useQuery({
    queryKey: ["my-favorites", uid],
    enabled: !!uid,
    queryFn: async (): Promise<FavoriteSong[]> => {
      const { data, error } = await db()
        .from("song_favorites")
        .select("created_at, songs(id, slug, title)")
        .eq("user_id", uid!)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) return [];
      const rows = (data ?? []) as unknown as { songs: FavoriteSong | FavoriteSong[] | null }[];
      return rows
        .map((r) => (Array.isArray(r.songs) ? r.songs[0] : r.songs))
        .filter((s): s is FavoriteSong => !!s);
    },
  });
}

// ---------------- Marcador de página ----------------

export function useBookmark(bookId: string | null | undefined) {
  const { session } = useAuth();
  const uid = session?.user.id;
  const queryClient = useQueryClient();
  const key = ["bookmark", uid, bookId];
  const query = useQuery({
    queryKey: key,
    enabled: !!uid && !!bookId,
    queryFn: async (): Promise<number | null> => {
      const { data } = await db()
        .from("book_bookmarks")
        .select("page")
        .eq("user_id", uid!)
        .eq("book_id", bookId!)
        .maybeSingle();
      return (data as { page: number } | null)?.page ?? null;
    },
  });
  const mutation = useMutation({
    mutationFn: async (page: number | null) => {
      const t = db().from("book_bookmarks");
      const { error } =
        page === null
          ? await t.delete().eq("user_id", uid!).eq("book_id", bookId!)
          : await t.upsert(
              { user_id: uid!, book_id: bookId!, page, updated_at: new Date().toISOString() },
              { onConflict: "user_id,book_id" },
            );
      if (error) throw new Error(error.message);
      return page;
    },
    onMutate: async (page) => {
      const prev = queryClient.getQueryData<number | null>(key);
      queryClient.setQueryData(key, page);
      return { prev };
    },
    onError: (_e, _v, ctx) => queryClient.setQueryData(key, ctx?.prev ?? null),
  });
  return { page: query.data ?? null, save: (p: number | null) => mutation.mutate(p) };
}

// ---------------- Painel: contas ----------------

export type AccountRow = Profile & { created_at: string };

export async function adminListAccounts(): Promise<AccountRow[]> {
  const { data, error } = await db()
    .from("profiles")
    .select(`${PROFILE_COLS},created_at`)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return (data ?? []) as AccountRow[];
}

export async function adminSetPlan(userId: string, plan: "free" | "pro", until: string | null) {
  const { error } = await db().rpc("admin_set_plan", { p_user: userId, p_plan: plan, p_until: until });
  if (error) throw new Error(error.message);
}

// ---------------- Colaboradores (admins) ----------------

export type AdminRoles = { admins: Set<string>; owners: Set<string>; iAmOwner: boolean };

export async function adminRoles(): Promise<AdminRoles> {
  const client = db();
  const [roles, owner] = await Promise.all([client.rpc("admin_roles"), client.rpc("is_owner")]);
  if (roles.error) throw new Error(roles.error.message);
  const rows = (roles.data ?? []) as { user_id: string; is_owner: boolean }[];
  return {
    admins: new Set(rows.map((r) => r.user_id)),
    owners: new Set(rows.filter((r) => r.is_owner).map((r) => r.user_id)),
    iAmOwner: owner.data === true,
  };
}

export async function adminSetAdmin(userId: string, on: boolean) {
  const { error } = await db().rpc("admin_set_admin", { p_user: userId, p_on: on });
  if (error) throw new Error(error.message);
}

// ---------------- Histórico de leitura (alimenta a credencial) ----------------

export async function markBookOpened(userId: string, bookId: string): Promise<void> {
  // só cria; se já existe, mantém a data da primeira abertura e o "terminou"
  await db()
    .from("book_reads")
    .upsert({ user_id: userId, book_id: bookId }, { onConflict: "user_id,book_id", ignoreDuplicates: true });
}

export async function markBookFinished(userId: string, bookId: string): Promise<void> {
  const client = db();
  await markBookOpened(userId, bookId);
  await client
    .from("book_reads")
    .update({ finished_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .is("finished_at", null);
}

type TitleRel = { title: string } | { title: string }[] | null;
const titleOf = (b: TitleRel) => (Array.isArray(b) ? b[0]?.title : b?.title) ?? "";

/** Lendo agora (abriu ou marcou página e ainda não terminou) e Já li (terminou). */
export function useReadingHistory() {
  const { session } = useAuth();
  const uid = session?.user.id;
  return useQuery({
    queryKey: ["reading-history", uid],
    enabled: !!uid,
    queryFn: async (): Promise<{ reading: string[]; read: string[] }> => {
      const client = db();
      const [reads, marks] = await Promise.all([
        client.from("book_reads").select("opened_at, finished_at, book_id, books(title)").eq("user_id", uid!).order("opened_at", { ascending: false }).limit(50),
        client.from("book_bookmarks").select("updated_at, book_id, books(title)").eq("user_id", uid!).order("updated_at", { ascending: false }).limit(20),
      ]);
      const rows = (reads.data ?? []) as unknown as { finished_at: string | null; book_id: string; books: TitleRel }[];
      const done = new Set(rows.filter((r) => r.finished_at).map((r) => r.book_id));
      const read = rows.filter((r) => r.finished_at).map((r) => titleOf(r.books)).filter(Boolean);
      const reading: string[] = [];
      const seen = new Set<string>();
      const add = (id: string, t: string) => {
        if (!t || done.has(id) || seen.has(id)) return;
        seen.add(id);
        reading.push(t);
      };
      for (const m of (marks.data ?? []) as unknown as { book_id: string; books: TitleRel }[]) add(m.book_id, titleOf(m.books));
      for (const r of rows) if (!r.finished_at) add(r.book_id, titleOf(r.books));
      return { reading, read };
    },
  });
}

// ---------------- Convite Pro ----------------

export async function getMyInvite(): Promise<{ code: string; used: boolean }> {
  const { data, error } = await db().rpc("my_invite");
  if (error) throw new Error(error.message);
  const row = (Array.isArray(data) ? data[0] : data) as { code: string; used: boolean } | undefined;
  if (!row) throw new Error("Convite indisponível.");
  return row;
}

export async function redeemInvite(code: string): Promise<string> {
  const { data, error } = await db().rpc("redeem_invite", { p_code: code });
  if (error) return "error";
  return String(data);
}

export type AdminInvite = {
  code: string;
  inviter_name: string | null;
  inviter_email: string | null;
  invitee_name: string | null;
  invitee_email: string | null;
  used_at: string | null;
  created_at: string;
};

export async function adminListInvites(): Promise<AdminInvite[]> {
  const { data, error } = await db().rpc("admin_invites");
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminInvite[];
}

export const INVITE_MESSAGES: Record<string, string> = {
  invalid: "Código não encontrado. Confira e tente de novo.",
  used: "Este código já foi usado.",
  self: "Você não pode usar o seu próprio código.",
  already_member: "Este código vale só para quem ainda não teve o plano Pro.",
  login: "Entre na sua conta para usar o código.",
  error: "Não foi possível agora. Tente de novo.",
};

export function rememberInviteCode(code: string) {
  try {
    const c = code.trim().toLowerCase().slice(0, 20);
    if (c) window.localStorage.setItem("cmc-invite", c);
  } catch {
    /* sem armazenamento */
  }
}

export type PurchasedProduct = { id: string; slug: string; name: string; image_paths: string[] };

/** Produtos do Recomendo que a pessoa já pagou por Pix (o download fica na página de cada produto). */
export function useMyPurchases() {
  const { session } = useAuth();
  const uid = session?.user.id;
  return useQuery({
    queryKey: ["my-purchases", uid],
    enabled: !!uid,
    queryFn: async (): Promise<PurchasedProduct[]> => {
      const { data: orders } = await db()
        .from("product_orders")
        .select("product_id, paid_at")
        .eq("user_id", uid!)
        .eq("status", "paid")
        .order("paid_at", { ascending: false })
        .limit(200);
      const ids = [...new Set(((orders ?? []) as { product_id: string }[]).map((o) => o.product_id))];
      if (!ids.length) return [];
      const { data } = await db().from("products").select("id, slug, name, image_paths").in("id", ids);
      const rows = (data ?? []) as PurchasedProduct[];
      return ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is PurchasedProduct => !!r);
    },
  });
}
