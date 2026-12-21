import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { appeals } from "@/db/schema";
import { getAppealUser } from "@/lib/appeal-auth";

export async function POST(request: Request) {
  const user = await getAppealUser();
  if (!user) return NextResponse.json({ error: "دخل للحساب ديالك باش تصيفط الطعن." }, { status: 401 });
  let message = "";
  try { message = String((await request.json()).message ?? "").trim(); } catch { return NextResponse.json({ error: "الطلب ما مفهومش." }, { status: 400 }); }
  if (message.length < 10 || message.length > 2000) return NextResponse.json({ error: "كتب شرح من 10 حتى 2000 حرف." }, { status: 400 });
  const banAt = user.bannedAt ?? user.createdAt;
  const [previous] = await db.select({ id: appeals.id }).from(appeals).where(and(eq(appeals.userId, user.id), eq(appeals.banAt, banAt))).limit(1);
  if (previous) return NextResponse.json({ error: "صيفطتي الطعن ديالك من قبل." }, { status: 409 });
  await db.insert(appeals).values({ userId: user.id, banAt, message });
  return NextResponse.json({ ok: true });
}
