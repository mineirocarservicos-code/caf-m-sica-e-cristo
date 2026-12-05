// Categorias do perfil (música, livro e temas), cadastradas no painel.
import { useQuery } from "@tanstack/react-query";
import { db } from "./db";
import { BOOK_STYLES, INTERESTS, MUSIC_STYLES } from "./authContext";

export type OptionKind = "music" | "book" | "theme";
export type ProfileOption = { id: string; kind: OptionKind; label: string; sort_order: number };

export const KIND_TITLE: Record<OptionKind, string> = {
  music: "Tipos de música",
  book: "Tipos de livro",
  theme: "Temas que a pessoa gosta",
};

export async function listAllOptions(): Promise<ProfileOption[]> {
  const { data, error } = await db()
    .from("profile_options")
    .select("id,kind,label,sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as ProfileOption[];
}

export function useProfileOptions() {
  const q = useQuery({ queryKey: ["profile-options"], queryFn: listAllOptions, staleTime: 5 * 60 * 1000, retry: 1 });
  const by = (k: OptionKind) => (q.data ?? []).filter((o) => o.kind === k).map((o) => o.label);
  const pick = (k: OptionKind, fallback: readonly string[]) => (by(k).length ? by(k) : [...fallback]);
  return {
    music: pick("music", MUSIC_STYLES),
    book: pick("book", BOOK_STYLES),
    theme: pick("theme", INTERESTS),
  };
}

export async function addOption(kind: OptionKind, label: string, order: number): Promise<void> {
  const { error } = await db().from("profile_options").insert({ kind, label: label.trim().slice(0, 40), sort_order: order });
  if (error) throw new Error(error.code === "23505" ? "Essa categoria já existe." : error.message);
}

export async function renameOption(id: string, label: string): Promise<void> {
  const { error } = await db().from("profile_options").update({ label: label.trim().slice(0, 40) }).eq("id", id);
  if (error) throw new Error(error.code === "23505" ? "Essa categoria já existe." : error.message);
}

export async function removeOption(id: string): Promise<void> {
  const { error } = await db().from("profile_options").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saveOptionOrder(ids: string[]): Promise<void> {
  const client = db();
  for (let i = 0; i < ids.length; i++) {
    const { error } = await client.from("profile_options").update({ sort_order: i + 1 }).eq("id", ids[i]!);
    if (error) throw new Error(error.message);
  }
}
