import assert from "node:assert/strict";
import test from "node:test";

import {
  ADMIN_TABS,
  countLabel,
  formatRating,
  groupMembers,
  memberResponsibilities,
  ownerLine,
  playFigure,
  ratingPercent,
} from "../../apps/hub/src/recess/admin.js";

test("the owner dashboard keeps its five areas in the established order", () => {
  assert.deepEqual(ADMIN_TABS.map((tab) => tab.label), ["Stats", "Feedback", "Planning", "Members", "Permissions"]);
  assert.equal(new Set(ADMIN_TABS.map((tab) => tab.id)).size, ADMIN_TABS.length);
});

test("a rating is shown to one decimal place, and a missing one is named rather than shown as zero", () => {
  assert.equal(formatRating(4), "4.0 / 5");
  assert.equal(formatRating(3.25), "3.3 / 5");
  assert.equal(formatRating(0), "0.0 / 5");
  assert.equal(formatRating(null), "No ratings yet");
  assert.equal(formatRating(undefined), "No ratings yet");
  assert.equal(formatRating(Number.NaN), "No ratings yet");
});

test("the rating meter is a percentage of five stars and never leaves its track", () => {
  assert.equal(ratingPercent(5), 100);
  assert.equal(ratingPercent(2.5), 50);
  assert.equal(ratingPercent(0), 0);
  assert.equal(ratingPercent(null), 0);
  assert.equal(ratingPercent(7), 100);
  assert.equal(ratingPercent(-1), 0);
});

test("counts read naturally for zero, one, and many", () => {
  assert.equal(countLabel(0, "rating"), "0 ratings");
  assert.equal(countLabel(1, "rating"), "1 rating");
  assert.equal(countLabel(12, "play"), "12 plays");
  assert.equal(countLabel(undefined, "member"), "0 members");
});

test("play tiles show the registry title in title case, or the empty text when nothing has been played", () => {
  assert.deepEqual(playFigure({ id: "quiz-bowl", title: "QUIZ BOWL", count: 9 }, "No plays yet"), {
    value: "Quiz Bowl",
    detail: "9 plays",
    empty: false,
  });
  assert.deepEqual(playFigure({ id: "timer", title: "TIMER", count: 1 }, "No plays yet").detail, "1 play");
  assert.deepEqual(playFigure(null, "No plays yet"), { value: "No plays yet", detail: "", empty: true });
  assert.deepEqual(playFigure(undefined, "No apps yet"), { value: "No apps yet", detail: "", empty: true });
});

test("members fall into exactly one of three role groups, and unknown roles count as students", () => {
  const members = [
    { id: 1, role: "student" },
    { id: 2, role: "admin" },
    { id: 3, role: "teacher" },
    { id: 4, role: "owner" },
    { id: 5 },
  ];
  const groups = groupMembers(members);

  assert.deepEqual(groups.map((group) => group.title), ["Administrators", "Teachers", "Students"]);
  assert.deepEqual(groups.map((group) => group.members.map((member) => member.id)), [[2], [3], [1, 4, 5]]);
  assert.equal(groups.flatMap((group) => group.members).length, members.length);
});

test("role groups with no members are kept so the page can say so", () => {
  assert.deepEqual(groupMembers([]).map((group) => group.members.length), [0, 0, 0]);
  assert.deepEqual(groupMembers().map((group) => group.id), ["admins", "teachers", "students"]);
});

test("responsibilities list hosted games in title case and leave club and class names as written", () => {
  assert.equal(
    memberResponsibilities({ hostedApps: ["QUIZ BOWL", "TO-DO BOARD"], communitySpaces: ["AP Biology"] }),
    "In charge of: Quiz Bowl, To-Do Board, AP Biology",
  );
  assert.equal(memberResponsibilities({ hostedApps: [], communitySpaces: [] }), "Not in charge of a game, class, or club.");
  assert.equal(memberResponsibilities({}), "Not in charge of a game, class, or club.");
});

test("a space shows its owner and email, or that it is unassigned", () => {
  assert.equal(ownerLine({ ownerName: "Ms. Rao", ownerEmail: "rao@aischennai.org" }), "Ms. Rao · rao@aischennai.org");
  assert.equal(ownerLine({ ownerName: "Ms. Rao" }), "Ms. Rao");
  assert.equal(ownerLine({ ownerEmail: "rao@aischennai.org" }), "Unassigned · rao@aischennai.org");
  assert.equal(ownerLine({}), "Unassigned");
  assert.equal(ownerLine(), "Unassigned");
});
