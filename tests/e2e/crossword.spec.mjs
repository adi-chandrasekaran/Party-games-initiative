import { test, expect } from "@playwright/test";

async function player(browser, name) {
  const page = await browser.newPage();
  const key = name + Date.now();
  await page.goto("/?workspace=arcade");
  await page.getByText("Need a new account? Sign up").click();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Username", { exact: true }).fill(key);
  await page.getByLabel("Email", { exact: true }).fill(key + "@aischennai.org");
  await page.getByLabel("Password", { exact: true }).fill("not-a-production-password");
  await page.getByText("Create account", { exact: true }).click();
  await page.locator(".rx-tile").filter({ hasText: "Crossword" }).click();
  return page;
}

test("host and player see private play, reconnect, and share the final ranking", async ({ browser }) => {
  const host = await player(browser, "Teacher");
  const one = await player(browser, "Maya");
  const two = await player(browser, "Ruby");
  try {
    await host.getByLabel("Terms and definitions").fill("CAT : Pet\nART : Creative work");
    await host.getByText("Create room").click();
    const code = await host.locator("[data-code]").innerText();
    for (const page of [one, two]) {
      await page.getByLabel("Room code").fill(code);
      await page.getByText("Join room").click();
    }
    await expect(host.getByText("Ruby")).toBeVisible();
    await host.getByText("Start game").click();
    await one.getByRole("textbox", { name: /Cell/ }).first().pressSequentially("CAT");
    await expect(one.getByText("Saved", { exact: true })).toBeVisible();
    await expect(one.locator(".cw-cell input").nth(1)).toHaveValue("A");
    await one.reload();
    await expect(one.getByRole("textbox", { name: /Cell/ }).first()).toHaveValue("C");
    await one.getByText("Finish puzzle").click();
    await one.getByText("Submit answers").click();
    await expect(host.getByText("Finished", { exact: true })).toBeVisible();
    await expect(host.getByText("Scoreboard")).toHaveCount(0);
    await expect(two.getByRole("textbox", { name: /Cell/ }).first()).toHaveValue("");
    await host.getByText("End game").click();
    await host.getByText("Show results").click();
    for (const page of [host, one, two]) {
      await expect(page.getByText("Scoreboard")).toBeVisible();
      await expect(page.locator("tbody tr").first()).toContainText("Maya");
    }
  } finally {
    await Promise.all([host.close(), one.close(), two.close()]);
  }
});

for (const [name, width, height] of [["desktop", 1440, 900], ["narrow", 390, 844]]) {
  for (const theme of ["light", "dark"]) {
    test("Crossword setup " + name + " " + theme, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(value => globalThis.localStorage.setItem("forge.theme", value), theme);
      await page.route("**/api/bootstrap", async route => {
        const response = await route.fetch();
        const payload = await response.json();
        await route.fulfill({ response, json: { ...payload, decks: [{
          id: "biology", title: "Biology", items: [
            { term: "CELL", definition: "Unit of life" }, { term: "LEAF", definition: "Plant organ" },
          ],
        }] } });
      });
      await page.goto("/?dev-auth=1&workspace=arcade");
      await page.locator(".rx-tile").filter({ hasText: "Crossword" }).click();
      await page.getByLabel("Shared deck").selectOption("biology");
      await expect(page.getByLabel("Terms and definitions")).toHaveValue("CELL : Unit of life\nLEAF : Plant organ");
      await expect(page.locator("html")).toHaveAttribute("data-forge-theme", theme);
      await page.evaluate(() => globalThis.document.fonts.ready);
      await expect(page).toHaveScreenshot(name + "-" + theme + "-crossword.png", { maxDiffPixels: 200 });
      expect(await page.locator("html").evaluate(root => root.scrollWidth - root.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
}
