import { createRemoteJWKSet, jwtVerify, jwksCache } from "jose";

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

const signingKeys = new Map();

function accessKeys(issuer) {
  if (!signingKeys.has(issuer)) signingKeys.set(issuer, {});
  return createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer), {
    [jwksCache]: signingKeys.get(issuer),
    timeoutDuration: 4000,
  });
}

function accessToken(request) {
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
  if (assertion) return assertion;
  const cookies = request.headers.get("Cookie")?.split(";").map(cookie => cookie.trim()) ?? [];
  const matches = cookies.filter(cookie => cookie.startsWith("CF_Authorization="));
  return matches.length === 1 ? matches[0].slice("CF_Authorization=".length) : undefined;
}

export async function isStagingOwner(request, env, resolveKeys = accessKeys) {
  const owners = stagingOwnerEmails(env.BODROCK_STAGING_OWNER_EMAILS);
  const issuer = env.BODROCK_ACCESS_ISSUER;
  const audience = env.BODROCK_ACCESS_AUDIENCE;
  if (!owners || new URL(request.url).origin !== env.WORKSPACE_SITE_URL ||
      !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer ?? "") ||
      !/^[a-f0-9]{64}$/.test(audience ?? "")) return false;

  const token = accessToken(request);
  if (!token || token.length > 8192) return false;
  try {
    const { payload } = await jwtVerify(token, resolveKeys(issuer), {
      algorithms: ["RS256"],
      issuer,
      audience,
      requiredClaims: ["exp", "iat", "sub", "email"],
    });
    return payload.type === "app" && typeof payload.email === "string" && owners.has(payload.email.toLowerCase());
  } catch {
    return false;
  }
}
