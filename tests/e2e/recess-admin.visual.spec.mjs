import { expect, test } from "@playwright/test";

// Dates on the page are formatted in the browser's locale and zone; pin both so the screenshots
// are the same on every machine.
test.use({ timezoneId: "UTC", locale: "en-US" });

// A fixed dashboard payload. The live one grows with every test account, feedback message, and
// planning note, so screenshots of it would never be stable.
const dashboard = {
  stats: {
    mostPlayed: { id: "imposter", title: "IMPOSTER", count: 18 },
    leastPlayed: { id: "timer", title: "TIMER", count: 1 },
    averageRating: 4.2,
    ratings: [
      { id: "imposter", title: "IMPOSTER", count: 6, average: 4.5 },
      { id: "crossword", title: "CROSSWORD", count: 0, average: null },
      { id: "jeopardy", title: "JEOPARDY", count: 0, average: null },
      { id: "flashcards", title: "FLASHCARDS", count: 2, average: 3.5 },
      { id: "quiz-bowl", title: "QUIZ BOWL", count: 0, average: null },
      { id: "word-match", title: "WORD MATCH", count: 0, average: null },
      { id: "habit-tracker", title: "HABIT TRACKER", count: 4, average: 4.25 },
      { id: "todo-board", title: "TO-DO BOARD", count: 0, average: null },
      { id: "timer", title: "TIMER", count: 1, average: 2 },
      { id: "assignments", title: "ASSIGNMENTS", count: 0, average: null },
    ],
  },
  feedback: [
    {
      id: "feedback-2",
      message: "Could Quiz Bowl get a timer for each question? Our club would use it every week.",
      createdAt: "2026-03-12T09:30:00.000Z",
      submittedBy: { name: "Sample Student", email: "sample.student@aischennai.org" },
    },
    {
      id: "feedback-1",
      message: "Please add a study mode.",
      createdAt: "2026-03-10T14:05:00.000Z",
      submittedBy: { name: "", email: "another.student@aischennai.org" },
    },
  ],
  planning: {
    notes: [
      { id: "note-2", text: "Ask the debate club what they need before the spring tournament.", createdAt: "2026-03-11T08:00:00.000Z" },
      { id: "note-1", text: "Review feedback every Friday.", createdAt: "2026-03-09T16:45:00.000Z" },
    ],
    todos: [
      { id: "todo-1", text: "Publish the next build", completed: false },
      { id: "todo-2", text: "Reply to the Quiz Bowl request", completed: true },
    ],
  },
  members: [
    { id: "m1", name: "Sample Owner", email: "sample.owner@aischennai.org", role: "admin", hostedApps: ["IMPOSTER", "CROSSWORD", "JEOPARDY"], communitySpaces: [] },
    { id: "m2", name: "Sample Teacher", email: "sample.teacher@aischennai.org", role: "teacher", hostedApps: [], communitySpaces: ["AP Biology"] },
    { id: "m3", name: "Sample Student", email: "sample.student@aischennai.org", role: "student", hostedApps: [], communitySpaces: [] },
    { id: "m4", name: "", email: "another.student@aischennai.org", role: "student", hostedApps: [], communitySpaces: ["Debate Society"] },
  ],
  permissions: [
    { id: "club-debate", type: "club", title: "Debate Society", ownerName: "", ownerEmail: "another.student@aischennai.org" },
    { id: "club-robotics", type: "club", title: "Robotics Club", ownerName: "", ownerEmail: "" },
    { id: "class-ap-biology", type: "class", title: "AP Biology", ownerName: "Sample Teacher", ownerEmail: "sample.teacher@aischennai.org" },
    { id: "class-world-history", type: "class", title: "World History", ownerName: "", ownerEmail: "" },
  ],
};

const areas = [
  ["Stats", "stats", "Ratings by app"],
  ["Feedback", "feedback", "Feedback inbox"],
  ["Planning", "planning", "Note cards"],
  ["Members", "members", "Students"],
  ["Permissions", "permissions", "Classes and clubs"],
];

const viewports = [
  ["desktop", { width: 1440, height: 900 }],
  ["narrow", { width: 390, height: 844 }],
];

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

