import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "./db";

/** Código aleatório deste navegador (o visitante não precisa de conta). */
export function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  const KEY = "cmc-visitor-id";
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "visitante-sem-armazenamento";
  }
}

export function getSavedName(): string {
  try {
    return window.localStorage.getItem("cmc-comment-name") ?? "";
  } catch {
    return "";
  }
}

export function saveName(name: string) {
  try {
    window.localStorage.setItem("cmc-comment-name", name);
  } catch {
    /* sem armazenamento */
  }
}

type LikeInfo = { likes: number; liked: boolean };

function firstRow(data: unknown): LikeInfo {
  const row = (Array.isArray(data) ? data[0] : data) as { likes?: number | string; liked?: boolean } | null;
  return { likes: Number(row?.likes ?? 0), liked: !!row?.liked };
}

export function useLike(songId: string | null | undefined) {
  const queryClient = useQueryClient();
  const key = ["song-like", songId];
  const query = useQuery({
    queryKey: key,
    enabled: !!songId,
    queryFn: async (): Promise<LikeInfo> => {
      const { data, error } = await db().rpc("song_like_info", {
        p_song_id: songId,
        p_visitor_id: getVisitorId(),
      });
      if (error) return { likes: 0, liked: false };
      return firstRow(data);
    },
  });
  const mutation = useMutation({
    mutationFn: async (): Promise<LikeInfo> => {
      const { data, error } = await db().rpc("toggle_song_like", {
        p_song_id: songId,
        p_visitor_id: getVisitorId(),
      });
      if (error) throw new Error(error.message);
      return firstRow(data);
    },
    onMutate: async () => {
      // resposta instantânea na tela
      const prev = queryClient.getQueryData<LikeInfo>(key);
      if (prev) {
        queryClient.setQueryData<LikeInfo>(key, {
          liked: !prev.liked,
          likes: Math.max(0, prev.likes + (prev.liked ? -1 : 1)),
        });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(key, ctx.prev);
    },
    onSuccess: (info) => queryClient.setQueryData(key, info),
  });
  return {
    likes: query.data?.likes ?? 0,
    liked: query.data?.liked ?? false,
    toggle: () => songId && mutation.mutate(),
  };
}

export type Comment = {
  id: string;
  song_id: string;
  visitor_id: string;
  user_id?: string | null;
  author_name: string;
  author_photo?: string | null;
  message: string;
  is_visible: boolean;
  created_at: string;
};

export function useComments(songId: string | null | undefined) {
  return useQuery({
    queryKey: ["song-comments", songId],
    enabled: !!songId,
    queryFn: async (): Promise<Comment[]> => {
      const { data, error } = await db()
        .from("song_comments")
        .select("*")
        .eq("song_id", songId!)
        .eq("is_visible", true)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) return [];
      return (data ?? []) as Comment[];
    },
  });
}

export function useCommentCount(songId: string | null | undefined) {
  return useQuery({
    queryKey: ["song-comment-count", songId],
    enabled: !!songId,
    queryFn: async (): Promise<number> => {
      const { data, error } = await db().rpc("song_comment_count", { p_song_id: songId });
      if (error) return 0;
      return Number(data ?? 0);
    },
  });
}

export async function postComment(
  songId: string,
  author: { userId: string; name: string; photo: string | null },
  message: string,
): Promise<void> {
  const { error } = await db().from("song_comments").insert({
    song_id: songId,
    visitor_id: author.userId,
    user_id: author.userId,
    author_name: author.name.trim().slice(0, 60),
    author_photo: author.photo,
    message: message.trim().slice(0, 600),
  });
  if (error) throw new Error(error.message);
}

// ---------------- Painel ----------------

export type AdminComment = Comment & { songs: { title: string; slug: string } | null };

export async function adminListComments(): Promise<AdminComment[]> {
  const { data, error } = await db()
    .from("song_comments")
    .select("*, songs(title, slug)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminComment[];
}

export async function setCommentVisible(id: string, visible: boolean) {
  const { error } = await db().from("song_comments").update({ is_visible: visible }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteComment(id: string) {
  const { error } = await db().from("song_comments").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "agora";
  if (diff < 3600) return `há ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`;
  if (diff < 86400 * 30) return `há ${Math.floor(diff / 86400)} d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}
