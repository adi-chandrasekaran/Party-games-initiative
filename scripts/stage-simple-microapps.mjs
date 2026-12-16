import { access, copyFile, cp, mkdir, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "..");
const sourceApps = [
  ["imposter", "imposter"],
  ["planner-habit", "habit-tracker"],
  ["planner-todo", "todo-board"],
  ["planner-timer", "timer"],
  ["planner-assignments", "assignments"],
];
const destinationRoot = resolve(process.env.HUB_PUBLIC_DIR || resolve(repositoryRoot, "apps/hub/public"), "microapps");
// Apps that draw a Recess surface ship a `recess-tokens.css` that imports the shared tokens by a
// repository-relative path. That path does not exist once the app is staged, so the staged copy
// is replaced with the token file itself.
const recessTokens = resolve(repositoryRoot, "packages/design-tokens/recess.css");
const exists = (path) => access(path).then(() => true, () => false);

for (const [sourceName, routeName] of sourceApps) {
  const source = resolve(repositoryRoot, "apps", sourceName);
  const destination = resolve(destinationRoot, routeName);
  await mkdir(destination, { recursive: true });
  await cp(source, destination, {
    recursive: true,
    filter: (entry) => {
      const name = basename(entry);
      return !["node_modules", ".turbo", "dist", ".env"].includes(name) && !name.startsWith(".env.");
    },
  });
  if (await exists(resolve(source, "recess-tokens.css"))) {
    await copyFile(recessTokens, resolve(destination, "recess-tokens.css"));
  }
  await writeFile(
    resolve(destination, "forge-preview-config.js"),
    `window.__FORGE_LOCAL_PREVIEW__ = ${process.env.VITE_ENABLE_LOCAL_PREVIEW === "true"};\n`,
  );
}
