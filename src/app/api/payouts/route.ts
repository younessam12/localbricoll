import { NextResponse } from "next/server";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { payments, payouts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getOwnerStats } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const body = await req.json();
    const amount = Math.round(Number(body.amount));
    const method = String(body.method ?? "تحويل بنكي (RIB)");
    if (!(amount >= 100)) return NextResponse.json({ error: "الحد الأدنى للسحب 100 درهم" }, { status: 400 });

    const stats = await getOwnerStats(user.id);
    if (amount > stats.available) {
      return NextResponse.json({ error: "المبلغ يتجاوز الرصيد المتاح" }, { status: 409 });
    }
    await db.insert(payouts).values({ ownerId: user.id, amount, method, status: "requested" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "تعذّر طلب السحب" }, { status: 500 });
  }
}
