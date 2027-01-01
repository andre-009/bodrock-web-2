import { pathToFileURL } from "node:url";

const name = "bodrock-workspace-staging";
const routes = ["/", "/workspace/login", "/workspace/admin", "/workspace/client", "/images/bodrock-symbol.png"];

export function verifiedVercelOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".vercel.app") ||
      url.username || url.password || url.port || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("The staging URL must be a dedicated Vercel HTTPS origin.");
  }
  return url.origin;
}

export function assertStagingProject({ project, team, members, domains, envs, ownerId, origin }) {
  if (project.name !== name || project.ssoProtection?.deploymentType !== "all") {
    throw new Error("Staging requires its own Vercel project with All Deployments authentication.");
  }
  if (!["pro","enterprise"].includes(team.billing?.plan)) {
    throw new Error("The connected Vercel plan has not been verified for business staging.");
  }
  if (!ownerId || members.length !== 1 || members[0].role !== "OWNER" || members[0].uid !== ownerId) {
    throw new Error("Staging team access must be restricted to the confirmed owner.");
  }
  if (Object.keys(project.protectionBypass ?? {}).length !== 0 || project.passwordProtection || project.trustedIps) {
    throw new Error("Remove staging protection bypasses or alternative access rules before publishing.");
  }
  if (domains.length !== 1 || `https://${domains[0].name}` !== origin) {
    throw new Error("The project must have only its dedicated staging alias.");
  }
  for (const key of ["WORKSPACE_SUPABASE_URL","WORKSPACE_SUPABASE_PUBLISHABLE_KEY","WORKSPACE_SUPABASE_SECRET_KEY","WORKSPACE_SITE_URL"]) {
    if (!envs.some(row => row.key === key && row.target?.includes("production"))) {
      throw new Error(`Configure ${key} on the staging project before publishing.`);
    }
  }
}

export async function verifyAnonymous(origin, request = fetch) {
  const base = verifiedVercelOrigin(origin);
  await Promise.all(routes.map(async path => {
    const response = await request(base + path, { redirect:"manual", cache:"no-store", signal:AbortSignal.timeout(15000) });
    await response.body?.cancel();
    if (response.status !== 401 && response.status !== 403) {
      throw new Error(`The staging access check did not deny ${path} (HTTP ${response.status}).`);
    }
  }));
}

async function preflight() {
  const origin = verifiedVercelOrigin(process.env.BODROCK_STAGING_URL);
  const { VERCEL_TOKEN:token, VERCEL_ORG_ID:teamId, VERCEL_PROJECT_ID:projectId } = process.env;
  if (!token || !/^team_[A-Za-z0-9]+$/.test(teamId ?? "") || !/^prj_[A-Za-z0-9]+$/.test(projectId ?? "")) {
    throw new Error("Staging requires a verified Vercel team, project and scoped credential.");
  }
  async function get(path) {
    const response = await fetch("https://api.vercel.com" + path,{
      headers:{Authorization:`Bearer ${token}`}, signal:AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Vercel staging preflight returned HTTP ${response.status}.`);
    return response.json();
  }
  const [project,team,membership,domains,settings] = await Promise.all([
    get(`/v9/projects/${projectId}?teamId=${teamId}`),
    get(`/v2/teams/${teamId}`),
    get(`/v2/teams/${teamId}/members?limit=2`),
    get(`/v9/projects/${projectId}/domains?teamId=${teamId}&limit=2`),
    get(`/v10/projects/${projectId}/env?teamId=${teamId}&decrypt=false`),
  ]);
  if (project.accountId !== teamId || membership.pagination?.next || domains.pagination?.next) {
    throw new Error("Could not verify the staging project boundary.");
  }
  assertStagingProject({
    project,team,members:membership.members,domains:domains.domains,envs:settings.envs,
    ownerId:process.env.BODROCK_STAGING_OWNER_ID,origin,
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv[2] === "preflight") await preflight();
  else if (process.argv[2] === "anonymous") await verifyAnonymous(process.argv[3]);
  else throw new Error("Use preflight or anonymous.");
  console.log("Staging protection check passed.");
}
