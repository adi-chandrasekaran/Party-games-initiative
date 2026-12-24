import test from "node:test";
import assert from "node:assert/strict";
import { buildPuzzle } from "../../apps/crossword/puzzle.js";
import { createRound, act, view } from "../../apps/crossword/round.js";

const words = "CAT : A pet\nART : Creative work\nTEA : A drink";
const host = { id: "h", name: "Host" };
const first = { id: "a", name: "A" };
const second = { id: "b", name: "B" };

test("every term gets a numbered clue and shared cells agree", () => {
  const puzzle = buildPuzzle(words + "\nICE CREAM : Cold dessert");
  assert.equal(puzzle.clues.length, 4);
  assert.ok(puzzle.cells.length < 17);
  for (const clue of puzzle.clues) {
    assert.ok(clue.number > 0);
    assert.equal(clue.cells.map(index => puzzle.cells[index].letter).join(""), clue.answer);
  }
  assert.throws(() => buildPuzzle("CAT : A pet\ncat : Duplicate"), /Duplicate/);
  assert.throws(() => buildPuzzle("A term without a clue"), /Line 1/);
});

test("only the host controls the clock and the live sheet has no answers or scores", () => {
  const round = createRound(host, words, 60);
  act(round, first, { action: "join" }, 100);
  act(round, second, { action: "join" }, 100);
  assert.throws(() => act(round, first, { action: "start" }, 100), /host/);
  act(round, host, { action: "start" }, 100);
  const letters = round.puzzle.cells.map(cell => cell.letter).join("");
  act(round, first, { action: "finish", letters }, 200);
  assert.throws(() => act(round, first, { action: "finish", letters }, 300), /finished/);
  assert.throws(() => act(round, second, { action: "end" }, 300), /host/);
  assert.throws(() => view(round, { id: "outsider" }, 300), /Join/);
  for (const player of [host, second]) {
    const snapshot = view(round, player, 300);
    assert.doesNotMatch(JSON.stringify(snapshot), /answer|letter|score|correct/);
    assert.equal(snapshot.players[0].finished, true);
    assert.equal(snapshot.players[0].elapsed, undefined);
  }
  act(round, second, { action: "finish", letters }, 400);
  assert.equal(view(round, host, 400).results[0].name, "A");
});

test("accuracy wins before speed and a timeout scores the last saved entries", () => {
  const round = createRound(host, words, 30);
  act(round, first, { action: "join" }, 0);
  act(round, second, { action: "join" }, 0);
  act(round, host, { action: "start" }, 10);
  const letters = round.puzzle.cells.map(cell => cell.letter).join("");
  act(round, first, { action: "finish", letters: " ".repeat(letters.length) }, 20);
  act(round, second, { action: "save", letters }, 100);
  assert.equal(view(round, second, 101).draft, letters);
  assert.throws(() => act(round, second, { action: "finish", letters }, 30010), /over/);
  const results = view(round, first, 35000).results;
  assert.equal(results[0].name, "B");
  assert.equal(results[0].elapsed, 30000);
  assert.equal(results[0].correct, letters.length);
});
