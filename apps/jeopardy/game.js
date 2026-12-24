export function parseBank(text) {
  const categories = new Map();
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const [category, question, answer, extra] = line.split("|").map(value => value.trim());
    if (!category || !question || !answer || extra !== undefined || category.length > 40) {
      throw new Error("Line " + (index + 1) + " needs a category (up to 40 characters), question and answer separated by |.");
    }
    if (!categories.has(category)) categories.set(category, []);
    categories.get(category).push({ question, answer });
  });
  if (categories.size !== 5 || [...categories.values()].some(clues => clues.length !== 5)) {
    throw new Error("Use exactly five categories with five questions each.");
  }
  return [...categories].map(([title, clues]) => ({ title, clues }));
}

export function start(text, teams) {
  const categories = parseBank(text);
  const roster = teams.map(({ name, names }) => {
    const players = names.split(/[,\n]/).map(value => value.trim()).filter(Boolean);
    if (!name.trim() || !players.length) throw new Error("Give each team a name and at least one participant.");
    return { name: name.trim(), players, score: 0 };
  });
  if (new Set(roster.map(team => team.name.toLowerCase())).size !== roster.length) {
    throw new Error("Use a different name for each team.");
  }
  return { categories, teams: roster, used: [], turn: 0 };
}

function speaker(team, random) {
  return team.players[Math.floor(random() * team.players.length)];
}

export function choose(game, category, level, random = Math.random) {
  const key = category + "-" + level;
  if (game.used.includes(key)) throw new Error("This tile has been used.");
  return {
    ...game.categories[category].clues[level], key, category, points: (level + 1) * 100,
    team: game.turn, speaker: speaker(game.teams[game.turn], random), attempts: 1,
  };
}

export function pass(game, card) {
  if (card.attempts === game.teams.length) return null;
  const team = (card.team + 1) % game.teams.length;
  return { ...card, team, speaker: speaker(game.teams[team], Math.random), attempts: card.attempts + 1 };
}

export function resolve(game, card, outcome) {
  if (game.used.includes(card.key)) return game;
  const delta = { correct: card.points, wrong: -card.points, skip: 0 }[outcome];
  return {
    ...game, used: [...game.used, card.key], turn: (card.team + 1) % game.teams.length,
    teams: game.teams.map((team, i) => i === card.team ? { ...team, score: team.score + delta } : team),
  };
}

export function ranking(game) {
  const ordered = [...game.teams].sort((a, b) => b.score - a.score);
  return ordered.map(team => ({ ...team, place: ordered.findIndex(other => other.score === team.score) + 1 }));
}
