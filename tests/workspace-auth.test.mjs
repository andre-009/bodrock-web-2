import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync("src/app/workspace/auth-actions.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function setup({ auth = {}, identity = null } = {}) {
  const cookieWrites = [];
  const exports = {};
  new Function("exports", "require", compiled)(exports, id => {
    if (id === "next/navigation") return { redirect: path => { throw new Error(path); } };
    if (id === "next/headers") return { cookies: async () => ({set: (...args) => cookieWrites.push(args)}) };
    if (id.endsWith("/config")) return { workspaceConfig: () => ({ cookieOptions: { secure: true } }) };
    if (id.endsWith("/session")) return {
      workspaceClient: async () => ({ auth }),
      workspaceIdentity: async () => identity,
      workspaceDestination: access => ({ mfa: "/workspace/mfa", admin: "/workspace/admin", client: "/workspace/client" }[access] ?? "/workspace/login"),
    };
    throw new Error("Unexpected module " + id);
  });
  return { ...exports, cookieWrites };
}

function form(fields) {
  const result = new FormData();
  for (const [name, value] of Object.entries(fields)) result.set(name, value);
  return result;
}

test("registration submits email and password without accepting role or organization claims", async () => {
  const fields = { email: " client@example.test ", password: "demo-password-long", confirm: "demo-password-long",
    terms: "yes", role: "admin", organization: "untrusted" };
  const app = setup({ auth: { signUp: async payload => {
    assert.deepEqual(payload, { email: "client@example.test", password: "demo-password-long" });
    return { data: { session: null } };
  }}});
  await assert.rejects(app.register(form({ ...fields, terms: "" })), { message: "/workspace/register?notice=invalid" });
  await assert.rejects(app.register(form(fields)), { message: "/workspace/verify?notice=sent" });
  assert.deepEqual(app.cookieWrites[0], ["bodrock-verification-email", "client@example.test", {
    httpOnly: true, secure: true, sameSite: "lax", maxAge: 86400, path: "/workspace/verify",
  }]);
});

test("registration verification handles expired and invalid codes and never grants roles", async () => {
  const details = form({ email: "client@example.test", code: "003128", role: "admin" });
  let result = { error: { code: "otp_expired" } };
  const app = setup({ identity: { access: "none" }, auth: { verifyOtp: async payload => {
    assert.deepEqual(payload, { email: "client@example.test", token: "003128", type: "email" });
    return result;
  }}});
  await assert.rejects(app.verifyRegistration(form({email:"client@example.test",code:"abc123"})),
    { message: "/workspace/verify?notice=invalid" });
  await assert.rejects(app.verifyRegistration(details), { message: "/workspace/verify?notice=expired" });
  result = { error: null };
  await assert.rejects(app.verifyRegistration(details), { message: "/workspace/account" });
});

test("resend uses Supabase's signup path and handles the upstream rate limit", async () => {
  const app = setup({ auth: { resend: async payload => {
    assert.deepEqual(payload, { email: "client@example.test", type: "signup" });
    return { error: { status: 429 } };
  }}});
  await assert.rejects(app.resendRegistration(form({ email: "client@example.test" })), { message: "/workspace/verify?notice=limited" });
});
