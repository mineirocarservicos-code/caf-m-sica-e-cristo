import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  KIND_TITLE,
  addOption,
  listAllOptions,
  removeOption,
  renameOption,
  saveOptionOrder,
  type OptionKind,
  type ProfileOption,
} from "@/lib/profileOptions";

export const Route = createFileRoute("/admin/categorias-perfil")({
  component: AdminCategoriasPerfil,
});

const input = "min-w-0 flex-1 rounded-lg border border-black/10 bg-white px-3 py-2";

function AdminCategoriasPerfil() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Categorias do perfil</h1>
      <p className="mt-1 text-sm text-[var(--muted-ink)]">
        São as opções que a pessoa marca no perfil dela (e que aparecem na credencial de membro). Adicione, renomeie,
        ordene ou exclua.
      </p>
      {(["music", "book", "theme"] as OptionKind[]).map((k) => (
        <Group key={k} kind={k} />
      ))}
    </div>
  );
}

function Group({ kind }: { kind: OptionKind }) {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["profile-options"], queryFn: listAllOptions });
  const [newLabel, setNewLabel] = useState("");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const list = (data ?? []).filter((o) => o.kind === kind);

  const run = async (fn: () => Promise<void>) => {
    setMsg(null);
    try {
      await fn();
      await queryClient.invalidateQueries({ queryKey: ["profile-options"] });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível agora.");
    }
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const ids = list.map((o) => o.id);
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    void run(() => saveOptionOrder(ids));
  };

  return (
    <section className="mt-5 rounded-2xl bg-white/80 p-4">
      <h2 className="text-lg font-bold">{KIND_TITLE[kind]}</h2>
      <ul className="mt-3 space-y-2">
        {list.map((o: ProfileOption, i) => {
          const value = edits[o.id] ?? o.label;
          const changed = value.trim() !== o.label && value.trim().length > 0;
          return (
            <li key={o.id} className="flex items-center gap-2">
              <input value={value} maxLength={40} onChange={(e) => setEdits((v) => ({ ...v, [o.id]: e.target.value }))} className={input} />
              {changed && (
                <button
                  type="button"
                  aria-label="Salvar nome"
                  onClick={() =>
                    void run(async () => {
                      await renameOption(o.id, value);
                      setEdits((v) => {
                        const { [o.id]: _x, ...rest } = v;
                        return rest;
                      });
                    })
                  }
                  className="rounded-full bg-[var(--coffee)] p-2 text-[var(--cream)]"
                >
                  <Check size={16} />
                </button>
              )}
              <button type="button" aria-label="Subir" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-full p-2 disabled:opacity-30">
                <ArrowUp size={16} />
              </button>
              <button type="button" aria-label="Descer" onClick={() => move(i, 1)} disabled={i === list.length - 1} className="rounded-full p-2 disabled:opacity-30">
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                aria-label="Excluir"
                onClick={() => {
                  if (window.confirm(`Excluir "${o.label}"?`)) void run(() => removeOption(o.id));
                }}
                className="rounded-full p-2 text-red-700"
              >
                <Trash2 size={16} />
              </button>
            </li>
          );
        })}
      </ul>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newLabel.trim()) return;
          void run(async () => {
            await addOption(kind, newLabel, list.length + 1);
            setNewLabel("");
          });
        }}
      >
        <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} maxLength={40} placeholder="Nova opção" className={input} />
        <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-[var(--coffee)] px-4 py-2 font-semibold text-[var(--cream)]">
          <Plus size={16} /> Adicionar
        </button>
      </form>
      {msg && <p className="mt-2 text-sm text-red-700">{msg}</p>}
    </section>
  );
}
