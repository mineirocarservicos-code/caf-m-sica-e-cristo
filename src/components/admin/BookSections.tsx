import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  addSection,
  deleteSection,
  listSections,
  renameSection,
  saveSectionOrder,
  type BookSection,
} from "@/lib/books";

const input = "min-w-0 flex-1 rounded-lg border border-black/10 bg-white px-3 py-2";

/** Painel: seções que aparecem na tela Livros (adicionar, renomear, ordenar, excluir). */
export function BookSections() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["book-sections"], queryFn: listSections });
  const [newTitle, setNewTitle] = useState("");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["book-sections"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-books"] });
    void queryClient.invalidateQueries({ queryKey: ["books"] });
  };
  const run = async (fn: () => Promise<void>) => {
    setMsg(null);
    try {
      await fn();
      refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível agora.");
    }
  };

  const list = data ?? [];
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const ids = list.map((s) => s.id);
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    void run(() => saveSectionOrder(ids));
  };

  return (
    <section className="mt-5 rounded-2xl bg-white/80 p-4">
      <h2 className="text-lg font-bold">Seções da tela Livros</h2>
      <p className="mt-1 text-sm text-[var(--muted-ink)]">
        São as abas que aparecem para o leitor (ex.: Biblioteca, Kids, Atividades para imprimir). Ao enviar um livro, você
        escolhe em qual seção ele fica.
      </p>
      <ul className="mt-3 space-y-2">
        {list.map((s: BookSection, i) => {
          const value = edits[s.id] ?? s.title;
          const changed = value.trim() !== s.title && value.trim().length > 0;
          return (
            <li key={s.id} className="flex items-center gap-2">
              <input
                value={value}
                maxLength={60}
                onChange={(e) => setEdits((v) => ({ ...v, [s.id]: e.target.value }))}
                className={input}
              />
              {changed && (
                <button
                  type="button"
                  aria-label="Salvar nome"
                  onClick={() =>
                    void run(async () => {
                      await renameSection(s.id, value);
                      setEdits((v) => {
                        const { [s.id]: _drop, ...rest } = v;
                        return rest;
                      });
                    })
                  }
                  className="rounded-full bg-[var(--coffee)] p-2 text-[var(--cream)]"
                >
                  <Check size={16} />
                </button>
              )}
              <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-full p-2 disabled:opacity-30">
                <ArrowUp size={16} />
              </button>
              <button type="button" aria-label="Descer" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="rounded-full p-2 disabled:opacity-30">
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                aria-label={`Excluir ${s.title}`}
                onClick={() => {
                  if (window.confirm(`Excluir a seção "${s.title}"? Os livros dela ficam sem seção (não são apagados).`))
                    void run(() => deleteSection(s.id));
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
          if (!newTitle.trim()) return;
          void run(async () => {
            await addSection(newTitle, list.length + 1);
            setNewTitle("");
          });
        }}
      >
        <input value={newTitle} maxLength={60} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nova seção (ex.: Devocionais)" className={input} />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--coffee)] px-4 py-2 font-semibold text-[var(--cream)]">
          <Plus size={16} /> Adicionar
        </button>
      </form>
      {msg && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-800">{msg}</p>}
    </section>
  );
}
