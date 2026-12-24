import { test, expect } from "@playwright/test";

async function open(page) {
  await page.goto("/?dev-auth=1&workspace=arcade");
  await page.locator(".rx-tile").filter({ hasText: "Jeopardy" }).click();
  await expect(page.getByRole("heading", { name: "Jeopardy" })).toBeVisible();
}

test("teacher imports a question bank, passes, reveals, scores and finishes", async ({ page }) => {
  await open(page);
  const text = Array.from({ length: 25 }, (_, i) => "Round " + Math.floor(i / 5) +
    " | Question " + i + " | Answer " + i).join("\n");
  await page.getByLabel("Question bank", { exact: true }).fill(text);
  await page.getByText("Add team").click();
  await expect(page.getByLabel("Participants", { exact: true })).toHaveCount(3);
  await page.getByText("Remove team").last().click();
  await page.getByLabel("Participants", { exact: true }).first().fill("Amina");
  await page.getByLabel("Participants", { exact: true }).last().fill("Jay");
  const effect = page.waitForResponse(response => response.url().includes("switch1-"));
  await page.getByText("Start game").click();
  const clip = await effect;
  expect(clip.headers()["content-type"]).toBe("audio/wav");
  expect((await clip.body()).length).toBeGreaterThan(1000);
  await expect(page.locator(".jp-tile")).toHaveCount(25);
  await expect(page.getByText("Sound on")).toBeVisible();
  await page.getByText("Sound on").click();
  await expect(page.getByText("Sound off")).toBeVisible();
  await page.locator(".jp-tile").first().click();
  await expect(page.getByText("Amina", { exact: true })).toBeVisible();
  await page.getByText("Pass to next team").click();
  await expect(page.getByText("Jay", { exact: true })).toBeVisible();
  await expect(page.getByText("Answer 0")).toHaveCount(0);
  await page.getByText("Reveal answer").click();
  await expect(page.getByText("Answer 0")).toBeVisible();
  await page.getByText("Incorrect").click();
  await expect(page.locator(".jp-confetti")).toBeVisible();
  await expect(page.locator(".jp-team").last()).toContainText("-100");
  await page.locator(".jp-tile").nth(5).click();
  await page.getByText("Reveal answer").click();
  await page.getByText("Correct", { exact: true }).click();
  await expect(page.locator(".jp-team").first()).toContainText("200");
  await page.getByText("End game").click();
  await page.getByText("Show results").click();
  await expect(page.getByText("Scoreboard")).toBeVisible();
  await expect(page.locator(".jp-ranking li").first()).toContainText("200");
});

for (const [name, width, height] of [["desktop", 1440, 900], ["narrow", 390, 844]]) {
  for (const theme of ["light", "dark"]) {
    test("Jeopardy board " + name + " " + theme, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(value => globalThis.localStorage.setItem("forge.theme", value), theme);
      await open(page);
      await page.getByText("Use sample bank").click();
      await page.getByLabel("Participants", { exact: true }).first().fill("Amina");
      await page.getByLabel("Participants", { exact: true }).last().fill("Jay");
      await page.getByText("Start game").click();
      await page.evaluate(() => globalThis.document.fonts.ready);
      await expect(page).toHaveScreenshot(name + "-" + theme + "-board.png", { maxDiffPixels: 200 });
      expect(await page.locator("html").evaluate(root => root.scrollWidth - root.clientWidth)).toBeLessThanOrEqual(0);
      await page.locator(".jp-tile").first().press("Enter");
      await expect(page.getByText("Reveal answer")).toBeVisible();
      await page.getByText("Reveal answer").click();
      await expect(page.locator(".jp-answer")).toBeVisible();
      await expect(page).toHaveScreenshot(name + "-" + theme + "-answer.png", { maxDiffPixels: 200 });
      await page.getByText("Incorrect").click();
      await expect(page.locator(".jp-confetti")).toHaveCount(0);
    });
  }
}

test("all 25 questions conclude the game and the teacher can replay the bank", async ({ page }) => {
  await open(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByText("Use sample bank").click();
  await page.getByText("Sound on").click();
  await page.getByText("Remove team").last().click();
  await page.getByLabel("Participants", { exact: true }).fill("Sam");
  await page.getByText("Start game").click();
  for (let i = 0; i < 25; i++) {
    await page.locator(".jp-tile").nth(i).click();
    await page.getByText("Reveal answer").click();
    await page.getByText("Correct", { exact: true }).click();
  }
  await expect(page.locator(".jp-ranking li")).toContainText("7500");
  await page.getByText("Set up another game").click();
  await expect(page.getByRole("textbox", { name: "Participants" })).toHaveValue("Sam");
});
