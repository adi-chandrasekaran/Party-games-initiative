import { expect, test } from "@playwright/test";

// Label used in the navigation, snapshot name, and the page heading that proves arrival.
const views = [
  ["Home", "home", "Student-built games and tools for AISC."],
  ["Profile", "profile", "Profile"],
  ["Arcade", "arcade", "Arcade"],
  ["Planner", "planner", "Planner"],
  ["Clubs", "clubs", "Clubs"],
  ["Classes", "classes", "Classes"],
  ["Requests", "requests", "Requests"],
];

const viewports = [
  ["desktop", { width: 1440, height: 900 }],
  ["narrow", { width: 390, height: 844 }],
];

async function signUp(page, query = "workspace=arcade") {
  const suffix = `recess-${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
  await page.goto(`/?${query}`);
  await page.getByRole("button", { name: "Need a new account? Sign up" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Recess Test");
  await page.getByLabel("Username", { exact: true }).fill(`recess_${suffix}`);
  await page.getByLabel("Email", { exact: true }).fill(`recess-${suffix}@aischennai.org`);
  await page.getByLabel("Password", { exact: true }).fill("not-a-production-password");
  await page.getByRole("button", { name: "Create account" }).click();
}

async function useFixedVisualProfile(page) {
  await page.route("**/api/bootstrap", async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    if (payload.user) {
      payload.user = {
        ...payload.user,
        name: "Recess Test",
        username: "recess_visual",
        email: "recess-visual@aischennai.org",
      };
    }
    await route.fulfill({ response, json: payload });
  });
}

async function signUpIntoRecess(page) {
  await signUp(page);
  await expect(page.locator("html")).toHaveAttribute("data-forge-shell", "recess");
  await expect(page.getByRole("heading", { name: "Arcade", exact: true })).toBeVisible();
}

// Hidden chrome (the rail at narrow widths, the bars at wide ones) is display:none, so a role
// query resolves to whichever control the current layout actually shows.
async function openView(page, label) {
  await page.getByRole("button", { name: label, exact: true }).click();
}

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

for (const [viewportName, viewport] of viewports) {
  for (const theme of ["light", "dark"]) {
    test(`Recess shell ${viewportName} ${theme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await useFixedVisualProfile(page);
      await signUpIntoRecess(page);
      await expect(page.locator("html")).toHaveAttribute("data-forge-theme", "light");
      if (theme === "dark") {
        await page.getByRole("button", { name: "Switch to dark theme" }).click();
        await expect(page.locator("html")).toHaveAttribute("data-forge-theme", "dark");
      }

      for (const [label, snapshot, heading] of views) {
        await openView(page, label);
        await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
        await page.locator("html").evaluate((root) => root.ownerDocument.fonts.ready.then(() => true));
        await expectNoHorizontalOverflow(page);
        await expect(page).toHaveScreenshot(`${viewportName}-${theme}-${snapshot}.png`, {
          fullPage: true,
          maxDiffPixels: 200,
          timeout: 15_000,
        });
      }
    });
  }
}

test("Recess is the default shell and the Figma shell needs an explicit opt-in", async ({ page }) => {
  await signUpIntoRecess(page);
  await expect(page.locator(".rx-rail")).toBeVisible();
  await expect(page.locator(".forgeSidebar")).toHaveCount(0);
  // Inner pages still rely on the approved legacy styles, so the Figma attribute stays set.
  await expect(page.locator("html")).toHaveAttribute("data-forge-preview", "figma");
});

test("shell=figma keeps the legacy shell available", async ({ page }) => {
  await signUp(page, "workspace=arcade&shell=figma");
  await expect(page.locator("html")).toHaveAttribute("data-forge-shell", "figma");
  await expect(page.locator(".forgeSidebar")).toBeVisible();
  await expect(page.locator(".rx-shell")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "ARCADE", exact: true })).toBeVisible();
});

test("the sign-in gate carries no shell attribute", async ({ page }) => {
  await page.goto("/?workspace=arcade");
  await expect(page.getByRole("heading", { name: "Sign in with Google" })).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-forge-shell", /.+/);
  await expect(page.locator(".rx-shell")).toHaveCount(0);
});

