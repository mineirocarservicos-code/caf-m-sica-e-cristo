import { Check, ChevronDown, Crown, ListMusic, ListPlus, Loader2, Play, Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { toTracks } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import {
  useMyPlaylists,
  usePlaylistActions,
  usePlaylistSongs,
  usePlaylistsWithSong,
  type MyPlaylist,
} from "@/lib/userPlaylists";
import { Portal } from "@/components/Portal";
import { usePlayer } from "@/components/player/PlayerProvider";

const field =
  "min-w-0 flex-1 rounded-lg border border-transparent bg-[var(--surface-3)] px-3 py-2.5 text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand)]";

function NewPlaylistForm({ onCreated, autoFocus = false }: { onCreated?: (id: string) => void; autoFocus?: boolean }) {
  const { create } = usePlaylistActions();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      const id = await create.mutateAsync(name);
      setName("");
      onCreated?.(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar.");
    }
  };
  return (
    <form onSubmit={submit}>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          autoFocus={autoFocus}
          placeholder="Nome da playlist"
          className={field}
        />
        <button type="submit" disabled={create.isPending || !name.trim()} className="btn btn-primary shrink-0 disabled:opacity-50">
          {create.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Criar
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </form>
  );
}

function PlaylistCard({ playlist }: { playlist: MyPlaylist }) {
  const [open, setOpen] = useState(false);
  const songs = usePlaylistSongs(playlist.id, open);
  const { remove, removeSong } = usePlaylistActions();
  const player = usePlayer();
  const list = songs.data ?? [];
  const play = (index: number) => player.playQueue(toTracks(list), Math.max(0, index));
  return (
    <li className="rounded-2xl bg-[var(--surface-2)]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)]/15 text-[var(--brand)]">
          <ListMusic size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{playlist.name}</span>
          <span className="block text-sm text-[var(--text-muted)]">
            {playlist.count === 1 ? "1 música" : `${playlist.count} músicas`}
          </span>
        </span>
        <ChevronDown size={18} className={`shrink-0 text-[var(--text-muted)] transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-[var(--stroke)] px-4 pb-4 pt-3">
          {songs.isLoading ? (
            <p className="text-sm text-[var(--text-muted)]">Carregando…</p>
          ) : list.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Ainda sem músicas. Toque no ícone <ListPlus size={14} className="inline" /> em qualquer música para adicionar aqui.
            </p>
          ) : (
            <>
              <button type="button" onClick={() => play(0)} className="btn btn-primary btn-sm mb-2 inline-flex items-center gap-2">
                <Play size={14} fill="currentColor" /> Tocar tudo
              </button>
              <ul className="divide-y divide-[var(--stroke)]">
                {list.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-2 py-2">
                    <button type="button" onClick={() => play(i)} className="min-w-0 flex-1 truncate text-left font-medium hover:text-[var(--brand)]">
                      {s.title}
                    </button>
                    <button
                      type="button"
                      aria-label={`Tirar ${s.title} da playlist`}
                      onClick={() => removeSong.mutate({ playlistId: playlist.id, songId: s.id })}
                      className="rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--on)]/10"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Excluir a playlist "${playlist.name}"?`)) remove.mutate(playlist.id);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-red-400"
          >
            <Trash2 size={14} /> Excluir playlist
          </button>
        </div>
      )}
    </li>
  );
}

