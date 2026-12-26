import { createHmac, timingSafeEqual } from "crypto";
import { pool } from "@/db";

function digest(value: string) {
  const secret = process.env.AUTH_SECRET?.trim() || (process.env.NODE_ENV !== "production" ? "localbrico-development-only-secret" : "");
  if (!secret) throw new Error("Security configuration missing");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export const resetCodeHash = (userId: string, code: string) => digest(JSON.stringify(["reset-code", userId, code]));
export function matchesHash(a: string, b: string) {
  return /^[a-f0-9]{64}$/.test(a) && /^[a-f0-9]{64}$/.test(b) &&
    timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

export async function rateAllowed(request: Request, action: string, limit: number, seconds: number, subject = "", globalSubject = false) {
  const ip = (request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const key = digest(JSON.stringify(["rate", action, globalSubject ? "" : ip, subject]));
  const result = await pool.query(
    `INSERT INTO security_rate_limits(key,count,expires_at) VALUES($1,1,now()+$2*interval '1 second')
     ON CONFLICT(key) DO UPDATE SET count=CASE WHEN security_rate_limits.expires_at<=now() THEN 1 ELSE security_rate_limits.count+1 END,
       expires_at=CASE WHEN security_rate_limits.expires_at<=now() THEN EXCLUDED.expires_at ELSE security_rate_limits.expires_at END
     RETURNING count`, [key, seconds]);
  if (Math.random() < 0.01) {
    await pool.query("DELETE FROM security_rate_limits WHERE expires_at < now() - interval '1 day'").catch(() => {});
  }
  return Number(result.rows[0].count) <= limit;
}
