import { expect, test } from "@playwright/test";

const sameOriginLaunchers = [
  ["arcade", "Imposter", "/arcade/imposter", "Imposter Who"],
  ["planner", "Habit Tracker", "/planner/habit-tracker", "Habit Tracker"],
  ["planner", "To-Do Board", "/planner/todo-board", "To-Do Board"],
  ["planner", "Timer", "/planner/timer", "Timer"],
  ["planner", "Assignments", "/planner/assignments", "Assignments"],
];

const internalArcadeLaunchers = ["Flashcards", "Quiz Bowl", "Word Match"];

async function signUpForSmokeTest(page, workspace) {
  const suffix = `${workspace}-${Date.now()}-${Math.floor(Math.random() * 100_000)}`;

  await page.goto(`/?workspace=${workspace}`);
  await expect(page.getByRole("heading", { name: "Sign in with Google" })).toBeVisible();
  await page.getByRole("button", { name: "Need a new account? Sign up" }).click();
  await page.getByLabel("Name", { exact: true }).fill("PR-01 Smoke Test");
  await page.getByLabel("Username", { exact: true }).fill(`pr01_${suffix}`);
  await page.getByLabel("Email", { exact: true }).fill(`pr01-${suffix}@aischennai.org`);
  await page.getByLabel("Password", { exact: true }).fill("not-a-production-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: workspace === "planner" ? "Planner" : "Arcade", exact: true })).toBeVisible();
}

test("hub loads its local authentication gate", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Sign in with Google" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Need a new account? Sign up" })).toBeVisible();
});

for (const [workspace, title, route, frameHeading] of sameOriginLaunchers) {
  test(`${title} opens through its same-origin shell route`, async ({ page }) => {
    await signUpForSmokeTest(page, workspace);
    await page.locator(".rx-tile").filter({ hasText: title }).click();
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(page.locator(".sameOriginMicroappFrame")).toHaveAttribute("src", /\/microapps\//);
    await expect(page.frameLocator(".sameOriginMicroappFrame").getByRole("heading", { name: frameHeading, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open legacy fallback" })).toHaveCount(0);
  });
}

for (const title of internalArcadeLaunchers) {
  test(`${title} opens its current in-shell game view`, async ({ page }) => {
    await signUpForSmokeTest(page, "arcade");
    await page.locator(".rx-tile").filter({ hasText: title }).click();
    await expect(page.getByRole("button", { name: "Back to Arcade" })).toBeVisible();
  });
}

test("retired games are unavailable in both shells and through platform access", async ({ page }) => {
  for (const shell of ["recess", "figma"]) {
    await page.goto("/?dev-auth=1&workspace=arcade&shell=" + shell);
    await expect(page.locator(".rx-tile, .launchCardButton")).toHaveCount(5);
    await expect(page.getByText(/quiz shooter|build a beast/i)).toHaveCount(0);
  }
  for (const id of ["quiz-shooter", "build-a-beast"]) {
    expect((await page.request.get("/api/platform/game-access/" + id)).status()).toBe(404);
    expect((await page.request.get("/arcade/" + id)).status()).toBe(404);
    expect((await page.request.get("/microapps/" + id + "/index.html")).status()).toBe(404);
  }
});
