import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Portal } from "@/components/Portal";

/** Pop-up do painel: cadastros ("Novo livro", "Nova música"…) abrem aqui em vez de uma página inteira. */
export function AdminModal({
  title,
  onClose,
  children,
  bare = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** true: o conteúdo já é um cartão com título e botão de fechar próprios */
  bare?: boolean;
}) {
  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
        <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-black/60" />
        <div
          role="dialog"
          aria-label={title}
          className="admin-ui relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border-[3px] border-[var(--bk)] bg-[var(--cream)] shadow-[6px_6px_0_var(--bk)] sm:rounded-3xl"
        >
          {bare ? (
            <div className="[&>form]:mt-0 [&>form]:rounded-none [&>form]:shadow-none">{children}</div>
          ) : (
            <>
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-[3px] border-[var(--bk)] bg-[var(--card-bg)] px-5 py-3">
                <h2 className="font-hand text-3xl text-[var(--coffee)]">{title}</h2>
                <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-xl border-[3px] border-[var(--bk)] bg-white p-2 shadow-[3px_3px_0_var(--bk)]">
                  <X size={20} />
                </button>
              </div>
              <div className="p-5">{children}</div>
            </>
          )}
        </div>
      </div>
    </Portal>
  );
}
