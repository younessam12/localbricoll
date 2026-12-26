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
  for (const file of ["0002_identity_private_storage.sql", "0003_identity_ai_results.sql", "0004_owner_admin.sql", "0005_reports_bans_appeals.sql", "0006_social_chat_notifications.sql", "0007_user_language.sql", "0008_security.sql", "0009_identity_document_types.sql", "0010_subscriptions.sql", "0011_subscription_receipts.sql"]) {
    const sql = await readFile(path.join(import.meta.dirname, "migrations", file), "utf8");
    await pool.query(sql);
  }
  console.log("Database migrations applied.");
} catch (error) {
  const underlying = error instanceof AggregateError ? error.errors.map((item) => `${item?.code ?? ""} ${item?.message ?? item}`).join("; ") : `${error?.code ?? ""} ${error?.message ?? error}`;
  const message = String(underlying).split("\n")[0].replaceAll(connectionString, "[database URL redacted]").replace(/(password|pass)=([^&\s]+)/gi, "$1=[redacted]");
  console.error(`Identity migration failed: ${message || "database connection failed without details"}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}