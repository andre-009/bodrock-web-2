export function stagingOwnerEmails(value) {
  const addresses = typeof value === "string"
    ? value.split(",").map(email => email.trim().toLowerCase())
    : [];
  if (addresses.length !== 2 || new Set(addresses).size !== 2 ||
      !addresses.every(email => /^[^\s@*,]+@[^\s@*,]+\.[^\s@*,]+$/.test(email))) {
    return null;
  }
  return new Set(addresses);
}

export async function isStagingOwner(request, env, context) {
  const owners = stagingOwnerEmails(env.BODROCK_STAGING_OWNER_EMAILS);
  if (!owners || !env.WORKSPACE_SITE_URL || !context.access) return false;
  if (new URL(request.url).origin !== env.WORKSPACE_SITE_URL) return false;

  const identity = await context.access.getIdentity();
  return typeof identity?.email === "string" && owners.has(identity.email.toLowerCase());
}
