import test from "node:test";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import http from "node:http";

process.env.DATABASE_URL ||= "postgresql://forge:forge-local-password@127.0.0.1:5432/forge";
process.env.GOOGLE_CLIENT_ID = "fixture-client";
const { createHubApiServer, setGoogleVerifierForTests, setSessionTtlForTests, setSupabaseVerifierForTests, resetAuthRateLimitForTests } = await import("../../apps/hub/server.js");

function request(server, path, body, headers = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const request = http.request({ hostname: "127.0.0.1", port, path, method: "POST", headers: { "Content-Type": "application/json", ...headers } }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, payload: JSON.parse(Buffer.concat(chunks).toString()) }));
    });
    request.on("error", reject); request.end(JSON.stringify(body));
  });
}

function get(server, path, headers = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const request = http.request({ hostname: "127.0.0.1", port, path, method: "GET", headers }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => resolve({ status: response.statusCode, payload: JSON.parse(Buffer.concat(chunks).toString()) }));
    });
    request.on("error", reject); request.end();
  });
}

test("Google auth creates a server session for a verified member fixture", async () => {
  setSessionTtlForTests(8 * 60 * 60 * 1000);
  setGoogleVerifierForTests(async () => ({ email: "member@aischennai.org", name: "Member", picture: "", googleSub: "fixture-sub" }));
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const response = await request(server, "/api/auth/google", { credential: "fixture", role: "member" });
    assert.equal(response.status, 200); assert.equal(response.payload.user.email, "member@aischennai.org");
    assert.match(String(response.headers["set-cookie"]), /HttpOnly/);
    const localPassword = await request(server, "/api/login", { email: "member@aischennai.org", password: "not-a-local-password" });
    assert.equal(localPassword.status, 401);
    assert.match(localPassword.payload.error, /Forgot password/);
    const cookie = String(response.headers["set-cookie"]).split(";")[0];
    const logout = await request(server, "/api/logout", {}, { Cookie: cookie });
    assert.equal(logout.status, 200);
  } finally { await new Promise((resolve) => server.close(resolve)); }
});

test("Google auth rejects an expired server session", async () => {
  setGoogleVerifierForTests(async () => ({ email: "expired-session@aischennai.org", name: "Expired", picture: "", googleSub: "expired-session" }));
  setSessionTtlForTests(0);
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const response = await request(server, "/api/auth/google", { credential: "fixture" });
    const cookie = String(response.headers["set-cookie"]).split(";")[0];
    const bootstrap = await get(server, "/api/bootstrap", { Cookie: cookie });
    assert.equal(bootstrap.status, 200); assert.equal(bootstrap.payload.user, null);
  } finally { setSessionTtlForTests(8 * 60 * 60 * 1000); await new Promise((resolve) => server.close(resolve)); }
});

test("Google auth assigns the bootstrap admin role only to the configured admin fixture", async () => {
  setGoogleVerifierForTests(async () => ({ email: "caditi28@aischennai.org", name: "Owner", picture: "", googleSub: "owner-fixture" }));
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const response = await request(server, "/api/auth/google", { credential: "fixture" });
    assert.equal(response.status, 200); assert.equal(response.payload.user.role, "admin");
  } finally { await new Promise((resolve) => server.close(resolve)); }
});

test("Google auth rejects an invalid fixture and cross-origin mutation", async () => {
  setGoogleVerifierForTests(async () => { throw new Error("Google sign-in credential has expired."); });
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const rejected = await request(server, "/api/auth/google", { credential: "expired" });
    assert.equal(rejected.status, 401);
    const crossOrigin = await request(server, "/api/auth/google", { credential: "fixture" }, { Origin: "https://attacker.example" });
    assert.equal(crossOrigin.status, 403);
  } finally { await new Promise((resolve) => server.close(resolve)); }
});

test("Google auth rate-limits repeated credential attempts", async () => {
  setGoogleVerifierForTests(async () => { throw new Error("Google sign-in credential has expired."); });
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      assert.equal((await request(server, "/api/auth/google", { credential: `attempt-${attempt}` })).status, 401);
    }
    const limited = await request(server, "/api/auth/google", { credential: "limited" });
    assert.equal(limited.status, 429); assert.match(String(limited.headers["retry-after"]), /^\d+$/);
  } finally { await new Promise((resolve) => server.close(resolve)); }
});

test("Supabase Google identity creates a stable Forge session without a role supplied by the browser", async () => {
  resetAuthRateLimitForTests();
  setSupabaseVerifierForTests(async (token) => {
    assert.equal(token, "supabase-fixture-token");
    return { id: "b5c36e72-1e09-4cef-8a91-e2c65c9bc728", email: "supabase-member@aischennai.org", name: "Supabase Member", picture: "" };
  });
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const first = await request(server, "/api/auth/supabase", { accessToken: "supabase-fixture-token", role: "owner" });
    assert.equal(first.status, 200); assert.equal(first.payload.user.email, "supabase-member@aischennai.org");
    assert.equal(first.payload.user.role, "student");
    const second = await request(server, "/api/auth/supabase", { accessToken: "supabase-fixture-token" });
    assert.equal(second.status, 200); assert.equal(second.payload.user.id, first.payload.user.id);
  } finally {
    setSupabaseVerifierForTests();
    await new Promise((resolve) => server.close(resolve));
  }
});

