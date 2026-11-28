import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = name => ts.transpileModule(readFileSync(new URL(name, import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const guardCode = source("../lib/site-admin-pages.ts");
const proxyCode = source("../proxy.ts");
function setup({ user = null, allowed = true, error = null, throws = false, configured = true, preview = false } = {}) {
  const calls = { sessions: 0, verified: 0, cleared: 0, finished: 0, preview: 0 };
  const request = { method: "GET", url: "https://site.example/en/dashboard", nextUrl: new URL("https://site.example/en/dashboard"), headers: new Headers({ cookie: "original-cookie" }), cookies: { get: () => undefined } };
  const response = {
    next: options => { const result = new Response(null, { headers: { "x-test-next": "true" } }); result.forwarded = options?.request?.headers; return result; },
    json: (body, options) => Response.json(body, options),
    redirect: url => new Response(null, { status: 307, headers: { location: String(url) } }),
  };
  const privateResponse = res => {
    res.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate, max-age=0");
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  };
  const session = {
    client: { auth: { getUser: async () => {
      calls.verified++;
      request.headers.set("cookie", "refreshed-cookie");
      if (throws) throw Error("offline");
      return { data: { user }, error };
    } } },
    allowed: () => allowed,
    clear: () => { calls.cleared++; },
    finish: res => { calls.finished++; res.headers.set("set-cookie", "test-session=updated; HttpOnly"); return res; },
  };
  function load(code, imports) {
    const testModule = { exports: {} };
    vm.runInNewContext(code, { module: testModule, exports: testModule.exports, URL, Headers, process: { env: { VERCEL_ENV: preview ? "preview" : "production" } }, require: id => {
      if (id === "next/server") return { NextResponse: response };
      if (id in imports) return imports[id];
      if (id.endsWith(".json")) return { default: { active: {} } };
      throw Error("Unexpected dependency: " + id);
    } });
    return testModule.exports;
  }
  const guard = load(guardCode, {
    "./program-catalog": { catalogSession: () => { calls.sessions++; return configured ? session : null; } },
    "./site-admin-auth": { privateResponse },
  });
  const proxy = load(proxyCode, {
    "./lib/site-admin-pages": guard,
    "./lib/site-admin-auth": { privateResponse, previewAuth: () => { calls.preview++; return null; } },
  }).proxy;
  const visit = async (pathname, method = "GET") => {
    request.method = method;
    request.url = "https://site.example" + pathname;
    request.nextUrl = new URL(request.url);
    return proxy(request);
  };
  return { guard, calls, visit };
}

test("production redirects signed-out visitors for all admin roots and nested routes in four languages", async () => {
  const mock = setup();
  for (const prefix of ["", "/en", "/tr", "/fa", "/ar"]) {
    for (const path of ["/dashboard", "/dashboard/programs", "/dashboard/inquiries", "/admin", "/admin/content", "/admin/123", "/admin/images", "/profile/"]) {
      const res = await mock.visit(prefix + path);
      assert.equal(res.status, 307, prefix + path);
      assert.equal(res.headers.get("location"), "https://site.example/login");
      assert.match(res.headers.get("cache-control"), /private.*no-store/);
    }
  }
  assert.equal(mock.calls.verified, 40);
});
test("a cookie alone or a rejected/expired session never grants access", async () => {
  for (const options of [{}, { user: { id: "admin" }, error: { message: "expired" } }, { throws: true }]) {
    const mock = setup(options);
    assert.equal((await mock.visit("/en/dashboard")).status, 307);
    assert.equal(mock.calls.cleared, 1);
  }
});
test("authenticated users outside the administrator allowlist are denied", async () => {
  const mock = setup({ user: { id: "ordinary-user" }, allowed: false });
  assert.equal((await mock.visit("/admin/content")).status, 307);
  assert.equal(mock.calls.cleared, 1);
});
test("verified administrators retain refreshed cookies and locale headers without public caching", async () => {
  const mock = setup({ user: { id: "admin" } });
  const res = await mock.visit("/fa/dashboard");
  assert.equal(res.headers.get("x-test-next"), "true");
  assert.equal(res.forwarded.get("cookie"), "refreshed-cookie");
  assert.equal(res.forwarded.get("x-cinento-locale"), "fa");
  assert.match(res.headers.get("set-cookie"), /HttpOnly/);
  assert.match(res.headers.get("cache-control"), /no-store/);
  assert.match(res.headers.get("x-robots-tag"), /noindex/);
});
test("missing administrator configuration fails closed instead of rendering", async () => {
  const mock = setup({ configured: false });
  const res = await mock.visit("/en/dashboard");
  assert.equal(res.status, 503);
  assert.equal(mock.calls.verified, 0);
  assert.match(res.headers.get("cache-control"), /no-store/);
});
test("public pages, login, assets and API paths retain existing routing and checks", async () => {
  const mock = setup();
  for (const path of ["/en", "/tr/platforms", "/login", "/fa/login", "/images/a.png", "/api/auth/login", "/api/content/homepage", "/administrator", "/en/dashboard-info"]) {
    assert.equal((await mock.visit(path)).headers.get("x-test-next"), "true", path);
  }
  assert.equal(mock.calls.sessions, 0);
});
test("Preview still uses its independent authentication and blocks content writes", async () => {
  const mock = setup({ preview: true, user: { id: "production-admin" } });
  assert.equal((await mock.visit("/en/dashboard")).status, 503);
  assert.equal(mock.calls.preview, 1);
  assert.equal(mock.calls.sessions, 0);
  assert.equal((await mock.visit("/api/content/homepage", "POST")).status, 403);
});
