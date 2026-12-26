import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { logActivity } from "@/lib/site-config";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const admin = await getAdminSession();
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { id } = await params;

    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const target = rows[0];
    if (!target) return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });

    const body = await req.json();
    const action = String(body.action ?? "");

    if (action === "block") {
      await db.update(users).set({ isBlocked: true }).where(eq(users.id, id));
    } else if (action === "unblock") {
      await db.update(users).set({ isBlocked: false }).where(eq(users.id, id));
    } else if (action === "flag") {
      await db.update(users).set({ fraudFlag: true }).where(eq(users.id, id));
    } else if (action === "unflag") {
      await db.update(users).set({ fraudFlag: false }).where(eq(users.id, id));
    } else if (action === "verify") {
      await db
        .update(users)
        .set({
          verificationStatus: "verified",
          verificationRejectionReason: null,
          verifiedAt: new Date(),
        })
        .where(eq(users.id, id));
      await logActivity({
        eventType: "badge_granted",
        userId: target.id,
        userName: target.name,
        userEmail: target.email,
        meta: `Owner granted green verified badge`,
      });
    } else if (action === "unverify") {
      await db
        .update(users)
        .set({
          verificationStatus: "unverified",
          verifiedAt: null,
        })
        .where(eq(users.id, id));
      await logActivity({
        eventType: "badge_revoked",
        userId: target.id,
        userName: target.name,
        userEmail: target.email,
        meta: `Owner revoked verified badge`,
      });
    } else {
      return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "فشل الإجراء" }, { status: 500 });
  }
}
