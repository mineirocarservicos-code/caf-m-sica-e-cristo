import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/**
 * Ao abrir o site, pede ao servidor para aplicar as atualizações de banco que
 * vieram pelo GitHub (pasta db/migrations). Uma vez por sessão do navegador.
 */
export function AutoDbUpdate() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const KEY = "cmc-db-auto";
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* segue mesmo sem armazenamento */
    }
    fetch("/api/banco-auto", { method: "POST" })
      .then((r) => r.json())
      .then((r: { applied?: string[] }) => {
        if (r.applied && r.applied.length > 0) void queryClient.invalidateQueries();
      })
      .catch(() => {});
  }, [queryClient]);
  return null;
}
