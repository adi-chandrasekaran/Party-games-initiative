import { Pool } from "pg";

let pool;

function databaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required for platform persistence.");
  return url;
}

function databasePool() {
  if (!pool) pool = new Pool({ connectionString: databaseUrl() });
  return pool;
}

export async function migratePostgresStore(defaultStore, storeId = "platform") {
  const client = await databasePool().connect();
  try {
    await client.query("BEGIN");
    const { rows: [schema] } = await client.query("SELECT to_regclass('platform_store') IS NOT NULL AS present");
    if (!schema.present) {
      // Concurrent first requests may try to create the same PostgreSQL row type.
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["forge-platform-store-schema"]);
      await client.query(`CREATE TABLE IF NOT EXISTS platform_store (id TEXT PRIMARY KEY, payload JSONB NOT NULL, version BIGINT NOT NULL DEFAULT 0, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
    }
    await client.query("INSERT INTO platform_store (id, payload) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING", [storeId, JSON.stringify(defaultStore)]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function readPostgresStore(defaultStore, storeId = "platform") {
  await migratePostgresStore(defaultStore, storeId);
  const { rows } = await databasePool().query("SELECT payload FROM platform_store WHERE id = $1", [storeId]);
  return rows[0].payload;
}

async function saveStore(connection, store, storeId) {
  const { rowCount } = await connection.query("UPDATE platform_store SET payload = $1::jsonb, version = version + 1, updated_at = now() WHERE id = $2", [JSON.stringify(store), storeId]);
  if (rowCount !== 1) throw new Error("Platform persistence row is missing.");
}

export async function writePostgresStore(store, storeId = "platform") {
  return saveStore(databasePool(), store, storeId);
}

export async function updatePostgresStore(defaultStore, mutate, storeId = "platform") {
  await migratePostgresStore(defaultStore, storeId);
  const client = await databasePool().connect();
  try {
    await client.query("BEGIN");
    const { rows: [row] } = await client.query("SELECT payload FROM platform_store WHERE id = $1 FOR UPDATE", [storeId]);
    if (!row) throw new Error("Platform persistence row is missing.");
    const result = mutate(row.payload);
    await saveStore(client, row.payload, storeId);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function closePostgresStore() {
  if (pool) await pool.end();
  pool = undefined;
}

export async function postgresStoreHealthcheck() {
  await databasePool().query("SELECT 1");
}
