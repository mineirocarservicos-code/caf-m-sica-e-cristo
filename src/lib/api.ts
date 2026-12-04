import { db, fileUrl } from "./db";

export type Song = {
  id: string;
  slug: string;
  title: string;
  audio_path: string | null;
  cover_path: string | null;
  lyrics: string | null;
  chapter_number: number | null;
  description: string | null;
  /** Cantor / intérprete. */
  artist?: string | null;
  /** Compositor(es). */
  composer?: string | null;
  /** Letra sincronizada (karaokê): segundo em que cada frase é cantada. */
  lyrics_sync?: LyricCue[] | null;
  /** Vídeo do Status já pronto (feito pelo GitHub). */
  story_video?: { key: string; bin: string; idx: string } | null;
  duration_seconds: number | null;
  is_featured: boolean;
  featured_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type LyricCue = { t: number; text: string };

export type Playlist = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_path: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type PlaylistWithSongs = Playlist & { songs: Song[] };

/** Música pronta para o player (com URLs já resolvidas). */
export type Track = {
  id: string;
  slug: string;
  title: string;
  audioUrl: string;
  coverUrl: string | null;
  chapter: number | null;
  duration: number | null;
  /** "episode" para episódios do podcast (não têm página /m/). */
  kind?: "song" | "episode";
  /** Texto embaixo do título no player. */
  subtitle?: string;
  /** Cantor / intérprete. */
  artist?: string;
  /** Compositor(es). */
  composer?: string;
};

export function toTrack(song: Song): Track | null {
  const audioUrl = fileUrl("audio", song.audio_path);
  if (!audioUrl) return null;
  return {
    id: song.id,
    slug: song.slug,
    title: song.title,
    audioUrl,
    coverUrl: fileUrl("covers", song.cover_path),
    chapter: song.chapter_number,
    duration: song.duration_seconds,
    ...(song.artist ? { artist: song.artist, subtitle: song.artist } : {}),
    ...(song.composer ? { composer: song.composer } : {}),
  };
}

export function toTracks(songs: Song[]): Track[] {
  return songs.map(toTrack).filter((t): t is Track => t !== null);
}

export function formatTime(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "0:00";
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---------------- Público ----------------

export async function listSongs(): Promise<Song[]> {
  return check(
    await db()
      .from("songs")
      .select("*")
      .eq("is_published", true)
      .order("chapter_number", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),
  );
}

export async function listFeatured(): Promise<Song[]> {
  return check(
    await db()
      .from("songs")
      .select("*")
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("featured_order", { ascending: true }),
  );
}

export async function listRecent(limit = 8): Promise<Song[]> {
  return check(
    await db()
      .from("songs")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(limit),
  );
}

/** Busca pelo link permanente. Se o slug for antigo, devolve o slug atual em `redirectTo`. */
export async function getSongBySlug(
  slug: string,
): Promise<{ song: Song | null; redirectTo?: string }> {
  const song = check(
    await db().from("songs").select("*").eq("slug", slug).maybeSingle(),
  ) as Song | null;
  if (song) return { song };

  const redirect = check(
    await db().from("slug_redirects").select("song_id").eq("old_slug", slug).maybeSingle(),
  ) as { song_id: string } | null;
  if (!redirect) return { song: null };

  const target = check(
    await db().from("songs").select("slug").eq("id", redirect.song_id).maybeSingle(),
  ) as { slug: string } | null;
  return { song: null, ...(target ? { redirectTo: target.slug } : {}) };
}

export async function listPlaylists(): Promise<Playlist[]> {
  return check(
    await db()
      .from("playlists")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
  );
}

export type PlaylistCard = Playlist & { count: number };

/** Playlists do site com a quantidade de músicas (tela inicial). */
export async function listPlaylistCards(): Promise<PlaylistCard[]> {
  const rows = check(
    await db()
      .from("playlists")
      .select("*, playlist_songs(count)")
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
  ) as unknown as (Playlist & { playlist_songs: { count: number }[] | null })[];
  return rows
    .map(({ playlist_songs, ...p }) => ({ ...(p as Playlist), count: playlist_songs?.[0]?.count ?? 0 }))
    .filter((p) => p.count > 0);
}

/** As músicas mais ouvidas (a mais ouvida primeiro). Completa com as mais novas se ainda houver poucas. */
export async function listTopSongs(limit = 10): Promise<Song[]> {
  const { data } = await db().rpc("top_songs", { p_limit: limit });
  const ranked = ((data ?? []) as { song_id: string }[]).map((r) => r.song_id);
  const songs = check(
    await db().from("songs").select("*").eq("is_published", true).order("created_at", { ascending: false }),
  ) as Song[];
  const byId = new Map(songs.map((s) => [s.id, s]));
  const top = ranked.map((id) => byId.get(id)).filter((s): s is Song => !!s);
  for (const s of songs) {
    if (top.length >= limit) break;
    if (!top.some((t) => t.id === s.id)) top.push(s);
  }
  return top.slice(0, limit);
}

/** Ids das playlists do site em que a música está. */
export async function getSongPlaylistIds(songId: string): Promise<string[]> {
  const rows = check(await db().from("playlist_songs").select("playlist_id").eq("song_id", songId)) as {
    playlist_id: string;
  }[];
  return rows.map((r) => r.playlist_id);
}

/** Coloca ou tira a música de uma playlist do site (entra no fim da lista). */
export async function setSongInPlaylist(songId: string, playlistId: string, on: boolean): Promise<void> {
  if (!on) {
    check(await db().from("playlist_songs").delete().eq("playlist_id", playlistId).eq("song_id", songId));
    return;
  }
  const { count } = await db()
    .from("playlist_songs")
    .select("song_id", { count: "exact", head: true })
    .eq("playlist_id", playlistId);
  check(await db().from("playlist_songs").insert({ playlist_id: playlistId, song_id: songId, position: count ?? 0 }));
}

export async function getPlaylistBySlug(slug: string): Promise<PlaylistWithSongs | null> {
  const playlist = check(
    await db().from("playlists").select("*").eq("slug", slug).maybeSingle(),
  ) as Playlist | null;
  if (!playlist) return null;
  return { ...playlist, songs: await getPlaylistSongs(playlist.id) };
}

export async function getPlaylistSongs(playlistId: string): Promise<Song[]> {
  const rows = check(
    await db()
      .from("playlist_songs")
      .select("position, songs(*)")
      .eq("playlist_id", playlistId)
      .order("position", { ascending: true }),
  ) as unknown as { position: number; songs: Song | null }[];
  return rows.map((r) => r.songs).filter((s): s is Song => s !== null);
}

export async function registerPlay(songId: string): Promise<void> {
  await db().from("plays").insert({ song_id: songId });
}

// ---------------- Admin ----------------

export async function isAdmin(): Promise<boolean> {
  const { data, error } = await db().rpc("is_admin");
  if (error) return false;
  return data === true;
}

/** true/false = já existe admin ou não; null = banco ainda não configurado. */
export async function hasAdmin(): Promise<boolean | null> {
  const { data, error } = await db().rpc("has_admin");
  if (error) return null;
  return data === true;
}

export async function adminListSongs(): Promise<Song[]> {
  return check(
    await db()
      .from("songs")
      .select("*")
      .order("chapter_number", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),
  );
}

export async function adminGetSong(id: string): Promise<Song | null> {
  return check(await db().from("songs").select("*").eq("id", id).maybeSingle()) as Song | null;
}

export async function uniqueSongSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "musica";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const { data } = await db().from("songs").select("id").eq("slug", candidate).maybeSingle();
    const { data: redirect } = await db()
      .from("slug_redirects")
      .select("song_id")
      .eq("old_slug", candidate)
      .maybeSingle();
    const takenBySong = data && (data as { id: string }).id !== ignoreId;
    const takenByRedirect =
      redirect && (redirect as { song_id: string }).song_id !== ignoreId;
    if (!takenBySong && !takenByRedirect) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveSong(
  id: string | null,
  values: Partial<Omit<Song, "id" | "created_at" | "updated_at">>,
): Promise<Song> {
  try {
    return await saveSongRaw(id, values);
  } catch (e) {
    // Banco ainda sem as colunas novas (atualização pendente): salva sem elas
    const msg = e instanceof Error ? e.message : "";
    if (/lyrics_sync/.test(msg) && "lyrics_sync" in values) {
      throw new Error("O banco ainda está atualizando. Abra o site de novo em 1 minuto e tente salvar.");
    }
    if (/artist|composer/.test(msg) && ("artist" in values || "composer" in values)) {
      const { artist: _a, composer: _c, ...rest } = values;
      return await saveSongRaw(id, rest);
    }
    throw e;
  }
}

async function saveSongRaw(
  id: string | null,
  values: Partial<Omit<Song, "id" | "created_at" | "updated_at">>,
): Promise<Song> {
  if (id) {
    return check(
      await db().from("songs").update(values).eq("id", id).select("*").single(),
    ) as Song;
  }
  return check(await db().from("songs").insert(values).select("*").single()) as Song;
}

export async function deleteSong(song: Song): Promise<void> {
  check(await db().from("songs").delete().eq("id", song.id));
  if (song.audio_path) await db().storage.from("audio").remove([song.audio_path]);
  if (song.cover_path) await db().storage.from("covers").remove([song.cover_path]);
}

/** Envia um arquivo novo e apaga o antigo. O caminho muda, o link da música não. */
export async function uploadFile(
  bucket: "audio" | "covers",
  folder: string,
  file: File,
  oldPath?: string | null,
): Promise<string> {
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const path = `${folder}/${Date.now()}.${ext}`;
  const { error } = await db().storage.from(bucket).upload(path, file, {
    upsert: false,
    contentType: file.type || undefined,
    cacheControl: "31536000",
  });
  if (error) throw new Error(error.message);
  if (oldPath && oldPath !== path) await db().storage.from(bucket).remove([oldPath]);
  return path;
}

export function readAudioDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      const d = audio.duration;
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(d) ? Math.round(d) : null);
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    audio.src = url;
  });
}

