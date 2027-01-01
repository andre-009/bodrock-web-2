"use server";

import { redirect } from "next/navigation";
import { workspaceClient, workspaceDestination, workspaceIdentity } from "../../lib/workspace/session";
import { workspaceConfig } from "../../lib/workspace/config";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function emailOf(form: FormData) { return String(form.get("email") ?? "").trim().toLowerCase(); }

export async function signIn(form: FormData) {
  const db = await workspaceClient();
  const email = emailOf(form);
  const password = String(form.get("password") ?? "");
  if (!db || email.length > 254 || !emailPattern.test(email) || !password || password.length > 128) {
    redirect("/workspace/login?notice=invalid");
  }
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect("/workspace/login?notice=invalid");
  const { data } = await db.rpc("workspace_access");
  redirect(data === "none" || !data ? "/workspace/login?notice=access" : workspaceDestination(data));
}

export async function signOut() {
  const db = await workspaceClient();
  if (db) await db.auth.signOut({ scope: "local" });
  redirect("/workspace/login");
}

export async function recover(form: FormData) {
  const db = await workspaceClient();
  const config = workspaceConfig();
  const email = emailOf(form);
  if (db && config && email.length <= 254 && emailPattern.test(email)) {
    await db.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("/workspace/auth/confirm", config.siteUrl).href,
    });
  }
  redirect("/workspace/login?notice=recovery");
}

export async function confirmEmail(form: FormData) {
  const db = await workspaceClient();
  const type = form.get("type");
  const token = form.get("token");
  if (!db || (type !== "invite" && type !== "recovery") || typeof token !== "string" || !/^[A-Za-z0-9_-]{16,160}$/.test(token)) {
    redirect("/workspace/login?notice=expired");
  }
  const { error } = await db.auth.verifyOtp({ token_hash: token, type });
  redirect(error ? "/workspace/login?notice=expired" : "/workspace/activate");
}

export async function setPassword(form: FormData) {
  const identity = await workspaceIdentity();
  if (!identity) redirect("/workspace/login?notice=expired");
  const password = String(form.get("password") ?? "");
  if (password.length < 12 || password.length > 128 || password !== form.get("confirm")) {
    redirect("/workspace/activate?notice=invalid");
  }
  const { error } = await identity.db.auth.updateUser({ password });
  if (error) redirect("/workspace/activate?notice=invalid");
  redirect(workspaceDestination(identity.access));
}

export async function verifyFactor(form: FormData) {
  const identity = await workspaceIdentity();
  if (!identity || identity.access !== "mfa") redirect(workspaceDestination(identity?.access));
  const factorId = String(form.get("factor") ?? "");
  const code = String(form.get("code") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(factorId) || !/^\d{6}$/.test(code)) redirect("/workspace/mfa?notice=invalid");
  const { error } = await identity.db.auth.mfa.challengeAndVerify({ factorId, code });
  redirect(error ? "/workspace/mfa?notice=invalid" : "/workspace/admin");
}

export type Enrollment = { factor?: string; secret?: string; error?: string };

export async function enrollFactor(): Promise<Enrollment> {
  const identity = await workspaceIdentity();
  if (!identity || identity.access !== "mfa") return { error: "Sign in as an administrator first." };
  const { data: factors, error } = await identity.db.auth.mfa.listFactors();
  if (error || factors.totp.length) return { error: "Use your enrolled authenticator to continue." };
  const enrolled = await identity.db.auth.mfa.enroll({ factorType: "totp", issuer: "Bodrock Workspace" });
  if (enrolled.error) return { error: "Could not set up an authenticator. Try again." };
  return { factor: enrolled.data.id, secret: enrolled.data.totp.secret };
}
