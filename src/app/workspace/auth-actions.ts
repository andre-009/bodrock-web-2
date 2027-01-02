"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { workspaceClient, workspaceDestination, workspaceIdentity } from "../../lib/workspace/session";
import { workspaceConfig } from "../../lib/workspace/config";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function emailOf(form: FormData) { return String(form.get("email") ?? "").trim().toLowerCase(); }
function validEmail(email: string) { return email.length <= 254 && emailPattern.test(email); }

async function continueToWorkspace() {
  const identity = await workspaceIdentity();
  redirect(identity?.access === "none" ? "/workspace/account" : workspaceDestination(identity?.access));
}

export async function register(form: FormData) {
  if (await workspaceIdentity()) redirect("/workspace/account");
  const db = await workspaceClient();
  const email = emailOf(form);
  const password = String(form.get("password") ?? "");
  if (!db) redirect("/workspace/register?notice=unavailable");
  if (!validEmail(email) || password.length < 12 || password.length > 72 ||
      password !== form.get("confirm") || form.get("terms") !== "yes") {
    redirect("/workspace/register?notice=invalid");
  }
  const { data, error } = await db.auth.signUp({ email, password });
  if (data.session) {
    await db.auth.signOut({ scope: "local" });
    redirect("/workspace/register?notice=unavailable");
  }
  if (error?.status === 429) redirect("/workspace/register?notice=limited");
  // Keep an existing account indistinguishable from a new registration.
  if (error && error.code !== "user_already_exists") redirect("/workspace/register?notice=unavailable");
  const store = await cookies();
  store.set("bodrock-verification-email", email, {
    httpOnly: true, secure: workspaceConfig()?.cookieOptions.secure, sameSite: "lax",
    maxAge: 86400, path: "/workspace/verify",
  });
  redirect("/workspace/verify?notice=sent");
}

export async function verifyRegistration(form: FormData) {
  const db = await workspaceClient();
  const email = emailOf(form);
  const token = String(form.get("code") ?? "").trim();
  if (!db || !validEmail(email) || !/^\d{6}$/.test(token)) redirect("/workspace/verify?notice=invalid");
  const { error } = await db.auth.verifyOtp({ email, token, type: "email" });
  if (error) redirect(error.status === 429 ? "/workspace/verify?notice=limited"
    : error.code === "otp_expired" ? "/workspace/verify?notice=expired" : "/workspace/verify?notice=invalid");
  (await cookies()).set("bodrock-verification-email", "", { path: "/workspace/verify", maxAge: 0 });
  await continueToWorkspace();
}

export async function resendRegistration(form: FormData) {
  const db = await workspaceClient();
  const email = emailOf(form);
  if (!db || !validEmail(email)) redirect("/workspace/verify?notice=invalid-email");
  const { error } = await db.auth.resend({ email, type: "signup" });
  if (error?.status === 429) redirect("/workspace/verify?notice=limited");
  if (error && (error.status ?? 0) >= 500) redirect("/workspace/verify?notice=unavailable");
  redirect("/workspace/verify?notice=sent");
}

export async function signIn(form: FormData) {
  const db = await workspaceClient();
  const email = emailOf(form);
  const password = String(form.get("password") ?? "");
  if (!db || email.length > 254 || !emailPattern.test(email) || !password || password.length > 128) {
    redirect("/workspace/login?notice=invalid");
  }
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") redirect("/workspace/verify?notice=unverified");
  if (error) redirect("/workspace/login?notice=invalid");
  await continueToWorkspace();
}

export async function signOut() {
  const db = await workspaceClient();
  if (db) await db.auth.signOut({ scope: "local" });
  redirect("/workspace/login");
}

export async function recover(form: FormData) {
  const identity = await workspaceIdentity();
  const db = await workspaceClient();
  const config = workspaceConfig();
  const email = identity?.user.email ?? emailOf(form);
  if (db && config && email.length <= 254 && emailPattern.test(email)) {
    await db.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("/workspace/auth/confirm", config.siteUrl).href,
    });
  }
  redirect(identity ? "/workspace/account?notice=recovery" : "/workspace/login?notice=recovery");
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
  redirect(identity.access === "none" ? "/workspace/account" : workspaceDestination(identity.access));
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
