import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { previewAuthConfig, privateResponse } from "./site-admin-auth";

const COOKIE = "cinento-site-preview-recovery";
const PATH = "/api/auth/recovery";

// Fail closed outside the explicit Preview branch origin, or if the existing
// auth configuration is not isolated from the website database.
export function recoveryConfig() {
  const auth = previewAuthConfig();
  const origin = process.env.CINENTO_SITE_PREVIEW_RECOVERY_ORIGIN?.trim();
  const email = process.env.CINENTO_SITE_PREVIEW_RECOVERY_EMAIL?.trim().toLowerCase();
  if (!auth || !origin || !email || !/^[^\s@]+@[^\s@]+$/.test(email)) return null;
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".vercel.app") || url.origin !== origin) return null;
    return { ...auth, origin, email };
  } catch { return null; }
}

export function recoveryResponse(response: NextResponse) {
  response.headers.set("Referrer-Policy", "no-referrer");
  return privateResponse(response);
}

export function recoveryAuth(request: NextRequest) {
  const config = recoveryConfig();
  if (!config || request.nextUrl.origin !== config.origin) return null;
  const pending = new Map<string,{name:string;value:string;options:CookieOptions}>();
  const validCookie = (name:string) => name === COOKIE || name.startsWith(COOKIE + ".") || name.startsWith(COOKIE + "-");
  const client = createServerClient(config.url, config.key, {
    cookieOptions: { name: COOKIE, path: PATH, httpOnly: true, secure: true, sameSite: "lax", maxAge: 600 },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000) }) },
    cookies: {
      getAll: () => request.cookies.getAll().filter(c => validCookie(c.name)),
      setAll: cookies => { for (const c of cookies) if (validCookie(c.name)) { request.cookies.set(c.name,c.value); pending.set(c.name,c); } },
    },
  });
  const clear = () => {
    for (const c of request.cookies.getAll()) if (validCookie(c.name)) {
      request.cookies.delete(c.name);
      pending.set(c.name,{name:c.name,value:"",options:{maxAge:0}});
    }
  };
  return {
    client, config,
    allowed: (u:{id:string;email?:string}) => config.ids.has(u.id.toLowerCase()) && u.email?.toLowerCase() === config.email,
    clear,
    finish: (response: NextResponse) => {
      for (const {name,value,options} of pending.values()) response.cookies.set(name,value,{
        ...options,path:PATH,httpOnly:true,secure:true,sameSite:"lax",maxAge:options.maxAge===0?0:600,
      });
      return recoveryResponse(response);
    },
  };
}