/** "Minhas playlists" (página Playlists, aba Músicas e perfil). `compact`: versão discreta, recolhida. */
export function MyPlaylists({ compact = false }: { compact?: boolean }) {
  const { ready, plan, needPro, session } = useAuth();
  const q = useMyPlaylists();
  const [adding, setAdding] = useState(false);
  const [openList, setOpenList] = useState(false);
  if (!ready) return null;
  if (compact && !session) return null;

  if (plan !== "pro") {
    if (compact) {
      return (
        <button
          type="button"
          onClick={() => needPro("playlist")}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <ListMusic size={16} /> Criar minha playlist <Crown size={14} className="text-amber-400" />
        </button>
      );
    }
    return (
      <section className="mt-6 flex items-center gap-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950">
          <Crown size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold">Suas playlists</p>
          <p className="text-sm text-[var(--text-muted)]">Monte suas playlists e deixe salvas na sua conta. Recurso do plano Pro.</p>
        </div>
        <button type="button" onClick={() => needPro("playlist")} className="btn btn-primary btn-sm shrink-0">
          Criar
        </button>
      </section>
    );
  }

  if (compact) {
    const n = q.data?.length ?? 0;
    return (
      <section className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenList((v) => !v)}
            aria-expanded={openList}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-3)]"
          >
            <ListMusic size={16} /> Minhas playlists{n > 0 ? ` (${n})` : ""}
            <ChevronDown size={14} className={`transition ${openList ? "rotate-180" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setAdding((v) => !v);
              setOpenList(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--on)]/5"
          >
            <Plus size={16} /> Nova playlist
          </button>
        </div>
        {(openList || adding) && (
          <div className="mt-3 max-w-xl">
            {adding && (
              <div className="mb-3">
                <NewPlaylistForm autoFocus onCreated={() => setAdding(false)} />
              </div>
            )}
            {q.isLoading ? (
              <p className="text-sm text-[var(--text-muted)]">Carregando…</p>
            ) : !n ? (
              <p className="text-sm text-[var(--text-muted)]">Nenhuma playlist ainda. Toque em “Nova playlist” para criar a sua.</p>
            ) : (
              <ul className="space-y-2">
                {q.data!.map((p) => (
                  <PlaylistCard key={p.id} playlist={p} />
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="mt-6">
      <h2 className="section-title mb-3">Minhas playlists</h2>
      <div className="mb-3">
        <NewPlaylistForm />
      </div>
      {q.isLoading ? (
        <p className="text-sm text-[var(--text-muted)]">Carregando…</p>
      ) : !q.data?.length ? (
        <p className="text-sm text-[var(--text-muted)]">Você ainda não criou nenhuma playlist. Dê um nome acima para começar.</p>
      ) : (
        <ul className="space-y-2">
          {q.data.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Botão "adicionar à playlist" (nas ações da música). */
export function AddToPlaylistButton({ songId, size = 22 }: { songId: string; size?: number }) {
  const { needPro } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (needPro("playlist")) setOpen(true);
        }}
        aria-label="Adicionar à playlist"
        title="Adicionar à playlist"
        className="inline-flex items-center rounded-full p-2 text-[var(--text-muted)] transition hover:text-[var(--text)]"
      >
        <ListPlus size={size} />
      </button>
      {open && <AddToPlaylistSheet songId={songId} onClose={() => setOpen(false)} />}
    </>
  );
}

function AddToPlaylistSheet({ songId, onClose }: { songId: string; onClose: () => void }) {
  const q = useMyPlaylists();
  const has = usePlaylistsWithSong(songId);
  const { addSong, removeSong } = usePlaylistActions();
  const inList = new Set(has.data ?? []);
  return (
    <Portal>
    <div className="theme-dark fixed inset-0 z-[75] flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/70" />
      <div className="relative max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[var(--text)] shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-lg font-extrabold">Adicionar à playlist</p>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-[var(--on)]/10">
            <X size={20} />
          </button>
        </div>
        {q.data && q.data.length > 0 && (
          <ul className="mb-4 space-y-1">
            {q.data.map((p) => {
              const on = inList.has(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() =>
                      on
                        ? removeSong.mutate({ playlistId: p.id, songId })
                        : addSong.mutate({ playlistId: p.id, songId })
                    }
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-[var(--on)]/5"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${on ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "border border-[var(--stroke)]"}`}
                    >
                      {on && <Check size={14} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">{p.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mb-2 text-sm font-semibold">Nova playlist</p>
        <NewPlaylistForm autoFocus={!q.data?.length} onCreated={(id) => addSong.mutate({ playlistId: id, songId })} />
        <Link to="/playlists" onClick={onClose} className="mt-4 block text-center text-sm text-[var(--text-muted)] underline">
          Ver minhas playlists
        </Link>
      </div>
    </div>
    </Portal>
  );
}
