import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

async function migrateMarketingSettings() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const migration = await readFile(resolve(process.cwd(), "src/db/migrations/0001_admin_marketing_content.sql"), "utf8");
    await pool.query(migration);
    console.log("Marketing settings migration applied.");
  } catch (error) {
    const errorInfo = error && typeof error === "object" ? error : {};
    const details = [errorInfo.code, errorInfo.severity, errorInfo.message, errorInfo.detail].filter(Boolean).join(" — ");
    const message = details || "Unknown database error";
    const safeMessage = process.env.DATABASE_URL ? message.split(process.env.DATABASE_URL).join("[database URL redacted]") : message;
    console.error("Marketing settings migration failed:", safeMessage);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void migrateMarketingSettings();
