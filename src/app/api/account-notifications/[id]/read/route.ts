import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { accountNotifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "دخل للحساب ديالك." }, { status: 401 });
  const { id } = await params;
  await db.update(accountNotifications).set({ readAt: new Date() }).where(and(
    eq(accountNotifications.id, id),
    eq(accountNotifications.userId, user.id),
    isNull(accountNotifications.readAt),
  ));
  return NextResponse.json({ ok: true });
}
