import { NextResponse } from "next/server";
import { setAdminSession, verifyAdminCredentials } from "@/lib/admin-auth";
import { rateAllowed } from "@/lib/security";

export async function POST(req: Request) {
  try {
    if (!await rateAllowed(req, "admin-login", 10, 900)) return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const config = await verifyAdminCredentials(email, password);
    if (!config) {
      return NextResponse.json(
        { error: "Access denied. Invalid owner credentials." },
        { status: 401 }
      );
    }

    await setAdminSession(config.email, config.sessionVersion);
    return NextResponse.json({ ok: true, email: config.email });
  } catch (err) {
    console.error("Admin authentication failed");
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
