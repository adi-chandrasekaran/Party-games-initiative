import { expect, test } from "@playwright/test";

async function openGame(page) {
  await page.goto("/?dev-auth=1&workspace=arcade");
  await page.locator(".rx-tile").filter({ hasText: "Imposter" }).click();
  const frame = page.frameLocator(".sameOriginMicroappFrame");
  await expect(frame.locator("#modeSelect")).toBeVisible();
  return frame;
}

async function start(frame, names) {
  await frame.getByRole("button", { name: "Next" }).click();
  for (const name of names) {
    await frame.locator("#playerName").fill(name);
    await frame.getByRole("button", { name: "Add Player" }).click();
  }
  await frame.getByRole("button", { name: "Start Game" }).click();
}

async function reveal(frame) {
  await frame.locator("#holdBtn").dispatchEvent("mousedown");
  const word = await frame.locator("#wordDisplay").innerText();
  await frame.locator("#holdBtn").dispatchEvent("mouseup");
  await expect(frame.locator("#wordDisplay")).toHaveText("");
  return word;
}

test("Imposter exposes three sources and only uses the active source", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  const frame = await openGame(page);
  const source = frame.locator("#modeSelect");
  await expect(source.locator("option")).toHaveText(["Enter manually", "Random", "Upload deck"]);
  await expect(page.locator(".gameDeckLibrary")).toHaveCount(0);
  await expect(frame.locator("#word")).toBeVisible();
  for (const id of ["language", "topicSelect", "difficultySelect", "sharedDeckSelect"]) {
    await expect(frame.locator("#" + id)).toBeHidden();
  }
  await frame.locator("#word").fill("Stale manual word");
  await source.selectOption({ label: "Random" });
  await expect(frame.locator("#word")).toBeHidden();
  await expect(frame.locator("#sharedDeckSelect")).toBeHidden();
  await frame.locator("#language").selectOption("Spanish");
  await expect(frame.locator("#topicSelect option").last()).toHaveText("Vocabulario avanzado");
  await frame.locator("#language").selectOption("English");
  await frame.locator("#topicSelect").selectOption("Food");
  await frame.locator("#imposters").fill("2");
  await start(frame, ["Ada", "Ben", "Cai", "Dev", "Eli"]);
  const words = [];
  for (let i = 0; i < 5; i++) {
    words.push(await reveal(frame));
    await frame.getByRole("button", { name: "Next Player" }).click();
  }
  expect(words.filter(word => word === "IMPOSTER")).toHaveLength(2);
  expect(words.filter(word => word === "Pizza")).toHaveLength(3);
});

test("Imposter draws a term from the selected library deck and hides the other controls", async ({ page }) => {
  await page.route("**/api/decks", route => route.fulfill({ json: { decks: [{
    id: "biology", title: "Biology", items: [{ term: "Cell", definition: "Unit of life" }],
    text: "Cell : Unit of life",
  }] } }));
  const frame = await openGame(page);
  await frame.locator("#word").fill("Old word");
  await frame.locator("#modeSelect").selectOption({ label: "Upload deck" });
  await expect(frame.locator("#word")).toBeHidden();
  await expect(frame.locator("#topicSelect")).toBeHidden();
  await frame.locator("#sharedDeckSelect").selectOption("biology");
  await frame.locator("#modeSelect").selectOption({ label: "Enter manually" });
  await expect(frame.locator("#sharedDeckSelect")).toBeHidden();
  await frame.locator("#modeSelect").selectOption({ label: "Upload deck" });
  await expect(frame.locator("#sharedDeckSelect")).toHaveValue("biology");
  await start(frame, ["Ada", "Ben", "Cai"]);
  const words = [];
  for (let i = 0; i < 3; i++) {
    words.push(await reveal(frame));
    await frame.getByRole("button", { name: "Next Player" }).click();
  }
  expect(words.sort()).toEqual(["Cell", "Cell", "IMPOSTER"]);
});

test("Imposter rejects a blank word and impossible imposter counts", async ({ page }) => {
  const frame = await openGame(page);
  await frame.getByRole("button", { name: "Next" }).click();
  await expect(frame.locator("#setup")).toBeVisible();
  await frame.locator("#word").fill("Sun");
  await frame.locator("#imposters").fill("0");
  await frame.getByRole("button", { name: "Next" }).click();
  await expect(frame.locator("#setup")).toBeVisible();
  await frame.locator("#imposters").fill("3");
  await start(frame, ["Ada", "Ben", "Cai"]);
  await expect(frame.locator("#playersScreen")).toBeVisible();
  await expect(frame.locator("#playersScreen [role=alert]")).toContainText("imposters");
});
