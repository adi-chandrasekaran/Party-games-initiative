import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";

// Native controls can otherwise switch between grayscale and subpixel text in headless Chromium.
test.use({ launchOptions: { args: ["--disable-lcd-text"] } });

// A fixed deck, added to the bootstrap response so the deck games have known cards to draw.
const deck = {
  id: "visual-deck",
  title: "Cell biology",
  fileName: "cell-biology.pdf",
  items: [
    { id: "c1", term: "Mitochondria", definition: "Releases energy from food for the cell" },
    { id: "c2", term: "Ribosome", definition: "Builds proteins from amino acids" },
    { id: "c3", term: "Nucleus", definition: "Holds the cell's DNA" },
    { id: "c4", term: "Chloroplast", definition: "Captures light to make sugar" },
  ],
};

const viewports = [
  ["desktop", { width: 1440, height: 900 }],
  ["narrow", { width: 390, height: 844 }],
];

async function openArcade(page, theme, { fixedOrder = false } = {}) {
  await page.route("**/api/bootstrap", async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    await route.fulfill({ response, json: { ...payload, decks: [deck] } });
  });
  await page.addInitScript(([value, fixed]) => {
    globalThis.localStorage.setItem("forge.theme", value);
    // The deck games shuffle with Math.random; a constant keeps every order as written above.
    if (fixed) Math.random = () => 0.5;
  }, [theme, fixedOrder]);
  await page.goto("/?dev-auth=1&workspace=arcade");
  await expect(page.getByRole("heading", { name: "Arcade", exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-forge-theme", theme);
}

async function openGame(page, title) {
  await page.locator(".rx-tile").filter({ hasText: title }).click();
}

async function chooseDeck(page) {
  await page.locator(".gameDeckLibrary select").selectOption({ label: deck.title });
}

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

// `document.fonts.ready` can resolve before a face that only a late element uses (a select in an
// embedded game, for one) has been requested, so ask for every Recess face by name first.
const recessFaces = [
  "400 16px 'DM Sans'",
  "500 16px 'DM Sans'",
  "700 16px 'DM Sans'",
  "700 16px 'Bricolage Grotesque'",
  "800 16px 'Bricolage Grotesque'",
];

async function settleFonts(root) {
  await root.evaluate(
    (element, faces) => Promise.all(faces.map((face) => element.ownerDocument.fonts.load(face)))
      .then(() => element.ownerDocument.fonts.ready)
      .then(() => true),
    recessFaces,
  );
}

const snapshotStyle = fileURLToPath(new URL("./recess-game-snapshots.css", import.meta.url));

async function snapshot(page, name) {
  await settleFonts(page.locator("html"));
  await expectNoHorizontalOverflow(page);
  await expect(page).toHaveScreenshot(`${name}.png`, {
    fullPage: true,
    maxDiffPixels: 200,
    timeout: 15_000,
    stylePath: snapshotStyle,
  });
}

for (const [viewportName, viewport] of viewports) {
  for (const theme of ["light", "dark"]) {
    const prefix = `${viewportName}-${theme}`;

    test(`Recess deck games ${viewportName} ${theme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openArcade(page, theme, { fixedOrder: true });

      await openGame(page, "Flashcards");
      await expect(page.getByRole("heading", { name: "Flashcards", exact: true })).toBeVisible();
      await snapshot(page, `${prefix}-flashcards-no-deck`);
      await chooseDeck(page);
      await expect(page.locator(".arcadeFlipFace.front")).toContainText("Mitochondria");
      await snapshot(page, `${prefix}-flashcards-term`);
      await page.locator(".arcadeFlipCard").click();
      await expect(page.getByRole("button", { name: "Got it" })).toBeVisible();
      await snapshot(page, `${prefix}-flashcards-definition`);
      await page.getByRole("button", { name: "Back to Arcade" }).click();

      await openGame(page, "Quiz Bowl");
      await expect(page.getByRole("heading", { name: "Quiz Bowl", exact: true })).toBeVisible();
      // PR-30: a deck is chosen per game, so the Flashcards choice does not carry over.
      await expect(page.locator(".gameDeckLibrary select")).toHaveValue("");
      await chooseDeck(page);
      await expect(page.locator(".arcadeQuizQuestion")).toContainText("Mitochondria");
      await snapshot(page, `${prefix}-quiz-bowl-question`);
      await page.locator(".arcadeQuizChoice").filter({ hasText: "Builds proteins" }).click();
      await expect(page.locator(".arcadeQuizChoice.wrong")).toHaveCount(1);
      await expect(page.locator(".arcadeQuizChoice.correct")).toHaveCount(1);
      await snapshot(page, `${prefix}-quiz-bowl-answered`);
      await page.getByRole("button", { name: "Back to Arcade" }).click();

      await openGame(page, "Word Match");
      await expect(page.getByRole("heading", { name: "Word Match", exact: true })).toBeVisible();
      await chooseDeck(page);
      await page.locator(".arcadeMatchChip").filter({ hasText: "Mitochondria" }).click();
      await page.locator(".arcadeMatchChip").filter({ hasText: "Releases energy" }).click();
      await expect(page.locator(".arcadeMatchChip.matched")).toHaveCount(1);
      await page.locator(".arcadeMatchChip").filter({ hasText: "Ribosome" }).click();
      await expect(page.locator(".arcadeMatchChip.selected")).toHaveCount(1);
      await snapshot(page, `${prefix}-word-match`);
    });

    test(`Recess multiplayer games ${viewportName} ${theme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openArcade(page, theme);

      for (const [title, name, ready] of [
        ["Imposter", "imposter", (frame) => frame.getByRole("heading", { name: "Imposter Who" })],
        ["Quiz Shooter", "quiz-shooter", (frame) => frame.getByRole("button", { name: "Host Game" })],
        ["Build A Beast", "build-a-beast", (frame) => frame.getByRole("button", { name: "Host Game" })],
      ]) {
        await openGame(page, title);
        const frame = page.frameLocator(".sameOriginMicroappFrame");
        await expect(ready(frame)).toBeVisible();
        await expect(frame.locator("html")).toHaveAttribute("data-forge-shell", "recess");
        await expect(frame.locator("html")).toHaveAttribute("data-forge-theme", theme);
        await settleFonts(frame.locator("html"));
        await snapshot(page, `${prefix}-${name}`);
        await page.getByRole("button", { name: "Back to Arcade" }).click();
        await expect(page.getByRole("heading", { name: "Arcade", exact: true })).toBeVisible();
      }
    });
  }
}

test("an embedded game follows the hub theme when it changes", async ({ page }) => {
  await openArcade(page, "light");
  await openGame(page, "Imposter");
  const root = page.frameLocator(".sameOriginMicroappFrame").locator("html");
  await expect(root).toHaveAttribute("data-forge-theme", "light");
  const lightGround = await root.locator("body").evaluate((body) => globalThis.getComputedStyle(body).backgroundColor);

  await page.locator(".rx-rail").getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(root).toHaveAttribute("data-forge-theme", "dark");
  const darkGround = await root.locator("body").evaluate((body) => globalThis.getComputedStyle(body).backgroundColor);
  expect(lightGround).toBe("rgb(255, 255, 255)");
  expect(darkGround).toBe("rgb(15, 15, 26)");
});

test("with shell=figma an embedded game is not marked for Recess", async ({ page }) => {
  await page.goto("/?dev-auth=1&workspace=arcade&shell=figma");
  await expect(page.getByRole("heading", { name: "ARCADE", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "IMPOSTER" }).click();
  const root = page.frameLocator(".sameOriginMicroappFrame").locator("html");
  await expect(root).toHaveAttribute("data-forge-preview", "figma");
  await expect(root).not.toHaveAttribute("data-forge-shell", /.+/);
  await expect(root).not.toHaveAttribute("data-forge-theme", /.+/);
});

test("Imposter plays a full round in the Recess surface", async ({ page }) => {
  await openArcade(page, "light");
  await openGame(page, "Imposter");
  const frame = page.frameLocator(".sameOriginMicroappFrame");

  await frame.locator("#word").fill("Orbit");
  await frame.getByRole("button", { name: "Next" }).click();
  for (const name of ["Asha", "Ben", "Chen"]) {
    await frame.locator("#playerName").fill(name);
    await frame.getByRole("button", { name: "Add Player" }).click();
  }
  await expect(frame.locator(".playerTag")).toHaveCount(3);
  await frame.getByRole("button", { name: "Start Game" }).click();
  for (let turn = 0; turn < 3; turn += 1) {
    await expect(frame.locator("#holdBtn")).toBeVisible();
    await frame.getByRole("button", { name: "Next Player" }).click();
  }
  await frame.getByRole("button", { name: "Go to Voting" }).click();
  await expect(frame.locator(".voteBox")).toHaveCount(3);
  for (let vote = 0; vote < 3; vote += 1) {
    await frame.locator(".voteBox").first().click();
  }
  await expect(frame.locator("#resultText")).toContainText(/imposter/i);
});
