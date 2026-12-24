import test from "node:test";
import assert from "node:assert/strict";
import { parseBank, start, choose, pass, resolve, ranking } from "../../apps/jeopardy/game.js";

const bank = Array.from({ length: 25 }, (_, index) => "Topic " + Math.floor(index / 5) +
  " | Question " + index + " | Answer " + index).join("\n");
const teams = [{ name: "Blue", names: "Ira, Asha" }, { name: "Gold", names: "Lee" }, { name: "Red", names: "Kai" }];

test("the bank must have exactly five categories and five clues per category", () => {
  assert.equal(parseBank(bank)[4].clues[4].answer, "Answer 24");
  assert.throws(() => parseBank(bank + "\nTopic 1 | More | No"), /five/i);
  assert.throws(() => parseBank("Bad row"), /Line 1/);
  assert.throws(() => start(bank, [{ name: "Blue", names: "" }]), /participant/);
});

test("a pass chooses the next speaker, a miss costs points and a correct answer wins points", () => {
  const game = start(bank, teams);
  let card = choose(game, 0, 4, () => 0.99);
  assert.equal(card.speaker, "Asha");
  card = pass(game, card);
  assert.equal(card.speaker, "Lee");
  assert.equal(pass(game, pass(game, card)), null);
  const next = resolve(game, card, "wrong");
  assert.equal(next.teams[1].score, -500);
  assert.equal(next.turn, 2);
  assert.throws(() => choose(next, 0, 4), /used/);
  const won = resolve(next, choose(next, 2, 2), "correct");
  assert.equal(ranking(won)[0].score, 300);
  assert.equal(ranking(won)[0].name, "Red");
});

test("all 25 tiles are single use and ties share first place", () => {
  let game = start(bank, teams.slice(0, 2));
  for (let i = 0; i < 25; i++) {
    game = resolve(game, choose(game, i % 5, Math.floor(i / 5)), "skip");
  }
  assert.equal(game.used.length, 25);
  assert.equal(ranking(game)[1].place, 1);
});
