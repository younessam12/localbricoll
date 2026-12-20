import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "خاصك تدخل للحساب ديالك." }, { status: 401 });
  await db.update(users).set({ identityNoticeSeenAt: new Date() }).where(eq(users.id, user.id));
  return NextResponse.json({ ok: true });
}
