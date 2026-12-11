import { useCallback, useState } from "react";

// Guarda o que a pessoa fez no Estúdio enquanto o site estiver aberto: ao voltar,
// o último versículo, frase ou música continua lá, com o vídeo já pronto.
const mem = new Map<string, unknown>();

export function cacheGet<T>(key: string): T | undefined {
  return mem.get(key) as T | undefined;
}
export function cacheSet(key: string, value: unknown) {
  mem.set(key, value);
}

export function useCached<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => (mem.has(key) ? (mem.get(key) as T) : initial));
  const set = useCallback(
    (next: T | ((p: T) => T)) => {
      setValue((p) => {
        const nv = typeof next === "function" ? (next as (p: T) => T)(p) : next;
        mem.set(key, nv);
        return nv;
      });
    },
    [key],
  );
  return [value, set];
}