export async function adminListPlaylists(): Promise<Playlist[]> {
  return check(
    await db().from("playlists").select("*").order("sort_order", { ascending: true }),
  );
}

export async function adminGetPlaylist(id: string): Promise<Playlist | null> {
  return check(
    await db().from("playlists").select("*").eq("id", id).maybeSingle(),
  ) as Playlist | null;
}

export async function uniquePlaylistSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "playlist";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const { data } = await db().from("playlists").select("id").eq("slug", candidate).maybeSingle();
    if (!data || (data as { id: string }).id === ignoreId) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function savePlaylist(
  id: string | null,
  values: Partial<Omit<Playlist, "id" | "created_at" | "updated_at">>,
): Promise<Playlist> {
  if (id) {
    return check(
      await db().from("playlists").update(values).eq("id", id).select("*").single(),
    ) as Playlist;
  }
  return check(await db().from("playlists").insert(values).select("*").single()) as Playlist;
}

export async function deletePlaylist(playlist: Playlist): Promise<void> {
  check(await db().from("playlists").delete().eq("id", playlist.id));
  if (playlist.cover_path) await db().storage.from("covers").remove([playlist.cover_path]);
}

/** Grava a lista completa de músicas da playlist, na ordem dada. */
export async function setPlaylistSongs(playlistId: string, songIds: string[]): Promise<void> {
  check(await db().from("playlist_songs").delete().eq("playlist_id", playlistId));
  if (songIds.length === 0) return;
  check(
    await db()
      .from("playlist_songs")
      .insert(songIds.map((song_id, position) => ({ playlist_id: playlistId, song_id, position }))),
  );
}

