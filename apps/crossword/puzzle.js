const key = (x, y) => x + "," + y;
const directions = [[1, 0], [0, 1]];

export function buildPuzzle(text) {
  if (typeof text !== "string" || text.length > 16000) throw new Error("Use up to 16,000 characters.");
  const seen = new Set();
  const words = text.split(/\r?\n/).flatMap((line, index) => {
    if (!line.trim()) return [];
    const separator = line.indexOf(":");
    const term = line.slice(0, separator).trim();
    const definition = line.slice(separator + 1).trim();
    const answer = term.normalize("NFKC").toUpperCase().replace(/[\s'’.-]/g, "");
    if (separator < 0 || !definition || definition.length > 400 || !/^[A-Z0-9]{2,24}$/.test(answer)) {
      throw new Error("Line " + (index + 1) + " needs a term of 2–24 letters or digits and a definition of up to 400 characters.");
    }
    if (seen.has(answer)) throw new Error("Duplicate term: " + term);
    seen.add(answer);
    return [{ answer, definition }];
  });
  if (words.length < 2 || words.length > 40) throw new Error("Add 2–40 terms, one per line.");
  words.sort((a, b) => b.answer.length - a.answer.length);
  const cells = new Map();
  const clues = [];
  let right = 0;
  let bottom = 0;

  function place(word, x, y, axis) {
    const [dx, dy] = directions[axis];
    const positions = [];
    for (let i = 0; i < word.answer.length; i++) {
      const px = x + i * dx;
      const py = y + i * dy;
      const id = key(px, py);
      const cell = cells.get(id) || { x: px, y: py, letter: word.answer[i], axes: [] };
      cell.axes.push(axis);
      cells.set(id, cell);
      positions.push(id);
      right = Math.max(right, px);
      bottom = Math.max(bottom, py);
    }
    clues.push({ ...word, axis, positions });
  }

  function candidate(word, x, y, axis) {
    const [dx, dy] = directions[axis];
    const len = word.answer.length;
    if (cells.has(key(x - dx, y - dy)) || cells.has(key(x + len * dx, y + len * dy))) return;
    let crossings = 0;
    for (let i = 0; i < len; i++) {
      const px = x + i * dx;
      const py = y + i * dy;
      const cell = cells.get(key(px, py));
      if (cell) {
        if (cell.letter !== word.answer[i] || cell.axes.includes(axis)) return;
        crossings++;
      } else if (cells.has(key(px + dy, py + dx)) || cells.has(key(px - dy, py - dx))) return;
    }
    const score = crossings * 100 - Math.abs(x + dx * len / 2) - Math.abs(y + dy * len / 2);
    return { x, y, axis, score };
  }

  place(words.shift(), 0, 0, 0);
  while (words.length) {
    let placed = false;
    for (const word of words) {
      let best;
      for (const cell of cells.values()) {
        if (cell.axes.length !== 1) continue;
        const axis = 1 - cell.axes[0];
        for (let i = 0; i < word.answer.length; i++) {
          if (word.answer[i] !== cell.letter) continue;
          const option = candidate(word, cell.x - i * (1 - axis), cell.y - i * axis, axis);
          if (option && (!best || option.score > best.score)) best = option;
        }
      }
      if (best) {
        place(word, best.x, best.y, best.axis);
        words.splice(words.indexOf(word), 1);
        placed = true;
        break;
      }
    }
    // Keep isolated terms playable in their own row when they share no usable crossing.
    if (!placed) place(words.shift(), 0, bottom + 2, 0);
  }
  const sorted = [...cells.values()].sort((a, b) => a.y - b.y || a.x - b.x);
  const left = Math.min(...sorted.map(cell => cell.x));
  const top = sorted[0].y;
  const indices = new Map(sorted.map((cell, i) => [key(cell.x, cell.y), i]));
  const starts = new Set(clues.map(clue => clue.positions[0]));
  let number = 0;
  const grid = sorted.map(({ x, y, letter }) => ({
    x: x - left, y: y - top, letter, number: starts.has(key(x, y)) ? ++number : null,
  }));
  return {
    width: right - left + 1, height: bottom - top + 1, cells: grid,
    clues: clues.map(({ positions, axis, ...word }) => ({
      ...word, direction: axis ? "Down" : "Across",
      number: grid[indices.get(positions[0])].number, cells: positions.map(id => indices.get(id)),
    })).sort((a, b) => a.number - b.number),
  };
}
