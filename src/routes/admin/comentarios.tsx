import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { adminListComments, deleteComment, setCommentVisible, timeAgo } from "@/lib/social";

export const Route = createFileRoute("/admin/comentarios")({
  component: AdminComments,
});

function AdminComments() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-comments"], queryFn: adminListComments });
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");

  const refresh = () => void queryClient.invalidateQueries();
  const items = (data ?? []).filter((c) =>
    filter === "all" ? true : filter === "visible" ? c.is_visible : !c.is_visible,
  );

  return (
    <div>
      <h1 className="font-hand text-4xl text-[var(--coffee)]">Comentários</h1>
      <p className="mt-2 text-sm text-[var(--muted-ink)]">
        Os comentários aparecem no site na hora. Aqui você pode ocultar ou excluir.
      </p>
      <div className="mt-4 flex gap-2">
        {(
          [
            ["all", "Todos"],
            ["visible", "Visíveis"],
            ["hidden", "Ocultos"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === k ? "bg-[var(--coffee)] text-[var(--cream)]" : "bg-white/70"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {isLoading ? (
          <p className="text-[var(--muted-ink)]">Carregando…</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Não foi possível carregar. A tabela de comentários já foi criada (arquivo
            db/02-curtidas-e-comentarios.sql)?
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-xl bg-white/70 p-6 text-center text-[var(--muted-ink)]">
            Nenhum comentário por aqui.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((c) => (
              <li
                key={c.id}
                className={`rounded-xl bg-white/70 p-4 ${c.is_visible ? "" : "opacity-60"}`}
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-bold">{c.author_name}</span>{" "}
                      <span className="text-[var(--muted-ink)]">
                        · {timeAgo(c.created_at)} · em{" "}
                        <a href={`/m/${c.songs?.slug ?? ""}`} target="_blank" rel="noreferrer" className="underline">
                          {c.songs?.title ?? "música"}
                        </a>
                      </span>
                    </p>
                    <p className="mt-1 whitespace-pre-line break-words">{c.message}</p>
                    {!c.is_visible && (
                      <p className="mt-1 text-xs font-semibold text-[var(--muted-ink)]">Oculto no site</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await setCommentVisible(c.id, !c.is_visible);
                      refresh();
                    }}
                    aria-label={c.is_visible ? "Ocultar" : "Mostrar"}
                    title={c.is_visible ? "Ocultar" : "Mostrar"}
                    className="rounded-full p-2 hover:bg-[var(--sand)]"
                  >
                    {c.is_visible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm("Excluir este comentário?")) return;
                      await deleteComment(c.id);
                      refresh();
                    }}
                    aria-label="Excluir"
                    title="Excluir"
                    className="rounded-full p-2 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
