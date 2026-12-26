import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings, disputes } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const body = await req.json();
    const bookingId = String(body.bookingId ?? "");
    const reason = String(body.reason ?? "").trim();
    const description = String(body.description ?? "").trim();
    if (!bookingId || !reason || description.length < 8) {
      return NextResponse.json({ error: "يرجى تعبئة سبب وتفاصيل النزاع" }, { status: 400 });
    }
    const bRows = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
    const booking = bRows[0];
    if (!booking) return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });
    if (booking.renterId !== user.id && booking.ownerId !== user.id) {
      return NextResponse.json({ error: "غير مسموح" }, { status: 403 });
    }
    const against = booking.renterId === user.id ? booking.ownerId : booking.renterId;
    await db.insert(disputes).values({ bookingId, openedById: user.id, againstId: against, reason, description });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر فتح النزاع" }, { status: 500 });
  }
}
