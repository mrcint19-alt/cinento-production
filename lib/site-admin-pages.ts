// CINENTO Admin Page Protection v1.0 | 2026-11-28
// Reuse the existing administrator session; API authorization remains independent.
import { NextRequest, NextResponse } from "next/server";
import { catalogSession } from "./program-catalog";
import { privateResponse } from "./site-admin-auth";

export function isAdminPage(pathname: string) {
  return /^\/(?:(?:en|tr|fa|ar)\/)?(?:admin|dashboard|profile)(?:\/|$)/.test(pathname);
}

export async function protectAdminPage(request: NextRequest, headers: Headers) {
  const session = catalogSession(request);
  if (!session) {
    return privateResponse(NextResponse.json({ error: "Administrator access is not configured." }, { status: 503 }));
  }
  try {
    const { data, error } = await session.client.auth.getUser();
    if (!error && data.user && session.allowed(data.user.id)) {
      // Keep refreshed authentication cookies in the downstream request and response.
      const forwarded = new Headers(request.headers);
      headers.forEach((value, key) => { if (key !== "cookie") forwarded.set(key, value); });
      return privateResponse(session.finish(NextResponse.next({ request: { headers: forwarded } })));
    }
  } catch { /* Fail closed when the authentication provider is unavailable. */ }
  session.clear();
  return privateResponse(session.finish(NextResponse.redirect(new URL("/login", request.url))));
}
