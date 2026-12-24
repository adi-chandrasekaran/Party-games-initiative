import { randomInt } from "node:crypto";
import { act, createRound, view } from "./round.js";

export function crosswordService(pool) {
  return async function handle(user, body) {
    if (!body || typeof body !== "object") throw new Error("Invalid request.");
    if (body.action === "create") {
      const round = createRound(user, body.text, body.duration);
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = String(randomInt(100000, 1000000));
        const { rowCount } = await pool.query(
          `INSERT INTO realtime_rooms (game_id, room_id, payload, expires_at)
           VALUES ('crossword', $1, $2, now() + interval '24 hours') ON CONFLICT DO NOTHING`,
          [code, round],
        );
        if (rowCount) return { code, ...view(round, user, Date.now()) };
      }
      throw new Error("Could not reserve a room. Try again.");
    }
    const code = body.code;
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) throw new Error("Enter a six-digit code.");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        `SELECT payload FROM realtime_rooms WHERE game_id = 'crossword' AND room_id = $1
         AND expires_at > now() FOR UPDATE`, [code],
      );
      if (!rows.length) throw new Error("Room not found or expired.");
      const round = rows[0].payload;
      const now = Date.now();
      if (body.action !== "status") {
        act(round, user, body, now);
        await client.query(
          `UPDATE realtime_rooms SET payload = $2, updated_at = now()
           WHERE game_id = 'crossword' AND room_id = $1`, [code, round],
        );
      }
      const snapshot = view(round, user, now);
      await client.query("COMMIT");
      return { code, ...snapshot };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  };
}
