// Hub persistence and HTTP routes remain JavaScript while their public contracts are exercised by integration tests.
// @ts-expect-error JavaScript module has no declaration file yet.
import { startHubApiServer } from "../../hub/server.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { platformServerPort } from "./config.js";
// @ts-expect-error JavaScript repository is exercised directly by Node integration tests.
import { RealtimeRoomStore, createRealtimePool } from "./realtime-room-store.js";

// @ts-expect-error JavaScript micro-app service.
import { crosswordService } from "../../crossword/server.js";

const port = platformServerPort();
const staticRoot = process.env.HUB_STATIC_ROOT
  ? path.resolve(process.env.HUB_STATIC_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../hub/dist");

const realtimeRooms = process.env.DATABASE_URL ? new RealtimeRoomStore(createRealtimePool(process.env.DATABASE_URL)) : null;
await realtimeRooms?.migrate();
await startHubApiServer({ port, staticRoot, crossword: realtimeRooms && crosswordService(realtimeRooms.pool) });
const cleanupTimer = realtimeRooms ? setInterval(() => { void realtimeRooms.cleanup(); }, 60_000) : null;
cleanupTimer?.unref();
