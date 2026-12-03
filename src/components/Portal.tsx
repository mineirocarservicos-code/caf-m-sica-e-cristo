import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Desenha o conteúdo direto no <body>. Pop-ups (janelas por cima da tela) precisam disso:
 * dentro de um cabeçalho com "blur" ou animação, o navegador prende o pop-up dentro do
 * cabeçalho e só aparece a pontinha dele.
 */
export function Portal({ children }: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => setEl(document.body), []);
  return el ? createPortal(children, el) : null;
}
