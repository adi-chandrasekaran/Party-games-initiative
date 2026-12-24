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

test("Imposter restarts at setup and preserves the full roster after elimination", async ({ page }) => {
  const frame = await openGame(page);
  await frame.locator("#word").fill("Orbit");
  const names = ["Asha", "Ben", "Chen"];
  await start(frame, names);
  for (const name of names) {
    await expect(frame.locator("#currentPlayer")).toHaveText(name);
    await frame.getByRole("button", { name: "Next Player" }).click();
  }
  await frame.getByRole("button", { name: "Go to Voting" }).click();
  for (let i = 0; i < names.length; i++) await frame.locator(".voteBox").first().click();
  await expect(frame.locator("#resultText")).toContainText(/imposter/i);
  await expect(frame.locator("#app")).not.toContainText(/round/i);
  await frame.locator(".restartBtn").click();
  await expect(frame.locator("#setup")).toBeVisible();
  await expect(frame.locator("#modeSelect")).toHaveValue("manual");
  await expect(frame.locator("#word")).toHaveValue("Orbit");
  await frame.locator("#word").fill("Comet");
  await frame.getByRole("button", { name: "Next" }).click();
  await expect(frame.locator(".playerTag")).toHaveCount(3);
  await expect(frame.locator(".playerTag").first()).toContainText("Asha");
  await frame.getByRole("button", { name: "Remove Ben" }).click();
  await frame.locator("#playerName").fill("Dina");
  await frame.getByRole("button", { name: "Add Player" }).click();
  await frame.getByRole("button", { name: "Start Game" }).click();
  const words = [];
  for (const name of ["Asha", "Chen", "Dina"]) {
    await expect(frame.locator("#currentPlayer")).toHaveText(name);
    words.push(await reveal(frame));
    await frame.getByRole("button", { name: "Next Player" }).click();
  }
  expect(words.sort()).toEqual(["Comet", "Comet", "IMPOSTER"]);
  await frame.locator(".restartBtn").click();
  await frame.getByRole("button", { name: "Next" }).click();
  await expect(frame.locator(".playerTag")).toHaveCount(3);
  await expect(frame.locator(".playerTag").filter({ hasText: "Ben" })).toHaveCount(0);
  await frame.locator(".exitBtn").click();
  await expect(frame.locator("#setup")).toBeVisible();
  await expect(frame.locator("#word")).toHaveValue("");
  await expect(frame.locator(".playerTag")).toHaveCount(0);
});

test("Imposter restart preserves deck and topic choices, and exit clears them", async ({ page }) => {
  await page.route("**/api/decks", route => route.fulfill({ json: { decks: [{
    id: "biology", title: "Biology", items: [{ term: "Cell" }],
  }] } }));
  const frame = await openGame(page);
  const mode = frame.locator("#modeSelect");
  await mode.selectOption("deck");
  await frame.locator("#sharedDeckSelect").selectOption("biology");
  await frame.locator("#imposters").fill("2");
  await start(frame, ["Anu", "Bina", "Chloe", "Dylan", "Ella"]);
  await frame.locator("#holdBtn").dispatchEvent("mousedown");
  await frame.locator(".restartBtn").click();
  await expect(frame.locator("#wordDisplay")).toHaveText("");
  await expect(mode).toHaveValue("deck");
  await expect(frame.locator("#sharedDeckSelect")).toHaveValue("biology");
  await expect(frame.locator("#imposters")).toHaveValue("2");
  await mode.selectOption("topic");
  await frame.locator("#topicSelect").selectOption("Food");
  await frame.getByRole("button", { name: "Next" }).click();
  await expect(frame.locator(".playerTag")).toHaveCount(5);
  await frame.locator(".restartBtn").click();
  await expect(frame.locator("#topicSelect")).toHaveValue("Food");
  await frame.locator(".exitBtn").click();
  await expect(mode).toHaveValue("manual");
  await expect(frame.locator("#imposters")).toHaveValue("1");
  await mode.selectOption("deck");
  await expect(frame.locator("#sharedDeckSelect")).toBeEnabled();
  await expect(frame.locator("#sharedDeckSelect")).toHaveValue("");
});

test("Imposter continues after a tie without showing a counter", async ({ page }) => {
  const frame = await openGame(page);
  await frame.locator("#word").fill("Sun");
  await start(frame, ["Asha", "Ben", "O'Neil"]);
  for (let i = 0; i < 3; i++) await frame.getByRole("button", { name: "Next Player" }).click();
  await frame.getByRole("button", { name: "Go to Voting" }).click();
  for (let i = 0; i < 3; i++) await frame.locator(".voteBox").nth(i).click();
  await expect(frame.locator("#resultText")).toContainText("TIE");
  await frame.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(frame.locator("#starter")).toBeVisible();
  await expect(frame.locator("#app")).not.toContainText(/round/i);
  await frame.getByRole("button", { name: "Go to Voting" }).click();
  await expect(frame.locator(".voteBox")).toHaveCount(3);
});
