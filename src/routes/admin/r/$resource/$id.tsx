import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Save, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { slugify } from "@/lib/api";
import { deleteRow, getRow, saveRow, uniqueSlug, type Row } from "@/lib/content";
import { db } from "@/lib/db";
import { RESOURCES } from "@/lib/resources";
import { FieldInput } from "@/components/admin/FieldInput";

export const Route = createFileRoute("/admin/r/$resource/$id")({
  component: ResourceEditorRoute,
});

function ResourceEditorRoute() {
  const { resource, id } = Route.useParams();
  return <ResourceEditor resource={resource} id={id} />;
}

export function ResourceEditor({
  resource: key,
  id,
  onClose,
}: {
  resource: string;
  id: string;
  onClose?: (() => void) | undefined;
}) {
  const res = RESOURCES[key];
  const isNew = id === "novo";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: row, isLoading } = useQuery({
    queryKey: ["admin-row", key, id],
    queryFn: () => getRow(res!.table, id),
    enabled: !!res && !isNew,
  });

  const [values, setValues] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (row) setValues(row);
    else if (isNew) setValues(res?.hasPublish ? { is_published: true } : {});
  }, [row, isNew, res?.hasPublish]);

  if (!res) return <p>Seção não encontrada.</p>;
  if (!isNew && isLoading) return <p className="text-[var(--muted-ink)]">Carregando…</p>;
  if (!isNew && !row) return <p>Item não encontrado.</p>;

  const set = (name: string, value: unknown) => setValues((v) => ({ ...v, [name]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const missing = res.fields.find((f) => f.required && !String(values[f.name] ?? "").trim());
    if (missing) {
      setError(`Preencha: ${missing.label}`);
      return;
    }
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {};
      for (const f of res.fields) {
        if (f.name in values) payload[f.name] = values[f.name] === "" ? null : values[f.name];
        if (f.durationField && f.durationField in values) payload[f.durationField] = values[f.durationField];
      }
      if (res.hasPublish) payload["is_published"] = !!values["is_published"];
      if (res.fixed) Object.assign(payload, res.fixed);
      if (isNew) {
        payload["slug"] = await uniqueSlug(
          res.table,
          slugify(String(values[res.slugFrom] ?? "")),
          undefined,
          res.fixed ?? {},
        );
        if (res.sortColumn) payload[res.sortColumn] = 999;
      }
      const result = await saveRow(res.table, isNew ? null : id, payload);
      setSaved(true);
      await queryClient.invalidateQueries();
      if (isNew) {
        if (onClose) onClose();
        else
          void navigate({
            to: "/admin/r/$resource/$id",
            params: { resource: key, id: result.id },
            replace: true,
          });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!row || !window.confirm(`Excluir "${String(row[res.titleField] ?? "")}"?`)) return;
    setBusy(true);
    try {
      // apaga também os arquivos enviados
      const covers: string[] = [];
      const audios: string[] = [];
      for (const f of res.fields) {
        const v = (row as Row)[f.name];
        if (f.type === "image" && typeof v === "string") covers.push(v);
        if (f.type === "images" && Array.isArray(v)) covers.push(...(v as string[]));
        if (f.type === "audio" && typeof v === "string") audios.push(v);
      }
      await deleteRow(res.table, id);
      if (covers.length) await db().storage.from("covers").remove(covers);
      if (audios.length) await db().storage.from("audio").remove(audios);
      await queryClient.invalidateQueries();
      void navigate({ to: "/admin/r/$resource", params: { resource: key } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir.");
      setBusy(false);
    }
  };

  const slug = typeof values["slug"] === "string" ? (values["slug"] as string) : null;

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className={onClose ? "hidden" : "flex items-center gap-3"}>
        <Link
          to="/admin/r/$resource"
          params={{ resource: key }}
          className="rounded-full p-2 hover:bg-[var(--sand)]"
          aria-label="Voltar"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="min-w-0 flex-1 truncate font-hand text-3xl text-[var(--coffee)]">
          {isNew ? `Novo: ${res.singular}` : `Editar ${res.singular.toLowerCase()}`}
        </h1>
        {!isNew && slug && res.publicPath && (
          <a
            href={res.publicPath(slug)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--coffee)] px-3 py-1.5 text-sm font-semibold text-[var(--coffee)]"
          >
            <ExternalLink size={14} /> Ver no site
          </a>
        )}
      </div>

      <div className="grid gap-5 rounded-2xl bg-white/70 p-5 sm:grid-cols-2">
        {res.fields.map((f) => (
          <div key={f.name} className={f.wide || f.type === "images" ? "sm:col-span-2" : ""}>
            <label className="mb-1 block text-sm font-semibold">
              {f.label}
              {f.required && <span className="text-red-700"> *</span>}
            </label>
            <FieldInput
              field={f}
              value={values[f.name]}
              onChange={(v) => set(f.name, v)}
              onExtra={set}
              folder={`${res.folder}/${isNew ? "novo" : id}`}
            />
            {f.help && <p className="mt-1 text-xs text-[var(--muted-ink)]">{f.help}</p>}
          </div>
        ))}
        {res.hasPublish && (
          <label className="flex cursor-pointer items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={!!values["is_published"]}
              onChange={(e) => set("is_published", e.target.checked)}
              className="h-5 w-5 accent-[var(--coffee)]"
            />
            Publicado (visível no site)
          </label>
        )}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {saved && !busy && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Salvo!</p>}

      <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-[var(--line)] bg-[var(--cream)] px-4 py-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--coffee)] px-6 py-3 font-semibold text-[var(--cream)] disabled:opacity-60"
        >
          <Save size={16} /> {busy ? "Salvando…" : "Salvar"}
        </button>
        {!isNew && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="ml-auto inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 size={16} /> Excluir
          </button>
        )}
      </div>
    </form>
  );
}
