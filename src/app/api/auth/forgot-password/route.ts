import { randomInt } from "crypto";
import { after, NextResponse } from "next/server";
import { pool } from "@/db";
import { rateAllowed, resetCodeHash } from "@/lib/security";
import { sendResetCodeEmail } from "@/lib/mail";

const message = "Si cet e-mail existe, vous recevrez un lien de réinitialisation.";
export const maxDuration = 60;
export async function POST(request: Request) {
  let email = "";
  try {
    const body = await request.json();
    email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch { /* Return the same response for malformed requests. */ }
  try {
    const ipAllowed = await rateAllowed(request, "forgot-ip", 10, 900);
    const emailAllowed = await rateAllowed(request, "forgot-email", 3, 900, email.slice(0, 160), true);
    if (ipAllowed && emailAllowed && email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      after(async () => {
        try {
          const user = await pool.query("SELECT id FROM users WHERE email=$1 AND account_status <> 'banned' AND is_blocked=false", [email]);
          if (!user.rows[0]) return;
          const id = user.rows[0].id;
          const code = String(randomInt(100000, 1000000));
          await pool.query(
            `INSERT INTO password_reset_codes(user_id,code_hash,expires_at,attempts,used_at)
             VALUES($1,$2,now()+interval '10 minutes',0,NULL)
             ON CONFLICT(user_id) DO UPDATE SET code_hash=EXCLUDED.code_hash,expires_at=EXCLUDED.expires_at,attempts=0,used_at=NULL`,
            [id, resetCodeHash(id, code)]
          );
          await sendResetCodeEmail(email, code);
        } catch { console.error("Password reset delivery failed"); }
      });
    }
  } catch { console.error("Password reset request failed"); }
  return NextResponse.json({ ok: true, message });
}
