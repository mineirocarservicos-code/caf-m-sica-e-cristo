import { useQuery } from "@tanstack/react-query";
import { db } from "./db";

export type Migration = { name: string; applied: boolean; applied_at: string | null };

export async function callDbApi(method: "GET" | "POST") {
  const { data } = await db().auth.getSession();
  const res = await fetch("/api/banco", {
    method,
    headers: { authorization: `Bearer ${data.session?.access_token ?? ""}` },
  });
  const body = (await res.json().catch(() => ({}))) as {
    migrations?: Migration[];
    applied?: string[];
    failed?: string;
    error?: string;
  };
  if (!res.ok && !body.error) body.error = `Erro ${res.status}`;
  return body;
}

export function usePendingMigrations() {
  return useQuery({
    queryKey: ["db-migrations"],
    queryFn: () => callDbApi("GET"),
    staleTime: 30_000,
  });
}

