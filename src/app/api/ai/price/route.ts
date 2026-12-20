import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { equipment } from "@/db/schema";
import { CITY_MULTIPLIERS } from "@/lib/constants";

const BASE_BY_CATEGORY: Record<string, number> = {
  construction: 550,
  agriculture: 480,
  photography: 380,
  events: 520,
  household: 90,
  transport: 420,
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category") ?? "";
  const city = url.searchParams.get("city") ?? "";

  const base = BASE_BY_CATEGORY[category] ?? 300;
  const factors: Array<{ label: string; impact: number; detail: string }> = [];

  // 1) City factor
  const cityMult = CITY_MULTIPLIERS[city] ?? 1;
  if (cityMult > 1) {
    factors.push({ label: "الطلب في المدينة", impact: Math.round((cityMult - 1) * 100), detail: `${city} — طلب مرتفع` });
  } else if (city) {
    factors.push({ label: "الطلب في المدينة", impact: 0, detail: `${city} — طلب عادي` });
  }

  // 2) Seasonality
  const month = new Date().getMonth(); // 0-based
  let seasonMult = 1;
  const inRange = (m: number, a: number, b: number) => m >= a && m <= b;
  if (category === "events" && inRange(month, 3, 9)) {
    seasonMult = 1.14;
    factors.push({ label: "موسم الحفلات والأعراس", impact: 14, detail: "إقبال قوي على خيام الحفلات والصوت" });
  } else if (category === "agriculture" && inRange(month, 8, 10)) {
    seasonMult = 1.18;
    factors.push({ label: "الموسم الفلاحي", impact: 18, detail: "ذروة الطلب على الجرارات وآلات الحصاد" });
  } else if (category === "photography" && (inRange(month, 5, 8) || month === 11)) {
    seasonMult = 1.08;
    factors.push({ label: "موسم التصوير", impact: 8, detail: "مناسبات وتخفيضات نهاية السنة" });
  } else if (category === "transport" && inRange(month, 6, 8)) {
    seasonMult = 1.1;
    factors.push({ label: "موسم الصيف والتنقل", impact: 10, detail: "ارتفاع طلب النقل والمقطورات" });
  } else {
    factors.push({ label: "الموسم الحالي", impact: 0, detail: "طلب مستقر على مدار السنة" });
  }

  // 3) Supply / demand (scarcity)
  const stats = await db
    .select({ n: sql<number>`count(*)::int`, avg: sql<string>`coalesce(avg(${equipment.priceDay}),0)` })
    .from(equipment)
    .where(eq(equipment.category, category));
  const count = stats[0]?.n ?? 0;
  const marketAvg = Math.round(Number(stats[0]?.avg ?? 0));
  let scarcityMult = 1;
  if (count > 0 && count < 4) {
    scarcityMult = 1.12;
    factors.push({ label: "ندرة العروض المماثلة", impact: 12, detail: `${count} معدات فقط في هذه الفئة — فرصة تسعير أعلى` });
  } else if (count >= 12) {
    scarcityMult = 0.94;
    factors.push({ label: "تشبّع السوق", impact: -6, detail: `${count} عرضاً منافساً — سعر تنافسي أفضل` });
  } else {
    factors.push({ label: "توازن العرض والطلب", impact: 0, detail: `${count} عرضاً في نفس الفئة` });
  }

  let suggested = base * cityMult * seasonMult * scarcityMult;

  // 4) Blend toward observed market price
  if (marketAvg > 0) {
    const before = suggested;
    suggested = suggested * 0.65 + marketAvg * 0.35;
    factors.push({
      label: "متوسط أسعار السوق",
      impact: Math.round(((suggested - before) / Math.max(1, before)) * 100),
      detail: `متوسط ${marketAvg} درهم/يوم في هذه الفئة`,
    });
  }

  const day = Math.max(20, Math.round(suggested / 10) * 10);
  const week = Math.round((day * 5.8) / 10) * 10;
  const monthPrice = Math.round((day * 22) / 10) * 10;

  const demandScore = Math.round((cityMult * seasonMult * scarcityMult - 1) * 100);
  const demand = demandScore >= 20 ? "مرتفع جداً" : demandScore >= 10 ? "مرتفع" : demandScore >= -5 ? "متوسط" : "منخفض";

  return NextResponse.json({
    day,
    week,
    month: monthPrice,
    demand,
    confidence: Math.min(96, 70 + count * 2),
    factors,
    marketAvg: marketAvg || null,
    comparable: count,
  });
}
