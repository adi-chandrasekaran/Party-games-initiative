import { buildPuzzle } from "./puzzle.js";

export function createRound(host, text, duration) {
  if (!Number.isInteger(duration) || duration < 0 || duration > 7200) {
    throw new Error("Set a timer of up to two hours.");
  }
  return { hostId: host.id, hostName: host.name, duration, puzzle: buildPuzzle(text), players: [], start: null, end: null };
}

function deadline(round) {
  return round.start !== null && round.duration ? round.start + round.duration * 1000 : null;
}

function ending(round, now) {
  const limit = deadline(round);
  return round.end ?? (limit !== null && now >= limit ? limit : null);
}

export function act(round, user, { action, letters }, now) {
  const host = user.id === round.hostId;
  const player = round.players.find(p => p.id === user.id);
  if (action === "join" && (player || host)) return;
  if (ending(round, now) !== null) throw new Error("This round is over.");
  if (action === "join") {
    if (round.start !== null) throw new Error("The game has already started.");
    if (round.players.length >= 100) throw new Error("This room is full.");
    round.players.push({ id: user.id, name: user.name, draft: "", finished: null });
    return;
  }
  if (action === "start" || action === "end") {
    if (!host) throw new Error("Only the host can control this round.");
    if (action === "start") {
      if (round.start !== null || !round.players.length) throw new Error("Wait for players before starting.");
      round.start = now;
    } else {
      if (round.start === null) throw new Error("Start the game first.");
      round.end = now;
    }
    return;
  }
  if (!player || round.start === null) throw new Error("Join as a player and wait for the start.");
  if (player.finished !== null) throw new Error("You have already finished.");
  if (!["save", "finish"].includes(action) || typeof letters !== "string" ||
      letters.length !== round.puzzle.cells.length || !/^[A-Z0-9 ]+$/.test(letters)) {
    throw new Error("Invalid puzzle entry.");
  }
  player.draft = letters;
  if (action === "finish") {
    player.finished = now;
    if (round.players.every(p => p.finished !== null)) round.end = now;
  }
}

export function view(round, user, now) {
  const host = user.id === round.hostId;
  const player = round.players.find(p => p.id === user.id);
  if (!host && !player) throw new Error("Join this room first.");
  const end = ending(round, now);
  const state = {
    host, hostName: round.hostName, duration: round.duration, started: round.start !== null,
    ended: end !== null, elapsed: round.start === null ? 0 : (end ?? now) - round.start,
    players: [...round.players].sort((a, b) => (a.finished ?? Infinity) - (b.finished ?? Infinity))
      .map(p => ({ name: p.name, finished: p.finished !== null })),
    finished: Boolean(player && player.finished !== null),
    draft: player?.draft,
  };
  if (end !== null) {
    state.results = round.players.map(p => ({
      name: p.name, correct: round.puzzle.cells.filter((cell, i) => p.draft[i] === cell.letter).length,
      elapsed: (p.finished ?? end) - round.start, submitted: p.finished !== null,
    })).sort((a, b) => b.correct - a.correct || a.elapsed - b.elapsed);
    state.total = round.puzzle.cells.length;
  } else if (player && round.start !== null) {
    state.grid = {
      width: round.puzzle.width, height: round.puzzle.height,
      cells: round.puzzle.cells.map(({ x, y, number }) => ({ x, y, number })),
      clues: round.puzzle.clues.map(({ definition, direction, number, cells }) => ({ definition, direction, number, cells })),
    };
  }
  return state;
}
