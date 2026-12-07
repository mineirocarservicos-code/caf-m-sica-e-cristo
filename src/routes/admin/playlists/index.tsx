import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { adminListPlaylists, saveOrder, type Playlist } from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { Cover } from "@/components/site/Cover";
import { ReorderList } from "@/components/admin/ReorderList";
import { AdminModal } from "@/components/admin/AdminModal";
import { PlaylistEditor } from "./$id";

export const Route = createFileRoute("/admin/playlists/")({
  component: AdminPlaylists,
});

function AdminPlaylists() {
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-playlists"], queryFn: adminListPlaylists });
  const [items, setItems] = useState<Playlist[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setItems(data);
      setDirty(false);
    }
  }, [data]);

  const save = async () => {
    setSaving(true);
    await saveOrder(
      "playlists",
      "sort_order",
      items.map((p) => p.id),
    );
    setSaving(false);
    setDirty(false);
    void queryClient.invalidateQueries();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">Playlists</h1>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)]"
        >
          <Plus size={16} /> Nova playlist
        </button>
      </div>
      {creating && (
        <AdminModal title="Nova playlist" onClose={() => setCreating(false)}>
          <PlaylistEditor id="nova" onClose={() => setCreating(false)} />
        </AdminModal>
      )}
      <p className="mt-2 text-sm text-[var(--muted-ink)]">
        Arraste (ou use as setas) para mudar a ordem em que aparecem no site.
      </p>
      {dirty && (
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="mt-3 rounded-full bg-[var(--coffee)] px-4 py-1.5 text-sm font-semibold text-[var(--cream)]"
        >
          {saving ? "Salvando…" : "Salvar ordem"}
        </button>
      )}
      <div className="mt-4">
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : items.length === 0 ? (
          <p className="rounded-xl bg-white/70 p-6 text-center text-[var(--muted-ink)]">
            Nenhuma playlist ainda.
          </p>
        ) : (
          <ReorderList
            items={items}
            onChange={(next) => {
              setItems(next);
              setDirty(true);
            }}
            render={(p) => (
              <Link
                to="/admin/playlists/$id"
                params={{ id: p.id }}
                className="flex items-center gap-3"
              >
                <Cover src={fileUrl("covers", p.cover_path)} alt="" className="h-10 w-10 rounded" />
                <span className="min-w-0 flex-1 truncate font-semibold">{p.title}</span>
                {!p.is_published && (
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs">Rascunho</span>
                )}
                <Pencil size={14} className="text-[var(--muted-ink)]" />
              </Link>
            )}
          />
        )}
      </div>
    </div>
  );
}
