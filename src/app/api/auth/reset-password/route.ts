import { NextResponse } from "next/server";
import { pool } from "@/db";
import { hashPassword } from "@/lib/auth";
import { matchesHash, rateAllowed, resetCodeHash } from "@/lib/security";

export async function POST(request: Request) {
  const invalid = () => NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
  let body: { email?: unknown; code?: unknown; password?: unknown };
  try { body = await request.json(); } catch { return invalid(); }
  if (!body || typeof body.email !== "string" || typeof body.code !== "string" || typeof body.password !== "string") return invalid();
  const email = body.email.trim().toLowerCase(), code = body.code.trim(), password = body.password;
  if (email.length > 160 || !/^\d{6}$/.test(code) || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return invalid();
  let client;
  try {
    if (!await rateAllowed(request, "reset-ip", 30, 900)) return invalid();
    client = await pool.connect();
    await client.query("BEGIN");
    const result = await client.query(
      `SELECT c.user_id,c.code_hash,c.attempts FROM password_reset_codes c JOIN users u ON u.id=c.user_id
       WHERE u.email=$1 AND u.account_status <> 'banned' AND u.is_blocked=false
       AND c.used_at IS NULL AND c.expires_at>now() AND c.attempts<5 FOR UPDATE OF c`, [email]
    );
    const row = result.rows[0];
    if (!row) { await client.query("ROLLBACK"); return invalid(); }
    if (!matchesHash(row.code_hash, resetCodeHash(row.user_id, code))) {
      await client.query("UPDATE password_reset_codes SET attempts=attempts+1 WHERE user_id=$1", [row.user_id]);
      await client.query("COMMIT"); return invalid();
    }
    const hash = await hashPassword(password);
    await client.query("UPDATE users SET password_hash=$1,password_changed_at=now() WHERE id=$2", [hash, row.user_id]);
    await client.query("UPDATE password_reset_codes SET used_at=now() WHERE user_id=$1", [row.user_id]);
    await client.query("COMMIT");
    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  } catch {
    if (client) await client.query("ROLLBACK").catch(() => {});
    console.error("Password reset failed");
    return NextResponse.json({ error: "Unable to reset password." }, { status: 503 });
  } finally { client?.release(); }
}
