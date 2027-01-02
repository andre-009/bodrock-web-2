import assert from "node:assert/strict";
import test from "node:test";
import { generateKeyPair, SignJWT } from "jose";
import { assertOwnerPolicy, verifiedStagingOrigin, verifyAnonymous } from "../scripts/check-staging-protection.mjs";
import { isStagingOwner } from "../cloudflare/staging-access.mjs";

const origin = "https://bodrock-web-2.example.workers.dev";
const team = "example.cloudflareaccess.com";
const ownerEmail = "owner@example.invalid";
const secondEmail = "also-owner@example.invalid";
const ownerEmails = [ownerEmail, secondEmail].join(",");
const workerId = "test-worker";

test("only a signed Cloudflare application token from an approved owner opens staging", async () => {
  const issuer = "https://" + team;
  const audience = "a".repeat(64);
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const { privateKey: wrongKey } = await generateKeyPair("RS256");
  const env = { BODROCK_STAGING_OWNER_EMAILS: ownerEmails, WORKSPACE_SITE_URL: origin,
    BODROCK_ACCESS_ISSUER: issuer, BODROCK_ACCESS_AUDIENCE: audience };
  const verify = (request, overrides = {}) =>
    isStagingOwner(request, { ...env, ...overrides }, () => publicKey);
  const signed = (email, { aud = audience, iss = issuer, key = privateKey, expires = "5m", type = "app" } = {}) =>
    new SignJWT({ email, type }).setProtectedHeader({ alg: "RS256" }).setIssuer(iss).setAudience(aud)
      .setSubject("reviewer").setIssuedAt().setExpirationTime(expires).sign(key);
  const request = (token, url = origin) =>
    new Request(url, { headers: { "Cf-Access-Jwt-Assertion": token } });
  const first = await signed(ownerEmail);
  assert.equal(await verify(request(first)), true);
  assert.equal(await verify(request(await signed(secondEmail.toUpperCase()))), true);
  assert.equal(await verify(new Request(origin, { headers: { Cookie: `CF_Authorization=${first}` } })), true);
  assert.equal(await verify(new Request(origin, { headers: { "Cf-Access-Authenticated-User-Email": ownerEmail } })), false);
  assert.equal(await verify(request(first,"https://preview.example.workers.dev")), false);
  assert.equal(await verify(request(await signed("other@example.invalid"))), false);
  for (const options of [{aud:"wrong"},{iss:"https://other.cloudflareaccess.com"},{key:wrongKey},{expires:"-1m"},{type:"meta"}]) {
    assert.equal(await verify(request(await signed(ownerEmail, options))), false);
  }
  for (const value of [ownerEmail, `${ownerEmail},${ownerEmail}`, `${ownerEmails},extra@example.invalid`]) {
    assert.equal(await verify(request(first), { BODROCK_STAGING_OWNER_EMAILS:value }), false);
  }
});

test("the release preflight requires both approved emails in one Worker-wide policy", () => {
  const worker = { name: "bodrock-web-2", id: workerId };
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
    "https://wrong.example.workers.dev", "https://bodrock-web-2.example.workers.dev.evil.invalid"]) {
    assert.throws(() => verifiedStagingOrigin(value));
  }
  const visited = [];
  const challenge = () => Response.redirect(`https://${team}/cdn-cgi/access/login/test`, 302);
  await verifyAnonymous(origin, team, async url => {
    visited.push(new URL(url).pathname);
    return challenge();
  });
  assert.deepEqual(visited.sort(), [
    "/", "/images/bodrock-symbol.png", "/workspace/account/status", "/workspace/admin", "/workspace/client",
    "/workspace/documents/00000000-0000-4000-8000-000000000000", "/workspace/login", "/workspace/register", "/workspace/verify",
  ]);
  await assert.rejects(verifyAnonymous(origin, team, async url =>
    url.endsWith("/workspace/client") ? new Response(null) : challenge()), /workspace\/client/);
});
