import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings, payments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

const ALLOWED: Record<string, { from: string[]; next: string; payment: string }> = {
  confirm: { from: ["pending"], next: "confirmed", payment: "held" },
  start: { from: ["confirmed"], next: "active", payment: "held" },
  complete: { from: ["confirmed", "active"], next: "completed", payment: "paid" },
  decline: { from: ["pending"], next: "declined", payment: "refunded" },
  cancel: { from: ["pending", "confirmed"], next: "cancelled", payment: "refunded" },
};

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const { id } = await params;
    const body = await req.json();
    const action = String(body.action ?? "");
    const rule = ALLOWED[action];
    if (!rule) return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });

    const rows = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    const booking = rows[0];
    if (!booking) return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });

    const isOwner = booking.ownerId === user.id || user.isAdmin;
    const isRenter = booking.renterId === user.id;
    if (!isOwner && !(action === "cancel" && isRenter)) {
      return NextResponse.json({ error: "غير مسموح" }, { status: 403 });
    }
    if (!rule.from.includes(booking.status)) {
      return NextResponse.json({ error: "لا يمكن تنفيذ هذا الإجراء في الحالة الحالية" }, { status: 409 });
    }

    const finalized = rule.next === "completed" || rule.next === "confirmed" || rule.next === "active";
    const payoutValue = finalized ? booking.payout || booking.subtotal - booking.commission : 0;

    await db
      .update(bookings)
      .set({
        status: rule.next,
        payout: payoutValue,
        commission: rule.next === "cancelled" || rule.next === "declined" ? 0 : booking.commission,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id));

    const payRows = await db.select().from(payments).where(eq(payments.bookingId, id)).limit(1);
    if (payRows[0]) {
      await db
        .update(payments)
        .set({
          status: rule.payment as "held" | "paid" | "refunded",
          payout: rule.payment === "refunded" ? 0 : payoutValue,
          commission: rule.payment === "refunded" ? 0 : booking.commission,
          paidAt: rule.next === "completed" ? new Date() : payRows[0].paidAt,
        })
        .where(eq(payments.bookingId, id));
    }

    return NextResponse.json({ ok: true, status: rule.next });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر تحديث الحجز" }, { status: 500 });
  }
}
