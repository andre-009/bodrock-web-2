import assert from "node:assert/strict";
import test from "node:test";
import { assertOwnerPolicy, verifiedStagingOrigin, verifyAnonymous } from "../scripts/check-staging-protection.mjs";
import { isStagingOwner } from "../cloudflare/staging-access.mjs";

const origin = "https://bodrock-workspace-staging.example.workers.dev";
const team = "example.cloudflareaccess.com";
const ownerEmail = "owner@example.invalid";
const secondEmail = "also-owner@example.invalid";
const ownerEmails = [ownerEmail, secondEmail].join(",");
const workerId = "test-worker";

test("only a native Access identity for the owner can reach the app on its stable origin", async () => {
  const request = new Request(origin, { headers: { "Cf-Access-Authenticated-User-Email": ownerEmail } });
  const env = { BODROCK_STAGING_OWNER_EMAILS: ownerEmails, WORKSPACE_SITE_URL: origin };
  const access = email => ({ access: { getIdentity: async () => ({ email }) } });

  assert.equal(await isStagingOwner(request, env, {}), false);
  assert.equal(await isStagingOwner(request, {}, access(ownerEmail)), false);
  assert.equal(await isStagingOwner(request, env, access("other@example.invalid")), false);
  assert.equal(await isStagingOwner(new Request("https://preview.example.workers.dev"), env, access(ownerEmail)), false);
  assert.equal(await isStagingOwner(request, env, access(ownerEmail)), true);
  assert.equal(await isStagingOwner(request, env, access(secondEmail.toUpperCase())), true);
  for (const value of [ownerEmail, `${ownerEmail},${ownerEmail}`, `${ownerEmails},extra@example.invalid`]) {
    const invalid = { ...env, BODROCK_STAGING_OWNER_EMAILS: value };
    assert.equal(await isStagingOwner(request, invalid, access(ownerEmail)), false);
  }
});

test("the release preflight requires both approved emails in one Worker-wide policy", () => {
  const worker = { name: "bodrock-workspace-staging", id: workerId };
  const destination = { type: "worker", worker_id: workerId };
  const app = { type: "self_hosted", destinations: [destination] };
  const policy = { decision: "allow", include: [secondEmail, ownerEmail].map(email => ({ email: { email } })) };
  const input = { worker, app, policies: [policy], workerId, ownerEmails };

  assert.doesNotThrow(() => assertOwnerPolicy(input));
  assert.throws(() => assertOwnerPolicy({ ...input, policies: [policy, policy] }), /exactly the two/);
  for (const include of [
    policy.include.slice(0, 1),
    [...policy.include, { everyone: {} }],
    [policy.include[0], { email_domain: { domain: "example.invalid" } }],
    [policy.include[0], { email: { email: "other@example.invalid" } }],
    [policy.include[0], policy.include[0]],
  ]) {
    assert.throws(() => assertOwnerPolicy({ ...input, policies: [{ ...policy, include }] }), /exactly the two/);
  }
  assert.throws(() => assertOwnerPolicy({
    ...input, app: { ...app, destinations: [{ ...destination, type: "preview_worker" }] },
  }), /all traffic/);
});

test("the deployed app and its assets must all require Access sign-in", async () => {
  assert.equal(verifiedStagingOrigin(origin), origin);
  for (const value of [origin + "/workspace", origin + "?access=bypass",
    "https://wrong.example.workers.dev", "https://bodrock-workspace-staging.example.workers.dev.evil.invalid"]) {
    assert.throws(() => verifiedStagingOrigin(value));
  }
  const visited = [];
  const challenge = () => Response.redirect(`https://${team}/cdn-cgi/access/login/test`, 302);
  await verifyAnonymous(origin, team, async url => {
    visited.push(new URL(url).pathname);
    return challenge();
  });
  assert.equal(visited.length, 6);
  assert.ok(visited.includes("/images/bodrock-symbol.png"));
  await assert.rejects(verifyAnonymous(origin, team, async url =>
    url.endsWith("/workspace/client") ? new Response(null) : challenge()), /workspace\/client/);
});