test("local preview session is available only with the explicit local-only server flag", async () => {
  const previous = process.env.FORGE_LOCAL_PREVIEW;
  const previousNodeEnv = process.env.NODE_ENV;
  delete process.env.FORGE_LOCAL_PREVIEW;
  const disabledServer = createHubApiServer(); await new Promise((resolve) => disabledServer.listen(0, "127.0.0.1", resolve));
  try {
    const disabled = await request(disabledServer, "/api/dev/preview-session", {});
    assert.equal(disabled.status, 404);
  } finally {
    await new Promise((resolve) => disabledServer.close(resolve));
  }

  process.env.FORGE_LOCAL_PREVIEW = "true";
  const enabledServer = createHubApiServer(); await new Promise((resolve) => enabledServer.listen(0, "127.0.0.1", resolve));
  try {
    const enabled = await request(enabledServer, "/api/dev/preview-session", {});
    assert.equal(enabled.status, 200);
    assert.deepEqual(enabled.payload.user, {
      id: "local-forge-preview",
      username: "local-preview",
      createdAt: enabled.payload.user.createdAt,
      name: "Local Forge Preview",
      email: "local-preview@aischennai.org",
      avatar: "",
      role: "admin",
      authProvider: "local-preview",
    });
    const cookie = String(enabled.headers["set-cookie"]).split(";")[0];
    assert.equal((await get(enabledServer, "/api/platform/admin/users", { Cookie: cookie })).status, 200);
  } finally {
    if (previous === undefined) delete process.env.FORGE_LOCAL_PREVIEW;
    else process.env.FORGE_LOCAL_PREVIEW = previous;
    await new Promise((resolve) => enabledServer.close(resolve));
  }

  process.env.FORGE_LOCAL_PREVIEW = "true";
  process.env.NODE_ENV = "production";
  const productionServer = createHubApiServer(); await new Promise((resolve) => productionServer.listen(0, "127.0.0.1", resolve));
  try {
    const production = await request(productionServer, "/api/dev/preview-session", {});
    assert.equal(production.status, 404);
  } finally {
    if (previous === undefined) delete process.env.FORGE_LOCAL_PREVIEW;
    else process.env.FORGE_LOCAL_PREVIEW = previous;
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
    await new Promise((resolve) => productionServer.close(resolve));
  }
});

test("dedicated preview enters locally and uses a separate session cookie", async (t) => {
  const flags = ["FORGE_LOCAL_PREVIEW", "FORGE_PREVIEW_AUTO_ENTRY", "ALLOW_LEGACY_PASSWORD_AUTH"];
  const previous = flags.map((name) => process.env[name]);
  t.after(() => {
    for (const [index, name] of flags.entries()) {
      if (previous[index] === undefined) delete process.env[name];
      else process.env[name] = previous[index];
    }
  });
  process.env.FORGE_LOCAL_PREVIEW = "true";
  process.env.FORGE_PREVIEW_AUTO_ENTRY = "true";
  process.env.ALLOW_LEGACY_PASSWORD_AUTH = "false";
  const server = createHubApiServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const url = `http://127.0.0.1:${server.address().port}`;
  const redirected = await globalThis.fetch(`${url}/?workspace=arcade`, { redirect: "manual" });
  assert.equal(redirected.status, 302);
  assert.equal(redirected.headers.get("location"), "/?workspace=arcade&dev-auth=1");
  assert.equal((await globalThis.fetch(`${url}/?dev-auth=1`, { redirect: "manual" })).status, 404);

  const previews = await Promise.all([
    request(server, "/api/dev/preview-session", {}),
    request(server, "/api/dev/preview-session", {}),
  ]);
  const cookies = previews.map((preview) => {
    assert.equal(preview.status, 200);
    const cookie = String(preview.headers["set-cookie"]).split(";")[0];
    assert.match(cookie, /^forge_local_preview_session=/);
    return cookie;
  });
  assert.equal(new Set(cookies).size, cookies.length);
  for (const cookie of cookies) {
    assert.equal((await get(server, "/api/bootstrap", { Cookie: cookie })).payload.user?.id, "local-forge-preview");
  }
  const [cookie] = cookies;

  process.env.FORGE_LOCAL_PREVIEW = "false";
  const oauth = await globalThis.fetch(`${url}/?workspace=arcade&dev-auth=1`, { redirect: "manual" });
  assert.equal(oauth.status, 404);
  assert.equal((await request(server, "/api/dev/preview-session", {})).status, 404);
  assert.equal((await get(server, "/api/bootstrap", { Cookie: cookie })).payload.user, null);
  assert.equal((await request(server, "/api/login", {})).status, 403);
});

test("RBAC requires an authenticated admin session instead of a browser admin code", async () => {
  resetAuthRateLimitForTests();
  setGoogleVerifierForTests(async (credential) => credential === "admin"
    ? { email: "caditi28@aischennai.org", name: "Admin", picture: "", googleSub: "admin" }
    : { email: "student-rbac@aischennai.org", name: "Student", picture: "", googleSub: "student-rbac" });
  const server = createHubApiServer(); await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const admin = await request(server, "/api/auth/google", { credential: "admin" });
    assert.equal(admin.payload.user.role, "admin");
    const adminCookie = String(admin.headers["set-cookie"]).split(";")[0];
    assert.equal((await get(server, "/api/platform/admin/users", { Cookie: adminCookie })).status, 200);
    const student = await request(server, "/api/auth/google", { credential: "student" });
    const studentCookie = String(student.headers["set-cookie"]).split(";")[0];
    const denied = await get(server, "/api/platform/admin/users", { Cookie: studentCookie, "x-owner-admin-code": "aisc-admin" });
    assert.equal(denied.status, 403);
  } finally { await new Promise((resolve) => server.close(resolve)); }
});
