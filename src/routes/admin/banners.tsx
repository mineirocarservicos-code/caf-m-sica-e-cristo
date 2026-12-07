import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  adminListBanners,
  deleteBanner,
  saveBanner,
  saveBannerOrder,
  uploadFile,
  type Banner,
} from "@/lib/api";
import { fileUrl } from "@/lib/db";
import { ReorderList } from "@/components/admin/ReorderList";
import { AdminModal } from "@/components/admin/AdminModal";

export const Route = createFileRoute("/admin/banners")({
  component: AdminBanners,
});

type Form = {
  title: string;
  subtitle: string;
  button_label: string;
  link_url: string;
  is_active: boolean;
};

const EMPTY: Form = { title: "", subtitle: "", button_label: "", link_url: "", is_active: true };

function AdminBanners() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-banners"], queryFn: adminListBanners });
  const [items, setItems] = useState<Banner[]>([]);
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState<Banner | "new" | null>(null);

  useEffect(() => {
    if (data) {
      setItems(data);
      setDirty(false);
    }
  }, [data]);

  const saveOrder = async () => {
    await saveBannerOrder(items.map((b) => b.id));
    setDirty(false);
    void queryClient.invalidateQueries();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">Banners</h1>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)]"
        >
          <Plus size={16} /> Novo banner
        </button>
      </div>
      <p className="mt-2 text-sm text-[var(--muted-ink)]">
        Os banners aparecem no topo da página inicial e passam sozinhos. Sem nenhum banner ativo, o
        site mostra o banner padrão do Café, Música e Cristo. Imagem ideal: horizontal, 1600 × 600.
      </p>

      {editing && (
        <AdminModal title={editing === "new" ? "Novo banner" : "Editar banner"} onClose={() => setEditing(null)} bare>
        <BannerForm
          banner={editing === "new" ? null : editing}
          nextOrder={items.length}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void queryClient.invalidateQueries();
          }}
        />
        </AdminModal>
      )}

      {dirty && (
        <button
          type="button"
          onClick={saveOrder}
          className="mt-4 rounded-full bg-[var(--coffee)] px-4 py-1.5 text-sm font-semibold text-[var(--cream)]"
        >
          Salvar ordem
        </button>
      )}

      <div className="mt-4">
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Não foi possível carregar os banners. As tabelas do banco já foram criadas?
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-xl bg-white/70 p-6 text-center text-[var(--muted-ink)]">
            Nenhum banner ainda.
          </p>
        ) : (
          <ReorderList
            items={items}
            onChange={(next) => {
              setItems(next);
              setDirty(true);
            }}
            render={(b) => (
              <button
                type="button"
                onClick={() => setEditing(b)}
                className="flex w-full items-center gap-3 text-left"
              >
                {b.image_path ? (
                  <img
                    src={fileUrl("covers", b.image_path) ?? ""}
                    alt=""
                    className="h-12 w-24 shrink-0 rounded object-cover"
                  />
                ) : (
                  <span className="h-12 w-24 shrink-0 rounded bg-[var(--sand)]" />
                )}
                <span className="min-w-0 flex-1 truncate font-semibold">{b.title}</span>
                {!b.is_active && (
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs">Desligado</span>
                )}
                <Pencil size={14} className="text-[var(--muted-ink)]" />
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}

function BannerForm({
  banner,
  nextOrder,
  onClose,
  onSaved,
}: {
  banner: Banner | null;
  nextOrder: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Form>(
    banner
      ? {
          title: banner.title,
          subtitle: banner.subtitle ?? "",
          button_label: banner.button_label ?? "",
          link_url: banner.link_url ?? "",
          is_active: banner.is_active,
        }
      : EMPTY,
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      let saved = await saveBanner(banner?.id ?? null, {
        title: form.title.trim(),
        subtitle: form.subtitle.trim() || null,
        button_label: form.button_label.trim() || null,
        link_url: form.link_url.trim() || null,
        is_active: form.is_active,
        ...(banner ? {} : { sort_order: nextOrder }),
      });
      if (file) {
        const image_path = await uploadFile("covers", `banners/${saved.id}`, file, saved.image_path);
        saved = await saveBanner(saved.id, { image_path });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!banner || !window.confirm(`Excluir o banner "${banner.title}"?`)) return;
    setBusy(true);
    await deleteBanner(banner);
    onSaved();
  };

  const image = preview ?? fileUrl("covers", banner?.image_path);

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-white/80 p-5 shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{banner ? "Editar banner" : "Novo banner"}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-full p-1 hover:bg-[var(--sand)]">
          <X size={18} />
        </button>
      </div>

      <label className="block cursor-pointer">
        <div className="relative aspect-[16/6] w-full overflow-hidden rounded-xl bg-[var(--sand)]">
          {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
          <div className="absolute bottom-4 left-4 max-w-[70%] text-white">
            <p className="text-xl font-extrabold leading-tight sm:text-3xl">{form.title || "Título do banner"}</p>
            {form.subtitle && <p className="mt-1 text-sm opacity-90">{form.subtitle}</p>}
          </div>
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">
            <ImagePlus size={14} /> {image ? "Trocar imagem" : "Escolher imagem"}
          </span>
        </div>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-semibold">Título</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} className="input" required />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-semibold">Subtítulo</label>
          <input value={form.subtitle} onChange={(e) => set("subtitle", e.target.value)} className="input" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold">Texto do botão</label>
          <input
            value={form.button_label}
            onChange={(e) => set("button_label", e.target.value)}
            className="input"
            placeholder="Ouvir agora"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold">Link do botão</label>
          <input
            value={form.link_url}
            onChange={(e) => set("link_url", e.target.value)}
            className="input"
            placeholder="/m/ida-sem-volta ou https://…"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => set("is_active", e.target.checked)}
          className="h-5 w-5 accent-[var(--coffee)]"
        />
        Ativo (aparece no site)
      </label>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-2.5 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          <Save size={16} /> {busy ? "Salvando…" : "Salvar"}
        </button>
        {banner && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="ml-auto inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 size={16} /> Excluir
          </button>
        )}
      </div>
    </form>
  );
}
