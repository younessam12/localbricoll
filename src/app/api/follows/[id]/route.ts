import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { accountNotifications, follows, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };
const isId = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

async function followerCount(userId: string) {
  try {
    const [row] = await db.select({ count: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followingId, userId));
    return row?.count ?? 0;
  } catch (error) {
    console.error("Follow count query failed:", error);
    return null;
  }
}

export async function POST(_request: Request, { params }: Context) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "دخل للحساب ديالك باش تتابع." }, { status: 401 });
  const { id } = await params;
  if (!isId(id)) return NextResponse.json({ error: "الحساب ما تلقيناهش." }, { status: 404 });
  if (id === current.id) return NextResponse.json({ error: "ما تقدرش تتابع الحساب ديالك." }, { status: 400 });

  try {
    const [target] = await db.select({ id: users.id, accountStatus: users.accountStatus, isBlocked: users.isBlocked }).from(users).where(eq(users.id, id)).limit(1);
    if (!target || target.accountStatus === "banned" || target.isBlocked) return NextResponse.json({ error: "هاد الحساب ما متاحش." }, { status: 404 });

    const inserted = await db.insert(follows).values({ followerId: current.id, followingId: id })
      .onConflictDoNothing({ target: [follows.followerId, follows.followingId] }).returning({ id: follows.id });
    if (inserted.length) {
      try {
        await db.insert(accountNotifications).values({
          userId: id,
          actorId: current.id,
          type: "follow",
          title: "بدا كيتابعك",
          message: "دخل للملف الشخصي ديالو.",
          href: `/users/${current.id}`,
        });
      } catch (error) {
        // Keep the follow successful if a notification write fails; report the actual cause for repair.
        console.error("Follow succeeded but notification insert failed:", error);
      }
    }
    return NextResponse.json({ ok: true, following: true, followerCount: await followerCount(id) });
  } catch (error) {
    console.error("Follow request failed:", error);
    return NextResponse.json({ error: "ما قدرناش نكملو المتابعة دابا. عاود المحاولة." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "دخل للحساب ديالك باش تبدل المتابعة." }, { status: 401 });
  const { id } = await params;
  if (!isId(id)) return NextResponse.json({ error: "الحساب ما تلقيناهش." }, { status: 404 });
  if (id === current.id) return NextResponse.json({ error: "ما تقدرش تلغي متابعة الحساب ديالك." }, { status: 400 });
  try {
    await db.delete(follows).where(and(eq(follows.followerId, current.id), eq(follows.followingId, id)));
    return NextResponse.json({ ok: true, following: false, followerCount: await followerCount(id) });
  } catch (error) {
    console.error("Unfollow request failed:", error);
    return NextResponse.json({ error: "ما قدرناش نلغيو المتابعة دابا. عاود المحاولة." }, { status: 500 });
  }
}
