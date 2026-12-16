import { spawn } from "node:child_process";
import console from "node:console";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

const mode = process.argv[2];
if (mode !== "preview" && mode !== "oauth") {
  throw new Error("Usage: node scripts/start-local-run.mjs <preview|oauth>");
}
if (process.env.NODE_ENV === "production") {
  throw new Error("Use the platform production startup command for a hosted runtime.");
}

const root = resolve(import.meta.dirname, "..");
const hub = resolve(root, "apps/hub");
const preview = mode === "preview";
const databaseUrl = preview
  ? process.env.PREVIEW_DATABASE_URL || process.env.DATABASE_URL
  : process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("Set DATABASE_URL or, for preview, PREVIEW_DATABASE_URL.");
if (!URL.canParse(databaseUrl)) throw new Error("Use a valid PostgreSQL connection URL.");

const database = new URL(databaseUrl);
if (!["postgres:", "postgresql:"].includes(database.protocol)) {
  throw new Error("Use a PostgreSQL connection URL.");
}

if (preview) {
  if (!["localhost", "127.0.0.1", "[::1]"].includes(database.hostname) || database.searchParams.has("host")) {
    throw new Error("Preview requires PostgreSQL on loopback.");
  }
  database.pathname = "/forge_preview";
  database.searchParams.delete("dbname");
  database.searchParams.delete("database");
} else if (
  decodeURIComponent(database.pathname) === "/forge_preview" ||
  ["dbname", "database"].some((key) => database.searchParams.get(key) === "forge_preview")
) {
  throw new Error("The forge_preview database is reserved for local preview.");
}

const outputDirectory = preview ? "dist-local-preview" : "dist-google-oauth";
const env = {
  ...process.env,
  HOST: "127.0.0.1",
  PLATFORM_SERVER_PORT: preview ? "8788" : "8787",
  DATABASE_URL: preview ? database.toString() : databaseUrl,
  FORGE_LOCAL_PREVIEW: String(preview),
  FORGE_PREVIEW_AUTO_ENTRY: String(preview),
  VITE_ENABLE_LOCAL_PREVIEW: String(preview),
  VITE_ENABLE_LOCAL_AUTH: "false",
  ALLOW_LEGACY_PASSWORD_AUTH: "false",
  AUTH_TEST_GOOGLE_FIXTURES: "",
  VITE_HUB_API_URL: "",
  VITE_PLATFORM_API_URL: "",
  HUB_DIST_DIR: outputDirectory,
  HUB_STATIC_ROOT: resolve(hub, outputDirectory),
};

const dotenv = preview ? {} : parseEnv(await readFile(resolve(hub, ".env"), "utf8").catch((error) => {
  if (error.code === "ENOENT") return "";
  throw error;
}));
for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"]) {
  const value = preview ? "" : env[name] || dotenv[name] || env[`VITE_${name}`] || dotenv[`VITE_${name}`];
  if (!preview && !value) throw new Error(`Set ${name} in apps/hub/.env or in the environment for local OAuth.`);
  env[name] = value;
  env[`VITE_${name}`] = value;
}

function run(args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(process.platform === "win32" ? "pnpm.cmd" : "pnpm", args, {
      cwd: root, env, stdio: "inherit",
    });
    child.once("error", rejectRun);
    child.once("exit", (code, signal) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`pnpm ${args.join(" ")} exited with ${code ?? signal}`));
    });
  });
}

const publicDir = await mkdtemp(resolve(tmpdir(), "forge-local-public-"));
try {
  const source = resolve(hub, "public");
  await cp(source, publicDir, {
    recursive: true,
    filter: (entry) => entry !== resolve(source, "microapps"),
  });
  env.HUB_PUBLIC_DIR = publicDir;
  await run(["--dir", "apps/hub", "run", "build"]);
} finally {
  await rm(publicDir, { recursive: true, force: true });
}

env.NODE_ENV = "development";
const browserHost = preview ? "127.0.0.1" : "localhost";
console.log(`Open http://${browserHost}:${env.PLATFORM_SERVER_PORT} for ${preview ? "local preview" : "local Google OAuth"}.`);
await run(["--dir", "apps/platform-server", "run", "dev"]);
