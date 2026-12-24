import assert from "node:assert/strict";
import test from "node:test";

import { listLauncherCards } from "../../packages/app-registry/src/index.js";
import { formatAppTitle, groupArcadeApps, initialsFor, profileActivity } from "../../apps/hub/src/recess/launcher.js";
import { defaultThemeForSkin, resolveInitialTheme, resolveShellSkin } from "../../apps/hub/src/recess/shell-skin.js";

test("Recess is the default shell and Figma needs an explicit opt-in", () => {
  assert.equal(resolveShellSkin(""), "recess");
  assert.equal(resolveShellSkin("?workspace=arcade"), "recess");
  assert.equal(resolveShellSkin("?shell=figma"), "figma");
  assert.equal(resolveShellSkin("?dev-auth=1&shell=figma&workspace=planner"), "figma");
});

test("an unknown shell value cannot select an unsupported skin", () => {
  assert.equal(resolveShellSkin("?shell=classic"), "recess");
  assert.equal(resolveShellSkin("?shell="), "recess");
  assert.equal(resolveShellSkin("?shell=FIGMA"), "recess");
});

test("a stored theme wins over the skin default and junk values are ignored", () => {
  assert.equal(defaultThemeForSkin("recess"), "light");
  assert.equal(defaultThemeForSkin("figma"), "dark");
  assert.equal(resolveInitialTheme(null, "recess"), "light");
  assert.equal(resolveInitialTheme(null, "figma"), "dark");
  assert.equal(resolveInitialTheme("dark", "recess"), "dark");
  assert.equal(resolveInitialTheme("light", "figma"), "light");
  assert.equal(resolveInitialTheme("sepia", "recess"), "light");
});

test("registry titles are shown in title case, including hyphenated words", () => {
  assert.equal(formatAppTitle("IMPOSTER"), "Imposter");
  assert.equal(formatAppTitle("WORD MATCH"), "Word Match");
  assert.equal(formatAppTitle("TO-DO BOARD"), "To-Do Board");
  assert.equal(formatAppTitle("Quiz Bowl"), "Quiz Bowl");
  assert.equal(formatAppTitle(""), "");
  assert.equal(formatAppTitle(undefined), "");
});

test("every registered app keeps a non-empty launcher title after formatting", () => {
  for (const app of [...listLauncherCards("arcade"), ...listLauncherCards("planner")]) {
    const title = formatAppTitle(app.title);
    assert.ok(title.length > 0, app.id);
    assert.equal(title.toUpperCase(), app.title.toUpperCase(), app.id);
  }
});

test("the Arcade launcher lists all six games exactly once across its two groups", () => {
  const arcade = listLauncherCards("arcade");
  const groups = groupArcadeApps(arcade);

  assert.deepEqual(groups.map((group) => group.id), ["together", "solo"]);
  assert.deepEqual(groups[0].apps.map((app) => app.id), ["imposter", "crossword", "jeopardy"]);
  assert.deepEqual(groups[1].apps.map((app) => app.id), ["flashcards", "quiz-bowl", "word-match"]);
  assert.equal(groups.flatMap((group) => group.apps).length, arcade.length);
});

test("an Arcade group with no games is omitted rather than shown empty", () => {
  const onlySolo = groupArcadeApps([{ id: "flashcards", access: "authenticated-member" }]);
  assert.deepEqual(onlySolo.map((group) => group.id), ["solo"]);
  assert.deepEqual(groupArcadeApps([]), []);
  assert.deepEqual(groupArcadeApps(), []);
});

test("profile activity never invents numbers when the server reports none", () => {
  const empty = profileActivity({});
  assert.deepEqual(empty, [{ id: "recent", label: "Last played", value: "No games yet", empty: true }]);
  assert.deepEqual(profileActivity(), empty);

  const serialized = JSON.stringify(empty);
  for (const sample of ["31", "23", "5 days"]) {
    assert.equal(serialized.includes(sample), false, `sample value ${sample} must not appear`);
  }
});

test("profile activity shows what the server reports", () => {
  const tiles = profileActivity({
    recentGame: { title: "QUIZ BOWL" },
    mostPlayedGame: { title: "IMPOSTER", count: 3 },
  });
  assert.deepEqual(tiles, [
    { id: "recent", label: "Last played", value: "Quiz Bowl", empty: false },
    { id: "most-played", label: "Most played · 3 plays", value: "Imposter", empty: false },
  ]);

  const single = profileActivity({ recentGame: { title: "TIMER" }, mostPlayedGame: { title: "TIMER", count: 1 } });
  assert.equal(single[1].label, "Most played · 1 play");
});

test("profile activity includes counters only when the server supplies them, zero included", () => {
  const tiles = profileActivity({ gamesPlayed: 0, tasks_done: 4, studyStreak: "2 days" });
  assert.deepEqual(tiles.slice(1), [
    { id: "games-played", label: "Games played", value: "0", empty: false },
    { id: "tasks-done", label: "Tasks done", value: "4", empty: false },
    { id: "study-streak", label: "Study streak", value: "2 days", empty: false },
  ]);
});

test("row badges use two initials", () => {
  assert.equal(initialsFor("Debate Society"), "DS");
  assert.equal(initialsFor("Pre-Calculus"), "PC");
  assert.equal(initialsFor("AP Biology"), "AB");
  assert.equal(initialsFor("Robotics"), "RO");
  assert.equal(initialsFor(""), "");
});
