import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { workspaceConfig } from "./config";
import type { Database } from "./database.types";

export async function workspaceClient() {
  const config = workspaceConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookieOptions: config.cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: updates => {
        try { updates.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* The request proxy writes refresh cookies for server-rendered pages. */ }
      },
    },
  });
}

export async function workspaceIdentity() {
  const db = await workspaceClient();
  if (!db) return null;
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user || !user.email_confirmed_at || user.is_anonymous) return null;
  const { data, error: accessError } = await db.rpc("workspace_access");
  return { db, user, access: accessError ? "none" : data };
}

export async function requireWorkspace(role: "admin" | "client") {
  const identity = await workspaceIdentity();
  if (!identity || identity.access !== role) redirect(workspaceDestination(identity?.access));
  return identity;
}

export function workspaceDestination(access?: string | null) {
  if (access === "admin") return "/workspace/admin";
  if (access === "client") return "/workspace/client";
  if (access === "mfa") return "/workspace/mfa";
  return "/workspace/login";
}
