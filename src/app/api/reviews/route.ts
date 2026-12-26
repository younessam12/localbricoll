import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings, reviews } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { recalcOwner } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });

    const body = await req.json();
    const bookingId = String(body.bookingId ?? "");
    const rating = Number(body.rating);
    const comment = String(body.comment ?? "").trim();
    if (!bookingId || rating < 1 || rating > 5) return NextResponse.json({ error: "التقييم غير صالح" }, { status: 400 });
    if (comment.length < 3) return NextResponse.json({ error: "أضف تعليقاً ولو قصيراً" }, { status: 400 });

    const bRows = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
    const booking = bRows[0];
    if (!booking) return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });
    if (booking.renterId !== user.id) return NextResponse.json({ error: "غير مسموح" }, { status: 403 });
    if (booking.status !== "completed") return NextResponse.json({ error: "يمكن التقييم بعد إتمام الكراء فقط" }, { status: 409 });

    const existing = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.bookingId, bookingId)).limit(1);
    if (existing[0]) return NextResponse.json({ error: "قمت بتقييم هذا الحجز من قبل" }, { status: 409 });

    await db.insert(reviews).values({
      bookingId,
      equipmentId: booking.equipmentId,
      renterId: user.id,
      ownerId: booking.ownerId,
      rating,
      comment,
    });
    await recalcOwner(booking.ownerId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر إرسال التقييم" }, { status: 500 });
  }
}
