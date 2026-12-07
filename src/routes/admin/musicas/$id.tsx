import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus, Mic2, Music, Save, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  adminGetSong,
  deleteSong,
  formatTime,
  readAudioDuration,
  saveSong,
  slugify,
  uniqueSongSlug,
  uploadFile,
  type Song,
} from "@/lib/api";
import { fileUrl, songLink } from "@/lib/db";
import { getSongCategoryIds, listCategories, setSongCategories } from "@/lib/content";
import { Cover } from "@/components/site/Cover";
import { QrCodeCard } from "@/components/admin/QrCodeCard";
import { LyricsSync } from "@/components/admin/LyricsSync";
import { SongPlaylists } from "@/components/admin/SongPlaylists";
import { storyKey } from "@/lib/storyKey";

export const Route = createFileRoute("/admin/musicas/$id")({
  component: SongEditorRoute,
});

function SongEditorRoute() {
  const { id } = Route.useParams();
  return <SongEditor id={id} />;
}

type Form = {
  title: string;
  artist: string;
  composer: string;
  slug: string;
  lyrics: string;
  description: string;
  chapter: string;
  is_published: boolean;
  is_featured: boolean;
};

const EMPTY: Form = {
  title: "",
  artist: "",
  composer: "",
  slug: "",
  lyrics: "",
  description: "",
  chapter: "",
  is_published: true,
  is_featured: false,
};

