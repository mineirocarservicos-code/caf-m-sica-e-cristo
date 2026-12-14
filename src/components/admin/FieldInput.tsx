import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, FileText, ImagePlus, Loader2, Music, X } from "lucide-react";
import { useState } from "react";
import { adminListSongs, formatTime, readAudioDuration, uploadFile } from "@/lib/api";
import { listCategories } from "@/lib/content";
import { fileUrl } from "@/lib/db";
import type { Field } from "@/lib/resources";

type Props = {
  field: Field;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Para áudio: grava a duração em outra coluna. */
  onExtra?: (name: string, value: unknown) => void;
  folder: string;
};

const input = "input";

export function centsToText(v: unknown): string {
  return typeof v === "number" ? (v / 100).toFixed(2).replace(".", ",") : "";
}

export function textToCents(t: string): number | null {
  const clean = t.replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

function toLocalInput(v: unknown): string {
  if (typeof v !== "string" || !v) return "";
  const d = new Date(v);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function Uploading() {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-[var(--muted-ink)]">
      <Loader2 size={14} className="animate-spin" /> Enviando…
    </span>
  );
}

export function FieldInput({ field, value, onChange, onExtra, folder }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (bucket: "audio" | "covers", file: File) => {
    setBusy(true);
    setError(null);
    try {
      return await uploadFile(bucket, folder, file);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha no envio");
      return null;
    } finally {
      setBusy(false);
    }
  };

  switch (field.type) {
    case "text":
    case "url":
      return (
        <input
          type={field.type === "url" ? "url" : "text"}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          className={input}
        />
      );
    case "textarea":
      return (
        <textarea
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          rows={3}
          className={input}
        />
      );
    case "longtext":
      return (
        <textarea
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? "Escreva aqui. As quebras de linha são mantidas."}
          rows={12}
          className={`${input} leading-relaxed`}
        />
      );
    case "number":
      return (
        <input
          type="number"
          value={value == null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className={input}
        />
      );
    case "price":
      return <PriceInput value={value} onChange={onChange} placeholder={field.placeholder} />;
    case "boolean":
      return (
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          className="h-5 w-5 accent-[var(--coffee)]"
        />
      );
    case "date":
      return (
        <input
          type="date"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          className={input}
        />
      );
    case "datetime":
      return (
        <input
          type="datetime-local"
          value={toLocalInput(value)}
          onChange={(e) =>
            onChange(e.target.value ? new Date(e.target.value).toISOString() : null)
          }
          className={input}
        />
      );
    case "color":
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={(value as string) || "#8A5A2B"}
            onChange={(e) => onChange(e.target.value)}
            className="h-11 w-14 cursor-pointer rounded border border-[var(--line)] bg-white"
          />
          <input
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="#8A5A2B"
            className={input}
          />
        </div>
      );
    case "tags":
      return (
        <input
          value={Array.isArray(value) ? (value as string[]).join(", ") : ""}
          onChange={(e) =>
            onChange(
              e.target.value
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            )
          }
          placeholder={field.placeholder}
          className={input}
        />
      );
    case "song":
      return <SongSelect value={value as string | null} onChange={onChange} />;
    case "category":
      return (
        <CategorySelect
          kind={field.categoryKind ?? "music"}
          value={value as string | null}
          onChange={onChange}
        />
      );
    case "image": {
      const src = fileUrl("covers", value as string | null);
      return (
        <div>
          <label className="block w-40 cursor-pointer">
            <div className="flex aspect-square w-40 items-center justify-center overflow-hidden rounded-xl bg-[var(--sand)]">
              {src ? (
                <img src={src} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="text-[var(--muted-ink)]" />
              )}
            </div>
            <span className="mt-2 block text-center text-sm font-semibold text-[var(--coffee)]">
              {busy ? <Uploading /> : src ? "Trocar imagem" : "Escolher imagem"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const path = await upload("covers", f);
                if (path) onChange(path);
              }}
            />
          </label>
          {src && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="mt-1 w-40 text-center text-xs text-red-700"
            >
              Remover
            </button>
          )}
          {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
      );
    }
    case "images": {
      const list = Array.isArray(value) ? (value as string[]) : [];
      const move = (from: number, to: number) => {
        if (to < 0 || to >= list.length) return;
        const next = [...list];
        const [x] = next.splice(from, 1);
        next.splice(to, 0, x as string);
        onChange(next);
      };
      return (
        <div>
          <div className="flex flex-wrap gap-3">
            {list.map((p, i) => (
              <div key={p} className="relative w-28">
                <img
                  src={fileUrl("covers", p) ?? ""}
                  alt=""
                  className="aspect-square w-28 rounded-lg object-cover"
                />
                {i === 0 && (
                  <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[10px] font-bold text-white">
                    CAPA
                  </span>
                )}
                <div className="mt-1 flex justify-between">
                  <button type="button" onClick={() => move(i, i - 1)} aria-label="Mover para a esquerda">
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(list.filter((x) => x !== p))}
                    aria-label="Remover foto"
                    className="text-red-700"
                  >
                    <X size={14} />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} aria-label="Mover para a direita">
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
            <label className="flex aspect-square w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-[var(--line)] text-sm text-[var(--muted-ink)] hover:border-[var(--coffee)]">
              {busy ? <Uploading /> : (<><ImagePlus size={20} /> Adicionar</>)}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  const added: string[] = [];
                  for (const f of files) {
                    const path = await upload("covers", f);
                    if (path) added.push(path);
                  }
                  onChange([...list, ...added]);
                }}
              />
            </label>
          </div>
          {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
      );
    }
    case "file": {
      const atual = value as string | null;
      return (
        <div>
          {atual && <p className="mb-2 break-all text-xs text-[var(--muted-ink)]">Arquivo guardado: {atual.split("/").pop()}</p>}
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-[var(--line)] p-4 hover:border-[var(--coffee)]">
            <FileText size={18} className="text-[var(--coffee)]" />
            <span className="text-sm">{busy ? <Uploading /> : atual ? "Trocar arquivo" : "Escolher arquivo (PDF, ZIP, EPUB...)"}</span>
            <input
              type="file"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setBusy(true);
                setError(null);
                try {
                  const path = await uploadFile("audio", "produtos-digitais", f, atual);
                  onChange(path);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Falha no envio");
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
      );
    }
    case "audio": {
      const src = fileUrl("audio", value as string | null);
      return (
        <div>
          {src && <audio controls preload="none" src={src} className="mb-2 w-full" />}
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-[var(--line)] p-4 hover:border-[var(--coffee)]">
            <Music size={18} className="text-[var(--coffee)]" />
            <span className="text-sm">{busy ? <Uploading /> : src ? "Trocar áudio" : "Escolher MP3"}</span>
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const duration = await readAudioDuration(f);
                const path = await upload("audio", f);
                if (path) {
                  onChange(path);
                  if (field.durationField) onExtra?.(field.durationField, duration);
                }
              }}
            />
          </label>
          {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        </div>
      );
    }
  }
}

