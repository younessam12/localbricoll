import dotenv from "dotenv";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

dotenv.config({ path: ".env.local", quiet: true });
const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");
const pool = new Pool({ connectionString, connectionTimeoutMillis: 10_000, statement_timeout: 20_000 });
try {
  const sql = await readFile(path.join(import.meta.dirname, "migrations", "0002_identity_private_storage.sql"), "utf8");
  await pool.query(sql);
  console.log("Identity verification migration applied.");
} catch (error) {
  const message = String(error?.message ?? error).split("\n")[0].replace(connectionString, "[database URL redacted]");
  console.error(`Identity migration failed: ${message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
