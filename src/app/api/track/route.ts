import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/site-config";
import { rateAllowed } from "@/lib/security";

export async function POST(req: Request) {
  try {
    if (!await rateAllowed(req, "track", 120, 3600)) return NextResponse.json({ ok: true });
    const body = await req.json().catch(() => ({}));
    const path = String(body.path ?? "/").split(/[?#]/)[0].slice(0, 240);

    // Do not log secret admin console visits as normal visitor traffic
    if (path.startsWith("/admin-access")) {
      return NextResponse.json({ ok: true });
    }

    const [user, h] = await Promise.all([getCurrentUser(), headers()]);
    const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
    const realIp = h.get("x-real-ip")?.trim();
    const ip = forwarded || realIp || "local";
    const ua = (h.get("user-agent") || "").slice(0, 250);

    if (user) {
      await db.update(users).set({ lastSeenAt: new Date() }).where(eq(users.id, user.id));
    }

    await logActivity({
      eventType: "visit",
      path,
      userId: user?.id ?? null,
      userName: user?.name ?? "Guest Visitor",
      userEmail: user?.email ?? null,
      ip,
      userAgent: ua,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