test("Recess rail, tabs, and theme control are keyboard accessible", async ({ page }) => {
  await signUpIntoRecess(page);
  const rail = page.locator(".rx-rail");

  await rail.getByRole("button", { name: "Planner", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Planner", exact: true })).toBeVisible();
  await expect(rail.getByRole("button", { name: "Planner", exact: true })).toHaveAttribute("aria-current", "page");

  const tabs = page.getByRole("navigation", { name: "Planner sections" });
  await tabs.getByRole("button", { name: "Stats", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(tabs.getByRole("button", { name: "Stats", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Your stats" })).toBeVisible();

  await rail.getByRole("button", { name: "Switch to dark theme" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-forge-theme", "dark");
  await expect(rail.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("a chosen theme survives a reload", async ({ page }) => {
  await signUpIntoRecess(page);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-forge-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-forge-shell", "recess");
  await expect(page.locator("html")).toHaveAttribute("data-forge-theme", "dark");
});

test("Arcade groups its six games and Planner lists its four tools", async ({ page }) => {
  await signUpIntoRecess(page);

  const together = page.locator(".rx-section").filter({ has: page.getByRole("heading", { name: "Play together" }) });
  const solo = page.locator(".rx-section").filter({ has: page.getByRole("heading", { name: "Study with a deck" }) });
  await expect(together.locator(".rx-tile")).toHaveText([/^Imposter/, /^Quiz Shooter/, /^Build A Beast/]);
  await expect(solo.locator(".rx-tile")).toHaveText([/^Flashcards/, /^Quiz Bowl/, /^Word Match/]);
  await expect(page.locator(".rx-tile")).toHaveCount(6);
  // PR-30: the launcher never shows a global deck selection.
  await expect(page.locator(".selectedDeckBanner")).toHaveCount(0);

  await page.locator(".rx-rail").getByRole("button", { name: "Planner", exact: true }).click();
  await expect(page.locator(".rx-tile")).toHaveText([/^Habit Tracker/, /^To-Do Board/, /^Timer/, /^Assignments/]);
});

// Regression: the previous shell laid six fixed-width cards in one row, so the sixth was clipped
// at 1440 px and the page scrolled sideways on phones.
test("every launcher tile is fully inside the viewport width", async ({ page }) => {
  for (const [, viewport] of viewports) {
    await page.setViewportSize(viewport);
    await signUpIntoRecess(page);
    for (const label of ["Arcade", "Planner"]) {
      await openView(page, label);
      await expect(page.getByRole("heading", { name: label, exact: true })).toBeVisible();
      const boxes = await page.locator(".rx-tile").evaluateAll((nodes) => nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return { left: box.left, right: box.right };
      }));
      expect(boxes.length).toBeGreaterThan(0);
      for (const box of boxes) {
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(viewport.width);
      }
      await expectNoHorizontalOverflow(page);
    }
    await page.context().clearCookies();
  }
});

test("narrow width swaps the rail for a top bar and a bottom bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signUpIntoRecess(page);

  await expect(page.locator(".rx-rail")).toBeHidden();
  const bottomBar = page.locator(".rx-tabbar");
  await expect(bottomBar).toBeVisible();
  await expect(bottomBar.getByRole("button")).toHaveText(["Home", "Arcade", "Planner", "Clubs", "Classes"]);

  const topBar = page.locator(".rx-topbar");
  await topBar.getByRole("button", { name: "Requests", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Requests", exact: true })).toBeVisible();
  await topBar.getByRole("button", { name: "Profile", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Profile", exact: true })).toBeVisible();

  for (const item of await bottomBar.getByRole("button").all()) {
    const box = await item.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

test("Home actions and area tiles open their destinations", async ({ page }) => {
  await signUpIntoRecess(page);
  const rail = page.locator(".rx-rail");

  for (const [action, heading] of [
    ["Open the Arcade", "Arcade"],
    ["Request an app", "Requests"],
  ]) {
    await rail.getByRole("button", { name: "Home", exact: true }).click();
    await page.getByRole("button", { name: action, exact: true }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }

  for (const area of ["Arcade", "Planner", "Clubs", "Classes", "Requests"]) {
    await rail.getByRole("button", { name: "Home", exact: true }).click();
    await page.locator(".rx-area").filter({ hasText: new RegExp(`^${area}`) }).click();
    await expect(page.getByRole("heading", { name: area, exact: true })).toBeVisible();
  }
});

test("Clubs records a join request and routes missing clubs to Requests", async ({ page }) => {
  await signUpIntoRecess(page);
  await page.locator(".rx-rail").getByRole("button", { name: "Clubs", exact: true }).click();

  const debate = page.locator(".rx-row").filter({ hasText: "Debate Society" });
  await debate.getByRole("button", { name: "Request to join" }).click();
  await expect(debate.getByRole("button", { name: "Request sent" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Request to join" })).toHaveCount(2);

  await page.getByRole("button", { name: "Request a space" }).click();
  await expect(page.getByRole("heading", { name: "Requests", exact: true })).toBeVisible();
});

test("Profile edits the username in place and shows no invented activity", async ({ page }) => {
  await signUpIntoRecess(page);
  await page.locator(".rx-rail").getByRole("button", { name: "Profile", exact: true }).click();

  const activity = page.getByRole("complementary", { name: "Your activity" });
  await expect(activity).toContainText("No games yet");
  await expect(activity).not.toContainText("31");
  await expect(activity).not.toContainText("5 days");

  const renamed = `renamed_${Date.now()}`;
  await page.getByRole("button", { name: "Edit profile" }).click();
  await page.getByLabel("Username").fill(renamed);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile updated.");
  await expect(page.locator(".rx-identity")).toContainText(`@${renamed}`);

  await page.getByRole("group", { name: "Theme" }).getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-forge-theme", "dark");

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in with Google" })).toBeVisible();
});
