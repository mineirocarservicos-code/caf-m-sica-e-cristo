import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import { useState, type ReactNode } from "react";

/**
 * Lista que pode ser reordenada: arrastar e soltar no computador
 * e setas ↑ ↓ no celular.
 */
export function ReorderList<T extends { id: string }>({
  items,
  onChange,
  render,
  onRemove,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, index: number) => ReactNode;
  onRemove?: (item: T) => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item as T);
    onChange(next);
  };

  return (
    <ul className="divide-y divide-[var(--line)] rounded-xl bg-white/70">
      {items.map((item, i) => (
        <li
          key={item.id}
          draggable
          onDragStart={(e) => {
            setDragIndex(i);
            e.dataTransfer.effectAllowed = "move";
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setOverIndex(i);
          }}
          onDragLeave={() => setOverIndex((o) => (o === i ? null : o))}
          onDrop={(e) => {
            e.preventDefault();
            if (dragIndex !== null) move(dragIndex, i);
            setDragIndex(null);
            setOverIndex(null);
          }}
          onDragEnd={() => {
            setDragIndex(null);
            setOverIndex(null);
          }}
          className={`flex items-center gap-2 p-2 transition ${dragIndex === i ? "opacity-40" : ""} ${overIndex === i && dragIndex !== i ? "bg-[var(--sand)]" : ""}`}
        >
          <GripVertical
            size={18}
            className="hidden shrink-0 cursor-grab text-[var(--muted-ink)] sm:block"
          />
          <span className="w-6 shrink-0 text-right text-sm tabular-nums text-[var(--muted-ink)]">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">{render(item, i)}</div>
          <button
            type="button"
            onClick={() => move(i, i - 1)}
            disabled={i === 0}
            aria-label="Subir"
            className="rounded p-1.5 hover:bg-[var(--sand)] disabled:opacity-25"
          >
            <ArrowUp size={16} />
          </button>
          <button
            type="button"
            onClick={() => move(i, i + 1)}
            disabled={i === items.length - 1}
            aria-label="Descer"
            className="rounded p-1.5 hover:bg-[var(--sand)] disabled:opacity-25"
          >
            <ArrowDown size={16} />
          </button>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label="Remover"
              className="rounded p-1.5 text-red-700 hover:bg-red-50"
            >
              <X size={16} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
