import { PGlite } from "@electric-sql/pglite";
import { readdir, readFile, writeFile } from "node:fs/promises";

export async function migrationDatabase() {
  const db = new PGlite();
  await db.exec(await readFile("supabase/tests/runtime.sql", "utf8"));
  for (const file of (await readdir("supabase/migrations")).sort()) {
    if (file.endsWith(".sql")) await db.exec(await readFile("supabase/migrations/" + file, "utf8"));
  }
  return db;
}

if (process.argv.includes("--types")) {
  const db = await migrationDatabase();
  try {
    const { rows } = await db.query(`
      select table_name,column_name,data_type,is_nullable,column_default,is_identity
      from information_schema.columns where table_schema='public'
      order by table_name,ordinal_position
    `);
    const tables = Object.groupBy(rows, row => row.table_name);
    const type = row => {
      const types = { bigint: "number", integer: "number", boolean: "boolean", jsonb: "unknown" };
      return (types[row.data_type] ?? "string") + (row.is_nullable === "YES" ? " | null" : "");
    };
    const lines = ["// Generated from the migrated PostgreSQL catalog by npm run workspace:types.", "export type Database = {", "  public: {", "    Tables: {"];
    for (const [name, columns] of Object.entries(tables)) {
      lines.push(`      ${name}: {`, "        Row: {");
      for (const row of columns) lines.push(`          ${row.column_name}: ${type(row)};`);
      lines.push("        };", "        Insert: {");
      for (const row of columns) lines.push(`          ${row.column_name}${row.column_default || row.is_nullable === "YES" || row.is_identity === "YES" ? "?" : ""}: ${type(row)};`);
      lines.push("        };", `        Update: Partial<Database["public"]["Tables"]["${name}"]["Insert"]>;`, "        Relationships: [];", "      };");
    }
    lines.push("    };", "    Views: Record<never, never>;", "    Enums: Record<never, never>;", "    CompositeTypes: Record<never, never>;", "    Functions: {",
      "      workspace_access: { Args: Record<PropertyKey, never>; Returns: string };",
      "      workspace_release_checklist: { Args: { project: string }; Returns: { agreement: boolean; deposit: boolean; milestones: boolean; acceptance: boolean; final_payment: boolean }[] };",
      "      approve_workspace_deliverable: { Args: { approval_id: string }; Returns: undefined };",
      "      authorize_workspace_release: { Args: { project: string }; Returns: undefined };",
      "      sign_workspace_agreement: { Args: { agreement: string; signer: string }; Returns: undefined };",
      "      set_workspace_pause: { Args: { project: string; reason: string | null }; Returns: undefined };",
      "      quote_workspace_change: { Args: { request_id: string; amount: number; due: string }; Returns: undefined };",
      "      accept_workspace_change: { Args: { request_id: string; expected_quote: number; expected_due: string }; Returns: undefined };",
      "      begin_workspace_checkout: { Args: { invoice: string; gateway: string }; Returns: { attempt: string; total: number; unit: string; checkout_url: string | null; expires_at: number }[] };",
      "      save_workspace_checkout: { Args: { attempt: string; redirect_url: string }; Returns: undefined };",
      "      reconcile_workspace_payment: { Args: { gateway: string; event_key: string; kind: string; attempt: string; transaction_id: string; amount: number; unit: string; refunded: number; settled_at: string }; Returns: string };",
      "      queue_workspace_reminders: { Args: Record<PropertyKey, never>; Returns: number };",
      "    };", "  };", "};", "", 'export type WorkspaceRow<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];', "");
    await writeFile("src/lib/workspace/database.types.ts", lines.join("\n"));
  } finally { await db.close(); }
}
