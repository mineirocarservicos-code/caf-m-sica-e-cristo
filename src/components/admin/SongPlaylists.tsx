import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ListMusic, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  adminListPlaylists,
  getSongPlaylistIds,
  savePlaylist,
  setSongInPlaylist,
  slugify,
  uniquePlaylistSlug,
} from "@/lib/api";

/** Painel da música: em quais playlists do site ela está (e criar uma playlist nova). */
export function SongPlaylists({ songId }: { songId: string | null }) {
  const queryClient = useQueryClient();
  const lists = useQuery({ queryKey: ["admin-playlists"], queryFn: adminListPlaylists });
  const mine = useQuery({
    queryKey: ["song-playlists", songId],
    queryFn: () => getSongPlaylistIds(songId!),
    enabled: !!songId,
  });
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const inIds = new Set(mine.data ?? []);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["song-playlists", songId] });
    void queryClient.invalidateQueries({ queryKey: ["admin-playlists"] });
    void queryClient.invalidateQueries({ queryKey: ["playlist-cards"] });
    void queryClient.invalidateQueries({ queryKey: ["playlists"] });
  };
  const run = async (fn: () => Promise<void>) => {
    setMsg(null);
    setBusy(true);
    try {
      await fn();
      refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível agora.");
    } finally {
      setBusy(false);
    }
  };

  if (!songId) {
    return (
      <div className="rounded-xl bg-white/60 p-4 text-sm text-[var(--muted-ink)]">
        <p className="flex items-center gap-2 font-semibold text-[var(--ink)]">
          <ListMusic size={16} /> Playlists do site
        </p>
        <p className="mt-1">Salve a música primeiro. Depois você escolhe aqui em quais playlists ela entra.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white/60 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <ListMusic size={16} /> Playlists do site
      </p>
      <p className="mt-1 text-xs text-[var(--muted-ink)]">
        Marque as playlists em que esta música aparece. A mudança vale na hora, sem precisar salvar.
      </p>
      <ul className="mt-3 space-y-1">
        {(lists.data ?? []).map((p) => {
          const on = inIds.has(p.id);
          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => setSongInPlaylist(songId, p.id, !on))}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-black/5 disabled:opacity-60"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${on ? "bg-[var(--coffee)] text-[var(--cream)]" : "border border-black/20"}`}
                >
                  {on && <Check size={14} />}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span>
                {!p.is_published && <span className="text-xs text-[var(--muted-ink)]">rascunho</span>}
              </button>
            </li>
          );
        })}
        {lists.data?.length === 0 && <li className="text-sm text-[var(--muted-ink)]">Nenhuma playlist criada ainda.</li>}
      </ul>
      <div className="mt-3 flex gap-2">
        <input
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          placeholder="Nova playlist (ex.: Rock)"
          className="min-w-0 flex-1 rounded-lg border border-black/10 bg-white px-3 py-2"
        />
        <button
          type="button"
          disabled={busy || !name.trim()}
          onClick={() =>
            void run(async () => {
              const title = name.trim();
              const slug = await uniquePlaylistSlug(slugify(title));
              const created = await savePlaylist(null, {
                title,
                slug,
                is_published: true,
                sort_order: (lists.data?.length ?? 0) + 1,
              });
              await setSongInPlaylist(songId, created.id, true);
              setName("");
            })
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--coffee)] px-4 py-2 text-sm font-semibold text-[var(--cream)] disabled:opacity-50"
        >
          <Plus size={16} /> Criar
        </button>
      </div>
      <p className="mt-2 text-xs text-[var(--muted-ink)]">
        Para colocar a capa e o estilo da playlist, abra{" "}
        <Link to="/admin/playlists" className="font-semibold underline">
          Playlists
        </Link>
        .
      </p>
      {msg && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-800">{msg}</p>}
    </div>
  );
}
