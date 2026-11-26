// Motor de atualização do banco (só roda no servidor do site).
// Lê os arquivos db/migrations/*.sql do próprio código-fonte e aplica, em ordem,
// os que ainda não estão registrados em public.schema_migrations.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const FILES = import.meta.glob("/db/migrations/*.sql", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export type MigrationStatus = { name: string; applied: boolean; applied_at: string | null };

export function allMigrations(): { name: string; sql: string }[] {
  return Object.entries(FILES)
    .map(([path, sql]) => ({
      name: path.split("/").pop()!.replace(/\.sql$/, ""),
      sql,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function appliedMap(): Promise<Map<string, string>> {
  const { data, error } = await supabaseAdmin
    .from("schema_migrations" as never)
    .select("name, applied_at");
  if (error) {
    throw new Error(
      "O motor de atualização ainda não foi instalado. Rode uma vez no Lovable o arquivo db/00-motor-de-atualizacao.sql.",
    );
  }
  const rows = (data ?? []) as unknown as { name: string; applied_at: string }[];
  return new Map(rows.map((r) => [r.name, r.applied_at]));
}

export async function migrationStatus(): Promise<MigrationStatus[]> {
  const applied = await appliedMap();
  const list: MigrationStatus[] = allMigrations().map((m) => ({
    name: m.name,
    applied: applied.has(m.name),
    applied_at: applied.get(m.name) ?? null,
  }));
  // inclui as aplicadas fora desta pasta (ex.: estrutura inicial)
  for (const [name, at] of applied) {
    if (!list.some((m) => m.name === name)) list.push({ name, applied: true, applied_at: at });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export async function applyPending(): Promise<{ applied: string[]; error?: string; failed?: string }> {
  const done = await appliedMap();
  const applied: string[] = [];
  for (const m of allMigrations()) {
    if (done.has(m.name)) continue;
    const { error } = await supabaseAdmin.rpc("exec_migration_sql" as never, { p_sql: m.sql } as never);
    if (error) return { applied, failed: m.name, error: error.message };
    const ins = await supabaseAdmin
      .from("schema_migrations" as never)
      .upsert({ name: m.name } as never, { onConflict: "name", ignoreDuplicates: true });
    if (ins.error) return { applied, failed: m.name, error: ins.error.message };
    applied.push(m.name);
  }
  return { applied };
}

/** Confere se quem chamou é admin do site (token da sessão do painel). */
export async function requireAdmin(request: Request): Promise<string | null> {
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return "Faça login no painel.";
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return "Sessão inválida. Entre de novo no painel.";
  const { data: role } = await supabaseAdmin
    .from("user_roles" as never)
    .select("role")
    .eq("user_id" as never, data.user.id as never)
    .eq("role" as never, "admin" as never)
    .maybeSingle();
  if (!role) return "Apenas o administrador pode atualizar o banco.";
  return null;
}

// ---------------- Atualização automática ----------------
// Chamada sozinha pelo site quando alguém abre a página. Aplica só os arquivos
// do próprio código (db/migrations) que ainda faltam; depois de tudo em dia,
// não faz mais nada até chegar um arquivo novo.
let upToDate = false;
let running: Promise<{ applied: string[]; error?: string; failed?: string }> | null = null;

export async function autoApply(): Promise<{ applied: string[]; error?: string; failed?: string; skipped?: boolean }> {
  if (upToDate) return { applied: [], skipped: true };
  running ??= applyPending().finally(() => {
    running = null;
  });
  const result = await running;
  if (!result.error) upToDate = true;
  return result;
}
