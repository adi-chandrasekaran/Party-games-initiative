import assert from "node:assert/strict";
import test from "node:test";
import { createRealtimePool, RealtimeRoomStore } from "../../apps/platform-server/src/realtime-room-store.js";
import { crosswordService } from "../../apps/crossword/server.js";
import { createHubApiServer } from "../../apps/hub/server.js";

test("anonymous clients cannot request the room API", async () => {
  const server = createHubApiServer({ crossword: () => assert.fail("Anonymous room access") });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  try {
    const response = await globalThis.fetch("http://127.0.0.1:" + server.address().port + "/api/crossword", { method: "POST" });
    assert.equal(response.status, 401);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test("two platform instances serialize concurrent joins and keep each player's entries private", async () => {
  const pool = createRealtimePool(process.env.DATABASE_URL);
  const otherPool = createRealtimePool(process.env.DATABASE_URL);
  const store = new RealtimeRoomStore(pool);
  const service = crosswordService(pool);
  const remote = crosswordService(otherPool);
  const host = { id: "host", name: "Host" };
  const a = { id: "a", name: "A" };
  const b = { id: "b", name: "B" };
  let code;
  try {
    await store.migrate();
    ({ code } = await service(host, { action: "create", text: "STAR : A light\nRING : A circle", duration: 60 }));
    const join = { code, action: "join" };
    await Promise.all([service(a, join), remote(b, join), remote(a, join)]);
    const lobby = await service(host, { code, action: "start" });
    assert.equal(lobby.players.length, 2);
    await assert.rejects(remote(a, { code, action: "end" }), /host/);
    const status = { code, action: "status" };
    const board = await remote(a, status);
    assert.ok(board.grid.cells.length);
    assert.equal(board.grid.clues[0].answer, undefined);
    assert.equal(board.grid.cells[0].letter, undefined);
    const letters = "A".repeat(board.grid.cells.length);
    await service(a, { code, action: "save", letters });
    assert.equal((await remote(a, status)).draft, letters);
    assert.equal((await remote(b, status)).draft, "");
    assert.equal((await remote(host, status)).draft, undefined);
    await pool.query("UPDATE realtime_rooms SET payload = jsonb_set(payload, '{start}', to_jsonb($2::bigint)) WHERE room_id = $1 AND game_id = 'crossword'", [code, Date.now() - 61000]);
    await assert.rejects(service(host, { code, action: "end" }), /over/);
    const results = (await remote(a, status)).results;
    assert.equal(results.length, 2);
    assert.equal(results[0].elapsed, 60000);
    assert.equal(results[0].correct, 1);
    await store.delete("crossword", code);
    await assert.rejects(remote(a, status), /expired/);
  } finally {
    await Promise.all([pool.end(), otherPool.end()]);
  }
});