/** onClose: quando usado dentro do pop-up de "Nova música". */
export function SongEditor({ id, onClose }: { id: string; onClose?: (() => void) | undefined }) {
  const isNew = id === "nova";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: song, isLoading } = useQuery({
    queryKey: ["admin-song", id],
    queryFn: () => adminGetSong(id),
    enabled: !isNew,
  });

  const categories = useQuery({ queryKey: ["categories", "music"], queryFn: () => listCategories("music") });
  const songCats = useQuery({
    queryKey: ["song-categories", id],
    queryFn: () => getSongCategoryIds(id),
    enabled: !isNew,
  });
  const [catIds, setCatIds] = useState<string[]>([]);
  useEffect(() => {
    if (songCats.data) setCatIds(songCats.data);
  }, [songCats.data]);

  const [form, setForm] = useState<Form>(EMPTY);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [editSlug, setEditSlug] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);

  useEffect(() => {
    if (!song) return;
    setForm({
      title: song.title,
      artist: song.artist ?? "",
      composer: song.composer ?? "",
      slug: song.slug,
      lyrics: song.lyrics ?? "",
      description: song.description ?? "",
      chapter: song.chapter_number != null ? String(song.chapter_number) : "",
      is_published: song.is_published,
      is_featured: song.is_featured,
    });
  }, [song]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    if (!form.title.trim()) {
      setError("Coloque o título da música.");
      return;
    }
    if (isNew && !audioFile) {
      setError("Escolha o arquivo MP3.");
      return;
    }
    try {
      // 1) Slug: criado uma vez a partir do título e nunca muda sozinho
      setBusy("Preparando o link…");
      let slug = song?.slug ?? "";
      if (isNew) {
        slug = await uniqueSongSlug(slugify(form.slug || form.title));
      } else if (editSlug && slugify(form.slug) && slugify(form.slug) !== song?.slug) {
        slug = await uniqueSongSlug(slugify(form.slug), song?.id);
      }

      const base: Partial<Song> = {
        title: form.title.trim(),
        artist: form.artist.trim() || null,
        composer: form.composer.trim() || null,
        slug,
        lyrics: form.lyrics.trim() || null,
        description: form.description.trim() || null,
        chapter_number: form.chapter.trim() ? Number(form.chapter) : null,
        is_published: form.is_published,
        is_featured: form.is_featured,
      };
      if (form.is_featured && !song?.is_featured) base.featured_order = 999;

      // 2) Salva os dados (cria a música se for nova)
      setBusy("Salvando…");
      let current = await saveSong(isNew ? null : id, base);

      // 3) Envia arquivos novos (o link continua o mesmo)
      const files: Partial<Song> = {};
      if (audioFile) {
        setBusy("Enviando o MP3… (pode levar um pouco)");
        files.duration_seconds = await readAudioDuration(audioFile);
        files.audio_path = await uploadFile("audio", current.id, audioFile, current.audio_path);
      }
      if (coverFile) {
        setBusy("Enviando a capa…");
        files.cover_path = await uploadFile("covers", `songs/${current.id}`, coverFile, current.cover_path);
      }
      if (Object.keys(files).length) current = await saveSong(current.id, files);

      // 4) Categorias
      setBusy("Salvando categorias…");
      await setSongCategories(current.id, catIds);

      setAudioFile(null);
      setCoverFile(null);
      setEditSlug(false);
      setSaved(true);
      await queryClient.invalidateQueries();
      if (isNew) {
        if (onClose) onClose();
        else void navigate({ to: "/admin/musicas/$id", params: { id: current.id }, replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!song) return;
    if (!window.confirm(`Excluir "${song.title}"? O link do QR Code deixará de funcionar.`)) return;
    setBusy("Excluindo…");
    try {
      await deleteSong(song);
      await queryClient.invalidateQueries();
      void navigate({ to: "/admin/musicas" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir.");
      setBusy(null);
    }
  };

  if (!isNew && isLoading) return <p className="text-[var(--muted-ink)]">Carregando…</p>;
  if (!isNew && !song) return <p>Música não encontrada.</p>;

  const coverSrc = coverPreview ?? fileUrl("covers", song?.cover_path);
  const audioSrc = fileUrl("audio", song?.audio_path);

  return (
    <form onSubmit={submit} className="space-y-6">
      {!onClose && (
        <div className="flex items-center gap-3">
          <Link to="/admin/musicas" className="rounded-full p-2 hover:bg-[var(--sand)]" aria-label="Voltar">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="font-hand text-3xl text-[var(--coffee)]">
            {isNew ? "Nova música" : "Editar música"}
          </h1>
        </div>
      )}

      {!isNew && song && <QrCodeCard link={songLink(song.slug)} name={song.slug} />}

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        {/* Capa */}
        <div>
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
          <p className="mt-1 text-center text-xs text-[var(--muted-ink)]">Quadrada, de preferência</p>
        </div>

        <div className="space-y-4">
          <Field label="Título">
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className="input"
              placeholder="Ex.: Ida sem volta"
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cantor(a) / intérprete">
              <input
                value={form.artist}
                onChange={(e) => set("artist", e.target.value)}
                className="input"
                placeholder="Ex.: Daniel"
              />
            </Field>
            <Field label="Compositor(es)">
              <input
                value={form.composer}
                onChange={(e) => set("composer", e.target.value)}
                className="input"
                placeholder="Ex.: Daniel"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Capítulo do livro (opcional)">
              <input
                type="number"
                min={0}
                value={form.chapter}
                onChange={(e) => set("chapter", e.target.value)}
                className="input"
                placeholder="24"
              />
            </Field>
            <Field label="Link (slug)">
              {isNew || editSlug ? (
                <input
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  className="input"
                  placeholder={slugify(form.title) || "gerado do título"}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Mudar o link não é recomendado se o QR Code já foi impresso. O link antigo continuará funcionando e levará para o novo. Continuar?",
                      )
                    )
                      setEditSlug(true);
                  }}
                  className="input truncate text-left text-[var(--muted-ink)]"
                >
                  /m/{form.slug}
                </button>
              )}
            </Field>
          </div>

          {/* Áudio */}
          <Field label="Arquivo MP3">
            {audioSrc && !audioFile && (
              <div className="mb-2">
                <audio controls preload="none" src={audioSrc} className="w-full" />
                <p className="text-xs text-[var(--muted-ink)]">
                  Atual · {formatTime(song?.duration_seconds)}
                </p>
              </div>
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-[var(--line)] p-4 hover:border-[var(--coffee)]">
              <Music size={18} className="text-[var(--coffee)]" />
              <span className="truncate text-sm">
                {audioFile
                  ? audioFile.name
                  : audioSrc
                    ? "Trocar MP3 (o link continua o mesmo)"
                    : "Escolher MP3"}
              </span>
              <input
                type="file"
                accept="audio/mpeg,audio/mp3,audio/*"
                className="hidden"
                onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </Field>

          <Field label="Descrição curta (opcional)">
            <input
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="input"
              placeholder="Uma frase sobre a música"
            />
          </Field>

          <Field label="Letra">
            <textarea
              value={form.lyrics}
              onChange={(e) => set("lyrics", e.target.value)}
              rows={14}
              className="input font-mono text-sm leading-relaxed"
              placeholder="Cole a letra aqui. As quebras de linha são mantidas."
            />
            {song && song.audio_path && (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => setSyncOpen(true)} className="btn btn-outline btn-sm">
                  <Mic2 size={16} /> Sincronizar letra (karaokê)
                </button>
                <span className="text-sm opacity-70">
                  {song.lyrics_sync?.length
                    ? `Sincronizada ✓ (${song.lyrics_sync.length} marcações)`
                    : "Ainda não sincronizada: no vídeo do Status a letra não aparece."}
                </span>
                <span className="w-full text-sm opacity-70">
                  {song.story_video?.key === storyKey(song)
                    ? "Vídeo do Status: pronto ✓"
                    : "Vídeo do Status: sendo preparado automaticamente (até 30 minutos depois de salvar e publicar)."}
                </span>
              </div>
            )}
          </Field>
          {syncOpen && song && song.audio_path && (
            <LyricsSync
              songId={song.id}
              audioUrl={fileUrl("audio", song.audio_path) ?? ""}
              lyrics={form.lyrics}
              initial={song.lyrics_sync}
              onClose={() => setSyncOpen(false)}
              onSaved={(cues) => {
                queryClient.setQueryData(["admin-song", id], { ...song, lyrics_sync: cues });
                void queryClient.invalidateQueries({ queryKey: ["story-song"] });
              }}
            />
          )}

          <SongPlaylists songId={isNew ? null : id} />

          <Field label="Categorias">
            <div className="flex flex-wrap gap-2">
              {(categories.data ?? []).map((c) => {
                const on = catIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setCatIds((ids) => (on ? ids.filter((x) => x !== c.id) : [...ids, c.id]))
                    }
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${on ? "border-[var(--coffee)] bg-[var(--coffee)] text-[var(--cream)]" : "border-[var(--line)] bg-white text-[var(--ink)]"}`}
                  >
                    {on ? "✓ " : ""}
                    {c.name}
                  </button>
                );
              })}
              <Link
                to="/admin/r/$resource"
                params={{ resource: "categorias-musica" }}
                className="rounded-full border border-dashed border-[var(--line)] px-3 py-1.5 text-sm text-[var(--muted-ink)]"
              >
                + Gerenciar categorias
              </Link>
            </div>
          </Field>

          <div className="flex flex-wrap gap-6">
            <Toggle
              label="Publicada (visível no site)"
              checked={form.is_published}
              onChange={(v) => set("is_published", v)}
            />
            <Toggle
              label="Destaque na página inicial"
              checked={form.is_featured}
              onChange={(v) => set("is_featured", v)}
            />
          </div>
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {saved && !busy && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Salvo!</p>
      )}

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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold">{label}</label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-[var(--coffee)]"
      />
      {label}
    </label>
  );
}
