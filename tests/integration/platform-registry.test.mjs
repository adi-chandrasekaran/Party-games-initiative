import test from "node:test";
import assert from "node:assert/strict";
import { listPlatformGames } from "@forge/app-registry";
import { getPublicGames } from "../../apps/hub/platform-data.js";

test("hub platform game records resolve their current launcher routes through the registry", () => {
  const registryGames = listPlatformGames();
  assert.ok(registryGames.length > 0);
  const persistedGame = { ...registryGames[0], route: "http://incorrect.example.test", isPublic: true, status: "active" };
  const [game] = getPublicGames({ gameConfigs: [persistedGame] });

  assert.equal(game.id, registryGames[0].id);
  assert.equal(game.route, registryGames[0].route);
  assert.notEqual(game.route, "http://incorrect.example.test");
});

test("previously saved game settings cannot restore a retired launcher", async () => {
  const { activePlatformData } = await import("../../apps/hub/platform-data.js");
  const data = activePlatformData({
    users: [{ id: "teacher", role: "teacher", hostGameIds: ["quiz-shooter", "imposter"] }],
    gameConfigs: [
      { id: "quiz-shooter", status: "active" },
      { id: "build-a-beast", status: "active" },
      { id: "imposter", status: "hidden", isPublic: false },
    ],
  });
  assert.deepEqual(data.users[0].hostGameIds, ["imposter"]);
  assert.equal(data.gameConfigs.find(game => game.id === "imposter").status, "hidden");
  assert.ok(data.gameConfigs.every(game => listPlatformGames().some(active => active.id === game.id)));
});