function PriceInput({
  value,
  onChange,
  placeholder,
}: {
  value: unknown;
  onChange: (v: unknown) => void;
  placeholder?: string | undefined;
}) {
  const [text, setText] = useState(centsToText(value));
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--muted-ink)]">R$</span>
      <input
        inputMode="decimal"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(textToCents(e.target.value));
        }}
        placeholder={placeholder}
        className="input pl-10"
      />
    </div>
  );
}

function SongSelect({ value, onChange }: { value: string | null; onChange: (v: unknown) => void }) {
  const { data } = useQuery({ queryKey: ["admin-songs"], queryFn: adminListSongs });
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} className="input">
      <option value="">— Nenhuma —</option>
      {(data ?? []).map((s) => (
        <option key={s.id} value={s.id}>
          {s.title} {s.duration_seconds ? `(${formatTime(s.duration_seconds)})` : ""}
        </option>
      ))}
    </select>
  );
}

function CategorySelect({
  kind,
  value,
  onChange,
}: {
  kind: "music" | "product" | "post";
  value: string | null;
  onChange: (v: unknown) => void;
}) {
  const { data } = useQuery({ queryKey: ["categories", kind], queryFn: () => listCategories(kind) });
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} className="input">
      <option value="">— Sem categoria —</option>
      {(data ?? []).map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
