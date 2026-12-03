// Playlists que o leitor Pro cria e que ficam salvas na conta dele.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "./db";
import { useAuth } from "./authContext";
import type { Song } from "./api";

export type MyPlaylist = { id: string; name: string; count: number };

export function useMyPlaylists() {
  const { session } = useAuth();
  const uid = session?.user.id;
  return useQuery({
    queryKey: ["my-playlists", uid],
    enabled: !!uid,
    queryFn: async (): Promise<MyPlaylist[]> => {
      const { data, error } = await db()
        .from("user_playlists")
        .select("id, name, user_playlist_songs(count)")
        .order("created_at", { ascending: true });
      if (error) return [];
      const rows = (data ?? []) as unknown as { id: string; name: string; user_playlist_songs: { count: number }[] }[];
      return rows.map((r) => ({ id: r.id, name: r.name, count: r.user_playlist_songs?.[0]?.count ?? 0 }));
    },
  });
}

/** Ids das playlists que já têm esta música. */
export function usePlaylistsWithSong(songId: string | null | undefined) {
  const { session } = useAuth();
  return useQuery({
    queryKey: ["playlists-with-song", session?.user.id, songId],
    enabled: !!session && !!songId,
    queryFn: async (): Promise<string[]> => {
      const { data } = await db().from("user_playlist_songs").select("playlist_id").eq("song_id", songId!);
      return ((data ?? []) as { playlist_id: string }[]).map((r) => r.playlist_id);
    },
  });
}

export function usePlaylistSongs(playlistId: string | null, enabled = true) {
  return useQuery({
    queryKey: ["my-playlist-songs", playlistId],
    enabled: !!playlistId && enabled,
    queryFn: async (): Promise<Song[]> => {
      const { data, error } = await db()
        .from("user_playlist_songs")
        .select("added_at, songs(*)")
        .eq("playlist_id", playlistId!)
        .order("added_at", { ascending: true });
      if (error) return [];
      const rows = (data ?? []) as unknown as { songs: Song | Song[] | null }[];
      return rows
        .map((r) => (Array.isArray(r.songs) ? r.songs[0] : r.songs))
        .filter((s): s is Song => !!s && s.is_published);
    },
  });
}

export function usePlaylistActions() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["my-playlists"] });
    void queryClient.invalidateQueries({ queryKey: ["my-playlist-songs"] });
    void queryClient.invalidateQueries({ queryKey: ["playlists-with-song"] });
  };
  const create = useMutation({
    mutationFn: async (name: string): Promise<string> => {
      const { data, error } = await db()
        .from("user_playlists")
        .insert({ user_id: session!.user.id, name: name.trim().slice(0, 60) })
        .select("id")
        .single();
      if (error) throw new Error("Não foi possível criar a playlist. Só o plano Pro cria playlists.");
      return (data as { id: string }).id;
    },
    onSuccess: refresh,
  });
  const rename = useMutation({
    mutationFn: async (v: { id: string; name: string }) => {
      const { error } = await db().from("user_playlists").update({ name: v.name.trim().slice(0, 60) }).eq("id", v.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db().from("user_playlists").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
  });
  const addSong = useMutation({
    mutationFn: async (v: { playlistId: string; songId: string }) => {
      const { error } = await db()
        .from("user_playlist_songs")
        .upsert({ playlist_id: v.playlistId, song_id: v.songId }, { onConflict: "playlist_id,song_id", ignoreDuplicates: true });
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
  });
  const removeSong = useMutation({
    mutationFn: async (v: { playlistId: string; songId: string }) => {
      const { error } = await db()
        .from("user_playlist_songs")
        .delete()
        .eq("playlist_id", v.playlistId)
        .eq("song_id", v.songId);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
  });
  return { create, rename, remove, addSong, removeSong };
}