for (const [viewportName, viewport] of viewports) {
  for (const theme of ["light", "dark"]) {
    test(`Recess owner dashboard ${viewportName} ${theme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.route("**/api/admin/dashboard", (route) => route.fulfill({ json: dashboard }));
      await page.addInitScript((value) => globalThis.localStorage.setItem("forge.theme", value), theme);
      await page.goto("/admin?dev-auth=1");

      await expect(page.getByRole("heading", { name: "Owner dashboard" })).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-forge-shell", "recess");
      await expect(page.locator("html")).toHaveAttribute("data-forge-theme", theme);

      const tabs = page.getByRole("navigation", { name: "Owner dashboard sections" });
      for (const [label, snapshot, heading] of areas) {
        await tabs.getByRole("button", { name: label, exact: true }).click();
        await expect(tabs.getByRole("button", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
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

test("the dashboard shows what the payload holds without inventing values", async ({ page }) => {
  await page.route("**/api/admin/dashboard", (route) => route.fulfill({ json: dashboard }));
  await page.goto("/admin?dev-auth=1");
  const tabs = page.getByRole("navigation", { name: "Owner dashboard sections" });

  const stats = page.getByRole("region", { name: "Admin statistics" });
  await expect(stats.locator(".rx-figure")).toHaveText([/Most played\s*Imposter\s*18 plays/, /Least played\s*Timer\s*1 play$/, /Average rating\s*4\.2 \/ 5/]);
  await expect(stats.locator(".rx-rating").filter({ hasText: "Quiz Bowl" })).toContainText("No ratings yet");
  await expect(stats.locator(".rx-rating").filter({ hasText: "Imposter" })).toContainText("4.5 / 5");
  await expect(stats.locator(".rx-rating").filter({ hasText: "Imposter" })).toContainText("6 ratings");

  await tabs.getByRole("button", { name: "Members", exact: true }).click();
  const members = page.getByRole("region", { name: "Members", exact: true });
  await expect(members.locator(".rx-count")).toHaveText(["1", "1", "2"]);
  await expect(members.locator(".rx-row").filter({ hasText: "Sample Teacher" })).toContainText("In charge of: AP Biology");

  await tabs.getByRole("button", { name: "Permissions", exact: true }).click();
  const permissions = page.getByRole("region", { name: "Club and class permissions" });
  await expect(permissions.locator(".rx-row").filter({ hasText: "Robotics Club" })).toContainText("Unassigned");
  await expect(permissions.locator(".rx-row").filter({ hasText: "AP Biology" })).toContainText("Sample Teacher · sample.teacher@aischennai.org");
});

test("the rail leaves the dashboard for a page outside the two workspaces", async ({ page }) => {
  await page.route("**/api/admin/dashboard", (route) => route.fulfill({ json: dashboard }));
  await page.goto("/admin?dev-auth=1");
  await expect(page.getByRole("heading", { name: "Owner dashboard" })).toBeVisible();

  await page.locator(".rx-rail").getByRole("button", { name: "Clubs", exact: true }).click();
  await expect(page).toHaveURL(/\/\?dev-auth=1/);
  await expect(page.getByRole("heading", { name: "Clubs", exact: true })).toBeVisible();
});

test("a member who is not the owner gets the server's refusal and no dashboard", async ({ page }) => {
  const suffix = `owner-gate-${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
  await page.goto("/?workspace=arcade");
  await page.getByRole("button", { name: "Need a new account? Sign up" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Gate Test");
  await page.getByLabel("Username", { exact: true }).fill(`gate_${suffix}`);
  await page.getByLabel("Email", { exact: true }).fill(`gate-${suffix}@aischennai.org`);
  await page.getByLabel("Password", { exact: true }).fill("not-a-production-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Arcade", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Admin panel" })).toHaveCount(0);

  const refused = await page.request.get("/api/admin/dashboard");
  expect(refused.status()).toBe(403);

  await page.goto("/admin");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Owner dashboard sections" })).toHaveCount(0);
  await expect(page.locator(".rx-figure, .rx-message, .rx-sticky, .rx-row")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Admin panel" })).toHaveCount(0);
});
