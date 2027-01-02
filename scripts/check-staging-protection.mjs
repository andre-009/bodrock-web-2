import { pathToFileURL } from "node:url";
import { stagingOwnerEmails } from "../cloudflare/staging-access.mjs";

const workerName = "bodrock-web-2";
const routes = ["/", "/workspace/login", "/workspace/register", "/workspace/verify",
  "/workspace/account/status", "/workspace/admin", "/workspace/client",
  "/workspace/documents/00000000-0000-4000-8000-000000000000", "/images/bodrock-symbol.png"];

export function verifiedStagingOrigin(value) {
  const url = new URL(value);
  const hostname = /^bodrock-web-2\.[a-z0-9-]+\.workers\.dev$/;
  if (url.protocol !== "https:" || !hostname.test(url.hostname) ||
      url.username || url.password || url.port || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("Use the dedicated Cloudflare Workers HTTPS staging origin.");
  }
  return url.origin;
}

export function assertOwnerPolicy({ worker, app, policies, workerId, ownerEmails }) {
  const [destination] = app.destinations ?? [];
  if (worker.name !== workerName || worker.id !== workerId ||
      app.type !== "self_hosted" || app.destinations?.length !== 1 ||
      destination.type !== "worker" || destination.worker_id !== workerId) {
    throw new Error("Access must cover all traffic for the dedicated staging Worker.");
  }

  const [policy] = policies;
  const expected = stagingOwnerEmails(ownerEmails);
  const rules = policy?.include ?? [];
  const actual = new Set(rules.map(rule =>
    Object.keys(rule).length === 1 && typeof rule.email?.email === "string"
      ? rule.email.email.toLowerCase()
      : null,
  ));
  if (!expected || policies.length !== 1 || policy?.decision !== "allow" ||
      rules.length !== expected.size || actual.size !== expected.size ||
      ![...expected].every(email => actual.has(email)) || policy.exclude?.length || policy.require?.length) {
    throw new Error("Access must have one Allow policy containing exactly the two approved email addresses.");
  }
}

export async function verifyAnonymous(origin, accessHost, request = fetch) {
  const base = verifiedStagingOrigin(origin);
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(accessHost)) {
    throw new Error("Set the verified Cloudflare Access team hostname.");
  }

  await Promise.all(routes.map(async path => {
    const response = await request(base + path, {
      redirect: "manual",
      cache: "no-store",
      headers: { "User-Agent": "Bodrock-Staging-Check/1.0" },
      signal: AbortSignal.timeout(15000),
    });
    await response.body?.cancel();
    const location = response.headers.get("location");
    if ([302, 303, 307].includes(response.status) &&
        location?.startsWith(`https://${accessHost}/cdn-cgi/access/login/`)) return;
    throw new Error(`Expected a Cloudflare Access sign-in challenge for ${path} (HTTP ${response.status}).`);
  }));
}

async function checkCloudflare() {
  const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_WORKER_ID: workerId,
    CLOUDFLARE_ACCESS_APP_ID: appId, BODROCK_STAGING_OWNER_EMAILS: ownerEmails,
    BODROCK_STAGING_URL: origin } = process.env;
  if (!token || !/^[a-f0-9]{32}$/i.test(accountId ?? "") || !/^[a-f0-9]{32}$/i.test(workerId ?? "") ||
      !/^[a-f0-9-]{32,36}$/i.test(appId ?? "")) {
    throw new Error("Configure the dedicated Cloudflare account, Worker, Access app and deployment credential.");
  }

  async function get(path) {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
    });
    const body = await response.json();
    if (!response.ok || !body.success) throw new Error(`Cloudflare staging preflight returned HTTP ${response.status}.`);
    if (body.result_info?.total_pages > 1) throw new Error("Unexpected number of staging policies.");
    return body.result;
  }

  const [worker, app, policies, subdomain] = await Promise.all([
    get(`workers/workers/${workerId}`),
    get(`access/apps/${appId}`),
    get(`access/apps/${appId}/policies?per_page=20`),
    get("workers/subdomain"),
  ]);
  if (verifiedStagingOrigin(origin) !== `https://${workerName}.${subdomain.subdomain}.workers.dev`) {
    throw new Error("The staging URL must belong to the configured Cloudflare account.");
  }
  assertOwnerPolicy({ worker, app, policies, workerId, ownerEmails });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv[2] === "preflight") await checkCloudflare();
  else if (process.argv[2] === "anonymous") {
    await verifyAnonymous(process.env.BODROCK_STAGING_URL, process.env.CLOUDFLARE_ACCESS_HOST);
  } else throw new Error("Use preflight or anonymous.");
  console.log("Staging protection check passed.");
}
