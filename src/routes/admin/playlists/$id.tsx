import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  adminGetPlaylist,
  adminListSongs,
  deletePlaylist,
  getPlaylistSongs,
  savePlaylist,
  setPlaylistSongs,
  slugify,
  uniquePlaylistSlug,
  uploadFile,
  type Song,
} from "@/lib/api";
import { fileUrl, playlistLink } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { ReorderList } from "@/components/admin/ReorderList";
import { QrCodeCard } from "@/components/admin/QrCodeCard";

export const Route = createFileRoute("/admin/playlists/$id")({
  component: PlaylistEditorRoute,
});

function PlaylistEditorRoute() {
  const { id } = Route.useParams();
  return <PlaylistEditor id={id} />;
}

export function PlaylistEditor({ id, onClose }: { id: string; onClose?: (() => void) | undefined }) {
  const isNew = id === "nova";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const playlist = useQuery({
    queryKey: ["admin-playlist", id],
    queryFn: () => adminGetPlaylist(id),
    enabled: !isNew,
  });
  const playlistSongs = useQuery({
    queryKey: ["admin-playlist-songs", id],
    queryFn: () => getPlaylistSongs(id),
    enabled: !isNew,
  });
  const allSongs = useQuery({ queryKey: ["admin-songs"], queryFn: adminListSongs });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [published, setPublished] = useState(true);
  const [songs, setSongs] = useState<Song[]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!playlist.data) return;
    setTitle(playlist.data.title);
    setDescription(playlist.data.description ?? "");
    setPublished(playlist.data.is_published);
  }, [playlist.data]);

  useEffect(() => {
    if (playlistSongs.data) setSongs(playlistSongs.data);
  }, [playlistSongs.data]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const inPlaylist = useMemo(() => new Set(songs.map((s) => s.id)), [songs]);
  const available = useMemo(() => {
    const n = filter.trim().toLowerCase();
    return (allSongs.data ?? []).filter(
      (s) => !inPlaylist.has(s.id) && (!n || s.title.toLowerCase().includes(n)),
    );
  }, [allSongs.data, inPlaylist, filter]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    if (!title.trim()) {
      setError("Coloque o nome da playlist.");
      return;
    }
    try {
      setBusy("Salvando…");
      const slug = isNew
        ? await uniquePlaylistSlug(slugify(title))
        : (playlist.data?.slug as string);
      let current = await savePlaylist(isNew ? null : id, {
        title: title.trim(),
        description: description.trim() || null,
        is_published: published,
        slug,
        ...(isNew ? { sort_order: 999 } : {}),
      });
      if (coverFile) {
        setBusy("Enviando a capa…");
        const cover_path = await uploadFile(
          "covers",
          `playlists/${current.id}`,
          coverFile,
          current.cover_path,
        );
        current = await savePlaylist(current.id, { cover_path });
      }
      setBusy("Salvando a ordem das músicas…");
      await setPlaylistSongs(
        current.id,
        songs.map((s) => s.id),
      );
      setCoverFile(null);
      setSaved(true);
      await queryClient.invalidateQueries();
      if (isNew) {
        if (onClose) onClose();
        else void navigate({ to: "/admin/playlists/$id", params: { id: current.id }, replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!playlist.data) return;
    if (!window.confirm(`Excluir a playlist "${playlist.data.title}"? As músicas não são apagadas.`)) return;
    setBusy("Excluindo…");
    await deletePlaylist(playlist.data);
    await queryClient.invalidateQueries();
    void navigate({ to: "/admin/playlists" });
  };

  if (!isNew && playlist.isLoading) return <p className="text-[var(--muted-ink)]">Carregando…</p>;
  if (!isNew && !playlist.data) return <p>Playlist não encontrada.</p>;

  const coverSrc = coverPreview ?? fileUrl("covers", playlist.data?.cover_path);

  return (
    <form onSubmit={submit} className="space-y-6">
      {!onClose && (
        <div className="flex items-center gap-3">
          <Link to="/admin/playlists" className="rounded-full p-2 hover:bg-[var(--sand)]" aria-label="Voltar">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="font-hand text-3xl text-[var(--coffee)]">
            {isNew ? "Nova playlist" : "Editar playlist"}
          </h1>
        </div>
      )}

      {!isNew && playlist.data && (
        <QrCodeCard link={playlistLink(playlist.data.slug)} name={`playlist-${playlist.data.slug}`} />
      )}

      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <label className="block cursor-pointer">
          <Cover src={coverSrc} alt="Capa" className="aspect-square w-full rounded-xl shadow" />
          <span className="mt-2 flex items-center justify-center gap-2 rounded-full border border-[var(--coffee)] py-2 text-sm font-semibold text-[var(--coffee)]">
            <ImagePlus size={16} /> {coverSrc ? "Trocar capa" : "Escolher capa"}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">Nome</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="input"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-5 w-5 accent-[var(--coffee)]"
            />
            Publicada (visível no site)
          </label>
        </div>
      </div>

      <section>
        <h2 className="mb-2 font-semibold">
          Músicas desta playlist ({songs.length}) — arraste ou use as setas para ordenar
        </h2>
        {songs.length === 0 ? (
          <p className="rounded-xl bg-white/70 p-4 text-sm text-[var(--muted-ink)]">
            Adicione músicas da lista abaixo.
          </p>
        ) : (
          <ReorderList
            items={songs}
            onChange={setSongs}
            onRemove={(s) => setSongs((list) => list.filter((x) => x.id !== s.id))}
            render={(s) => (
              <div className="flex items-center gap-2">
                <Cover src={fileUrl("covers", s.cover_path)} alt="" className="h-9 w-9 rounded" />
                <span className="truncate font-medium">{s.title}</span>
              </div>
            )}
          />
        )}
      </section>

      <section>
        <h2 className="mb-2 font-semibold">Adicionar músicas</h2>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Buscar…"
          className="input mb-2"
        />
        <ul className="max-h-80 divide-y divide-[var(--line)] overflow-y-auto rounded-xl bg-white/70">
          {available.length === 0 && (
            <li className="flex items-center gap-2 p-3 text-sm text-[var(--muted-ink)]">
              <Check size={14} /> Nenhuma outra música para adicionar.
            </li>
          )}
          {available.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setSongs((list) => [...list, s])}
                className="flex w-full items-center gap-3 p-2 text-left hover:bg-[var(--sand)]/60"
              >
                <Cover src={fileUrl("covers", s.cover_path)} alt="" className="h-9 w-9 rounded" />
                <span className="min-w-0 flex-1 truncate">{s.title}</span>
                <Plus size={16} className="text-[var(--coffee)]" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {saved && !busy && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Salvo!</p>}

      <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-[var(--line)] bg-[var(--cream)] px-4 py-3">
        <button
          type="submit"
          disabled={!!busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-3 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          <Save size={16} /> {busy ?? "Salvar"}
        </button>
        {!isNew && (
          <button
            type="button"
            onClick={remove}
            disabled={!!busy}
            className="ml-auto inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 size={16} /> Excluir
          </button>
        )}
      </div>
    </form>
  );
}
