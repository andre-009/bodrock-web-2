import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { workspaceConfig } from "./lib/workspace/config";

export async function proxy(request: NextRequest) {
  const config = workspaceConfig();
  let response = NextResponse.next({ request });
  if (config) {
    const supabase = createServerClient(config.url, config.key, {
      cookieOptions: config.cookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: updates => {
          updates.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          updates.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const result = await supabase.auth.getUser();
    const pathname = request.nextUrl.pathname;
    const requiresSignIn = pathname === "/workspace/account" || /^\/workspace\/(admin|client|documents)(\/|$)/.test(pathname);
    if (!result.data.user && requiresSignIn) {
      const target = request.nextUrl.clone();
      target.pathname = "/workspace/login";
      target.search = "";
      const denied = NextResponse.redirect(target);
      response.cookies.getAll().forEach(cookie => denied.cookies.set(cookie));
      response = denied;
    }
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const config = { matcher: "/workspace/:path*" };
