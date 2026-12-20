import "./load-env";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { adminSettings } from "./schema";

/** Idempotent admin bootstrap. This script never deletes or resets data. */
async function main() {
  const existing = await db
    .select({ id: adminSettings.id })
    .from(adminSettings)
    .where(eq(adminSettings.id, "owner"))
    .limit(1);
  if (existing[0]) {
    console.log("Admin account already initialized; no changes made.");
    return;
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD to initialize the admin account.");
  }

  await db.insert(adminSettings).values({
    id: "owner",
    email,
    passwordHash: await bcrypt.hash(password, 12),
    sessionVersion: 1,
  }).onConflictDoNothing();
  console.log("Admin account initialized; existing data was preserved.");
}

main().catch((error) => {
  console.error("Admin bootstrap failed:", error instanceof Error ? error.message : "unknown error");
  process.exitCode = 1;
});
