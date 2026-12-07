import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { listRows, saveOrderGeneric, type Row } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import { RESOURCES } from "@/lib/resources";
import { ReorderList } from "@/components/admin/ReorderList";
import { AdminModal } from "@/components/admin/AdminModal";
import { ResourceEditor } from "./$id";

export const Route = createFileRoute("/admin/r/$resource/")({
  component: ResourceList,
});

function thumb(row: Row, field?: string): string | null {
  if (!field) return null;
  const v = row[field];
  const path = Array.isArray(v) ? (v[0] as string | undefined) : (v as string | null);
  return fileUrl("covers", path ?? null);
}

function ResourceList() {
  const { resource: key } = Route.useParams();
  const res = RESOURCES[key];
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-rows", key],
    queryFn: () =>
      listRows(res!.table, {
        orderBy: res!.orderBy,
        ascending: res!.ascending ?? false,
        ...(res!.fixed ? { filter: res!.fixed } : {}),
      }),
    enabled: !!res,
  });
  const [items, setItems] = useState<Row[]>([]);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (data) {
      setItems(data);
      setDirty(false);
    }
  }, [data]);

  if (!res) return <p>Seção não encontrada.</p>;

  const renderRow = (row: Row) => {
    const img = thumb(row, res.thumbField);
    const color = typeof row["color"] === "string" ? (row["color"] as string) : null;
    return (
      <Link
        to="/admin/r/$resource/$id"
        params={{ resource: key, id: row.id }}
        className="flex items-center gap-3"
      >
        {img ? (
          <img src={img} alt="" className="h-11 w-11 shrink-0 rounded object-cover" />
        ) : (
          <span
            className="h-11 w-11 shrink-0 rounded bg-[var(--sand)]"
            style={color ? { backgroundColor: color } : undefined}
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{String(row[res.titleField] ?? "")}</p>
          {res.subtitle && (
            <p className="truncate text-sm text-[var(--muted-ink)]">{res.subtitle(row)}</p>
          )}
        </div>
        {res.hasPublish && (
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${row["is_published"] ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"}`}
          >
            {row["is_published"] ? "Publicado" : "Rascunho"}
          </span>
        )}
        <Pencil size={14} className="shrink-0 text-[var(--muted-ink)]" />
      </Link>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-hand text-4xl text-[var(--coffee)]">{res.title}</h1>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--coffee)] px-5 py-2.5 font-semibold text-[var(--cream)]"
        >
          <Plus size={16} /> Novo
        </button>
      </div>

      {creating && (
        <AdminModal title={`Novo: ${res.singular}`} onClose={() => setCreating(false)}>
          <ResourceEditor resource={key} id="novo" onClose={() => setCreating(false)} />
        </AdminModal>
      )}

      {res.sortColumn && items.length > 1 && (
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Arraste ou use as setas para mudar a ordem no site.
        </p>
      )}
      {dirty && (
        <button
          type="button"
          onClick={async () => {
            await saveOrderGeneric(res.table, res.sortColumn!, items.map((r) => r.id));
            setDirty(false);
            void queryClient.invalidateQueries();
          }}
          className="mt-3 rounded-full bg-[var(--coffee)] px-4 py-1.5 text-sm font-semibold text-[var(--cream)]"
        >
          Salvar ordem
        </button>
      )}

      <div className="mt-4">
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Não foi possível carregar. As tabelas do banco já foram criadas?
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-xl bg-white/70 p-6 text-center text-[var(--muted-ink)]">
            Nada cadastrado ainda. Clique em "Novo".
          </p>
        ) : res.sortColumn ? (
          <ReorderList
            items={items}
            onChange={(next) => {
              setItems(next);
              setDirty(true);
            }}
            render={renderRow}
          />
        ) : (
          <ul className="divide-y divide-[var(--line)] rounded-xl bg-white/70">
            {items.map((row) => (
              <li key={row.id} className="p-3 hover:bg-[var(--sand)]/50">
                {renderRow(row)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
