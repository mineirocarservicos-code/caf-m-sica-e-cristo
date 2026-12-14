import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Star, Youtube } from "lucide-react";
import { useEffect, useState } from "react";
import { adminListSongs, formatTime, saveOrder, type Song } from "@/lib/api";
import { db, fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { ReorderList } from "@/components/admin/ReorderList";
import { AdminModal } from "@/components/admin/AdminModal";
import { SongEditor } from "./$id";

export const Route = createFileRoute("/admin/musicas/")({
  component: AdminSongs,
});

function AdminSongs() {
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-songs"], queryFn: adminListSongs });
  const yt = useQuery({ queryKey: ["admin-youtube"], queryFn: youtubeStatus });
  const [featured, setFeatured] = useState<Song[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    setFeatured(
      data.filter((s) => s.is_featured).sort((a, b) => a.featured_order - b.featured_order),
    );
    setDirty(false);
  }, [data]);

  const saveFeatured = async () => {
    setSaving(true);
    await saveOrder(
      "songs",
      "featured_order",
      featured.map((s) => s.id),
    );
    setSaving(false);
    setDirty(false);
    void queryClient.invalidateQueries();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">Músicas</h1>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)]"
        >
          <Plus size={16} /> Nova música
        </button>
      </div>

      {creating && (
        <AdminModal title="Nova música" onClose={() => setCreating(false)}>
          <SongEditor id="nova" onClose={() => setCreating(false)} />
        </AdminModal>
      )}

      {featured.length > 0 && (
        <section className="mt-8">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold">
              <Star size={16} className="text-[var(--accent-brown)]" /> Ordem dos destaques na
              página inicial
            </h2>
            {dirty && (
              <button
                type="button"
                onClick={saveFeatured}
                disabled={saving}
                className="rounded-full bg-[var(--coffee)] px-4 py-1.5 text-sm font-semibold text-[var(--cream)]"
              >
                {saving ? "Salvando…" : "Salvar ordem"}
              </button>
            )}
          </div>
          <ReorderList
            items={featured}
            onChange={(items) => {
              setFeatured(items);
              setDirty(true);
            }}
            render={(s) => <span className="truncate font-medium">{s.title}</span>}
          />
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-2 font-semibold">Todas as músicas</h2>
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : (data?.length ?? 0) === 0 ? (
          <p className="rounded-xl bg-white/70 p-6 text-center text-[var(--muted-ink)]">
            Nenhuma música ainda. Clique em "Nova música" para subir a primeira.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--line)] rounded-xl bg-white/70">
            {data!.map((s) => (
              <li key={s.id}>
                <Link
                  to="/admin/musicas/$id"
                  params={{ id: s.id }}
                  className="flex items-center gap-3 p-3 hover:bg-[var(--sand)]/60"
                >
                  <Cover
                    src={fileUrl("covers", s.cover_path)}
                    alt=""
                    className="h-12 w-12 rounded-md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{s.title}</p>
                    <p className="truncate text-sm text-[var(--muted-ink)]">
                      {s.artist ? `${s.artist} · ` : ""}
                      {s.chapter_number != null ? `Capítulo ${s.chapter_number} · ` : ""}/m/
                      {s.slug}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${s.is_published ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"}`}
                    >
                      {s.is_published ? "Publicada" : "Rascunho"}
                    </span>
                    <span className="tabular-nums text-[var(--muted-ink)]">
                      {s.audio_path ? formatTime(s.duration_seconds) : "sem áudio"}
                    </span>
                    <YoutubeBadge info={yt.data?.[s.slug]} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

type YoutubeInfo = { status: "feito" | "agendado" | "publicado"; video?: string | undefined; agendadoPara?: string | undefined };

async function youtubeStatus(): Promise<Record<string, YoutubeInfo>> {
  const { data } = await db().auth.getSession();
  const res = await fetch("/api/admin-youtube", { headers: { authorization: `Bearer ${data.session?.access_token ?? ""}` } });
  if (!res.ok) return {};
  return ((await res.json()) as { videos?: Record<string, YoutubeInfo> }).videos ?? {};
}

/** Mostra se a música já tem vídeo do YouTube e um botão para ver o vídeo. */
function YoutubeBadge({ info }: { info?: YoutubeInfo | undefined }) {
  if (!info) {
    return <span className="rounded-full bg-gray-100 px-2 py-0.5 font-semibold text-gray-500">sem YouTube</span>;
  }
  const quando = info.agendadoPara?.match(/^\d{4}-(\d{2})-(\d{2})/);
  const texto =
    info.status === "publicado"
      ? "no YouTube"
      : info.status === "agendado"
        ? `YouTube ${quando ? `${quando[2]}/${quando[1]}` : "agendado"}`
        : "vídeo pronto";
  return (
    <span className="flex max-w-[150px] flex-wrap items-center justify-end gap-1">
      <span className="flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-700">
        <Youtube size={12} /> {texto}
      </span>
      {info.video && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            window.open(info.video, "_blank", "noopener");
          }}
          className="rounded-full bg-[var(--sand)] px-2 py-0.5 font-semibold underline"
        >
          Ver vídeo
        </button>
      )}
    </span>
  );
}
