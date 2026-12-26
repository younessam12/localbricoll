import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import pg from "pg";

if (process.argv.includes("--vercel") && process.env.VERCEL !== "1") process.exit(0);
const require = createRequire(import.meta.url);
require("@next/env").loadEnvConfig(process.cwd(), false, { info() {}, error() {} });
if (!process.env.DATABASE_URL) {
  console.error("Security migration requires DATABASE_URL.");
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
let client;
try {
  client = await pool.connect();
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(481920746)");
  const migration = await readFile(fileURLToPath(new URL("./migrations/0008_security.sql", import.meta.url)), "utf8");
  await client.query(migration);
  await client.query("COMMIT");
  console.log("Security migration verified.");
} catch {
  if (client) await client.query("ROLLBACK").catch(() => {});
  console.error("Security migration failed. Check database connectivity and migration permissions.");
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}
