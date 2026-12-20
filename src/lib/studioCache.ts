import { useCallback, useState } from "react";

// Guarda o que a pessoa fez no Estúdio enquanto o site estiver aberto: ao voltar,
// o último versículo, frase ou música continua lá, com o vídeo já pronto.
// Também fica no aparelho (localStorage / IndexedDB): se o celular recarregar o site ao voltar
// do WhatsApp ou do Instagram, o último trabalho continua lá. Só some quando a pessoa gerar outro.
const mem = new Map<string, unknown>();
const LS = "cmc-st:";

function lsGet(key: string): unknown {
  try {
    const raw = localStorage.getItem(LS + key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}
function lsSet(key: string, v: unknown) {
  try {
    localStorage.setItem(LS + key, JSON.stringify(v));
  } catch {
    /* sem espaço: segue só na memória */
  }
}

/** Se o aparelho não responder em `ms`, segue sem esperar (alguns navegadores travam o IndexedDB). */
function limite<T>(p: Promise<T>, ms: number, vazio: T): Promise<T> {
  return Promise.race([p, new Promise<T>((res) => setTimeout(() => res(vazio), ms))]);
}

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open("cmc-estudio", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("blobs");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error("bloqueado"));
  });
}
/** Guarda um arquivo (vídeo/imagem) pronto, com uma etiqueta para saber de qual cena ele é. */
export function saveBlob(key: string, blob: Blob, tag: string): Promise<void> {
  return limite(saveBlobSemLimite(key, blob, tag), 3000, undefined);
}
async function saveBlobSemLimite(key: string, blob: Blob, tag: string) {
  try {
    const db = await idb();
    await new Promise<void>((res, rej) => {
      const tx = db.transaction("blobs", "readwrite");
      tx.objectStore("blobs").put({ blob, tag }, key);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  } catch {
    /* sem IndexedDB: fica só na memória */
  }
}
export function loadBlob(key: string): Promise<{ blob: Blob; tag: string } | null> {
  return limite(loadBlobSemLimite(key), 2000, null);
}
async function loadBlobSemLimite(key: string): Promise<{ blob: Blob; tag: string } | null> {
  try {
    const db = await idb();
    return await new Promise((res) => {
      const rq = db.transaction("blobs").objectStore("blobs").get(key);
      rq.onsuccess = () => res((rq.result as { blob: Blob; tag: string } | undefined) ?? null);
      rq.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}

export function cacheGet<T>(key: string): T | undefined {
  return mem.get(key) as T | undefined;
}
export function cacheSet(key: string, value: unknown) {
  mem.set(key, value);
}
/** Vale para o que é texto/número simples (vai para o aparelho também). */
export function cacheSetPersist(key: string, value: unknown) {
  mem.set(key, value);
  lsSet(key, value);
}
export function cacheGetPersist<T>(key: string): T | undefined {
  if (mem.has(key)) return mem.get(key) as T;
  const v = lsGet(key);
  if (v !== undefined) mem.set(key, v);
  return v as T | undefined;
}

export function useCached<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    const c = cacheGetPersist<T>(key);
    return c !== undefined ? c : initial;
  });
  const set = useCallback(
    (next: T | ((p: T) => T)) => {
      setValue((p) => {
        const nv = typeof next === "function" ? (next as (p: T) => T)(p) : next;
        cacheSetPersist(key, nv);
        return nv;
      });
    },
    [key],
  );
  return [value, set];
}
