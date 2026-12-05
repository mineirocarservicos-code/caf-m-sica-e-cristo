// Avisos em pop-up (com a xícara e o disco): sucesso, erro e informação.
import { createContext, useContext } from "react";

export type Notice = {
  kind: "success" | "error" | "info";
  title: string;
  text?: string | undefined;
  /** milissegundos até fechar sozinho (sucesso fecha em ~3 s; erro espera o toque) */
  autoClose?: number | undefined;
};

export const NoticeContext = createContext<{ notify: (n: Notice) => void } | null>(null);

export function useNotice(): { notify: (n: Notice) => void } {
  return useContext(NoticeContext) ?? { notify: () => undefined };
}
