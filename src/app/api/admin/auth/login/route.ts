import { NextResponse } from "next/server";
import { setAdminSession, verifyAdminCredentials } from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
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
    console.error(err);
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
