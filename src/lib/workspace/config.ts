export function workspaceConfig() {
  const url = process.env.WORKSPACE_SUPABASE_URL;
  const key = process.env.WORKSPACE_SUPABASE_PUBLISHABLE_KEY;
  const siteUrl = process.env.WORKSPACE_SITE_URL;
  if (!url || !key || !siteUrl) return null;
  return { url, key, siteUrl, cookieOptions: { secure: new URL(siteUrl).protocol === "https:" } };
}
