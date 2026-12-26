import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { bookings, equipment, payments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { computeQuote, findOverlap } from "@/lib/booking";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول لحجز المعدة" }, { status: 401 });
    if (user.isBlocked) return NextResponse.json({ error: "الحساب موقوف" }, { status: 403 });

    const body = await req.json();
    const equipmentId = String(body.equipmentId ?? "");
    const startDate = String(body.startDate ?? "");
    const endDate = String(body.endDate ?? "");
    const withInsurance = Boolean(body.insurance);
    const note = String(body.note ?? "").trim();

    if (!equipmentId || !startDate || !endDate) return NextResponse.json({ error: "تواريخ الحجز مطلوبة" }, { status: 400 });
    if (endDate < startDate) return NextResponse.json({ error: "تاريخ النهاية قبل تاريخ البداية" }, { status: 400 });
    if (startDate < new Date().toISOString().slice(0, 10)) return NextResponse.json({ error: "لا يمكن الحجز في تاريخ مضى" }, { status: 400 });

    const items = await db.select().from(equipment).where(eq(equipment.id, equipmentId)).limit(1);
    const item = items[0];
    if (!item || item.status !== "active") return NextResponse.json({ error: "المعدة غير متوفرة" }, { status: 404 });
    if (item.ownerId === user.id) return NextResponse.json({ error: "لا يمكنك كراء معدة تملكها" }, { status: 400 });

    // Availability overlap check
    const existing = await db
      .select({ start: bookings.startDate, end: bookings.endDate })
      .from(bookings)
      .where(and(eq(bookings.equipmentId, equipmentId), inArray(bookings.status, ["pending", "confirmed", "active"])));
    const overlap = findOverlap(startDate, endDate, existing);
    if (overlap) {
      return NextResponse.json({ error: "المعدة محجوزة في هذه الفترة، يرجى اختيار تواريخ أخرى" }, { status: 409 });
    }

    const q = computeQuote(startDate, endDate, item.priceDay, item.priceWeek, item.priceMonth, withInsurance);

    const created = await db
      .insert(bookings)
      .values({
        equipmentId,
        renterId: user.id,
        ownerId: item.ownerId,
        startDate,
        endDate,
        days: q.days,
        status: "pending",
        dailyPrice: item.priceDay,
        subtotal: q.subtotal,
        insurance: withInsurance,
        insuranceAmount: q.insuranceAmount,
        commission: q.commission,
        total: q.total,
        payout: 0,
        note: note || null,
      })
      .returning({ id: bookings.id });

    await db.insert(payments).values({
      bookingId: created[0].id,
      renterId: user.id,
      ownerId: item.ownerId,
      amount: q.total,
      commission: q.commission,
      insuranceAmount: q.insuranceAmount,
      payout: q.payout,
      status: "pending",
    });

    return NextResponse.json({ ok: true, id: created[0].id });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر إرسال طلب الحجز" }, { status: 500 });
  }
}
