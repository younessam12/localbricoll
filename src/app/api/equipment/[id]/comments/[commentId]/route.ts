import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { commentLikes, listingComments, users, equipment, accountNotifications } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { rateAllowed } from "@/lib/security";

type Context = { params: Promise<{ id: string; commentId: string }> };
export async function DELETE(_request: Request, { params }: Context) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "سجّل الدخول أولاً." }, { status: 401 });
  const { id, commentId } = await params;
  const [comment] = await db.select({ userId: listingComments.userId, ownerId: equipment.ownerId })
    .from(listingComments).innerJoin(equipment, eq(equipment.id, listingComments.listingId))
    .where(and(eq(listingComments.id, commentId), eq(listingComments.listingId, id))).limit(1);
  if (!comment) return NextResponse.json({ error: "التعليق غير موجود." }, { status: 404 });
  if (comment.userId !== current.id && comment.ownerId !== current.id) return NextResponse.json({ error: "غير مسموح." }, { status: 403 });
  await db.delete(listingComments).where(eq(listingComments.id, commentId));
  return NextResponse.json({ ok: true });
}
export async function POST(request: Request, { params }: Context) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "سجّل الدخول أولاً." }, { status: 401 });
  if (!await rateAllowed(request, "comment-like", 120, 3600, current.id, true)) return NextResponse.json({ error: "حاول لاحقاً." }, { status: 429 });
  const { id, commentId } = await params;
  const [comment] = await db.select({ userId: listingComments.userId, body: listingComments.body })
    .from(listingComments).innerJoin(equipment, eq(equipment.id, listingComments.listingId))
    .innerJoin(users, eq(users.id, equipment.ownerId))
    .where(and(eq(listingComments.id, commentId), eq(listingComments.listingId, id), eq(equipment.status, "active"), eq(users.isBlocked, false), sql`${users.accountStatus} <> 'banned'`)).limit(1);
  if (!comment) return NextResponse.json({ error: "التعليق غير موجود." }, { status: 404 });
  const [existing] = await db.select({ id: commentLikes.id }).from(commentLikes)
    .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.userId, current.id))).limit(1);
  if (existing) {
    await db.delete(commentLikes).where(eq(commentLikes.id, existing.id));
    return NextResponse.json({ liked: false });
  }
  const inserted = await db.insert(commentLikes).values({ commentId, userId: current.id }).onConflictDoNothing().returning({ id: commentLikes.id });
  if (inserted[0] && comment.userId !== current.id) await db.insert(accountNotifications).values({
    userId: comment.userId, actorId: current.id, type: "comment_like", title: "إعجاب بتعليقك",
    message: comment.body.slice(0, 140), href: `/equipment/${id}#comments`, listingId: id,
  });
  return NextResponse.json({ liked: true });
}
