import { randomInt } from "crypto";
import { after, NextResponse } from "next/server";
import { pool } from "@/db";
import { rateAllowed, resetCodeHash } from "@/lib/security";
import { sendResetCodeEmail } from "@/lib/mail";

export const maxDuration = 60;
export async function POST(request: Request) {
  let email = "";
  try {
    const body = await request.json();
    email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch { /* Invalid body: email stays empty and is rejected below. */ }

  if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }

  try {
    const ipAllowed = await rateAllowed(request, "forgot-ip", 10, 900);
    const emailAllowed = await rateAllowed(request, "forgot-email", 3, 900, email.slice(0, 160), true);
    if (!ipAllowed || !emailAllowed) {
      return NextResponse.json({ ok: false, error: "too_many_requests" }, { status: 429 });
    }

    const user = await pool.query(
      "SELECT id FROM users WHERE email=$1 AND account_status <> 'banned' AND is_blocked=false",
      [email]
    );
    if (!user.rows[0]) {
      return NextResponse.json({ ok: false, error: "email_not_found" }, { status: 404 });
    }

    const id = user.rows[0].id;
    after(async () => {
      try {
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

    return NextResponse.json({ ok: true });
  } catch {
    console.error("Password reset request failed");
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}