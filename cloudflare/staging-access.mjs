export async function isStagingOwner(request, env, context) {
  if (!env.BODROCK_STAGING_OWNER_EMAIL || !env.WORKSPACE_SITE_URL || !context.access) {
    return false;
  }

  if (new URL(request.url).origin !== env.WORKSPACE_SITE_URL) return false;
  const identity = await context.access.getIdentity();
  return typeof identity?.email === "string" &&
    identity.email.toLowerCase() === env.BODROCK_STAGING_OWNER_EMAIL.toLowerCase();
}