/** Grava a ordem de uma lista (destaques ou playlists). */
export async function saveOrder(
  table: "songs" | "playlists",
  column: "featured_order" | "sort_order",
  ids: string[],
): Promise<void> {
  await Promise.all(
    ids.map(async (id, index) => {
      check(await db().from(table).update({ [column]: index }).eq("id", id));
    }),
  );
}

export async function playCounts(): Promise<Record<string, number>> {
  const rows = check(await db().from("plays").select("song_id")) as { song_id: string }[];
  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.song_id] = (counts[r.song_id] ?? 0) + 1;
  return counts;
}

// ---------------- Banners da página inicial ----------------

export type Banner = {
  id: string;
  title: string;
  subtitle: string | null;
  image_path: string | null;
  button_label: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export async function listBanners(): Promise<Banner[]> {
  const { data, error } = await db()
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  // Sem a tabela (ou sem banners), a página inicial usa o banner padrão.
  if (error) return [];
  return (data ?? []) as Banner[];
}

export async function adminListBanners(): Promise<Banner[]> {
  return check(
    await db().from("banners").select("*").order("sort_order", { ascending: true }),
  );
}

export async function saveBanner(
  id: string | null,
  values: Partial<Omit<Banner, "id" | "created_at" | "updated_at">>,
): Promise<Banner> {
  if (id) {
    return check(
      await db().from("banners").update(values).eq("id", id).select("*").single(),
    ) as Banner;
  }
  return check(await db().from("banners").insert(values).select("*").single()) as Banner;
}

export async function deleteBanner(banner: Banner): Promise<void> {
  check(await db().from("banners").delete().eq("id", banner.id));
  if (banner.image_path) await db().storage.from("covers").remove([banner.image_path]);
}

export async function saveBannerOrder(ids: string[]): Promise<void> {
  await Promise.all(
    ids.map(async (id, index) => {
      check(await db().from("banners").update({ sort_order: index }).eq("id", id));
    }),
  );
}

export const DEFAULT_ARTIST = "Café, Música e Cristo";

/** Nome mostrado embaixo do título: cantor ou, se vazio, o nome do projeto. */
export function artistOf(song: { artist?: string | null }): string {
  return song.artist?.trim() || DEFAULT_ARTIST;
}
