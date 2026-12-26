import { and, asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { accountNotifications, equipment, listingComments, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { rateAllowed } from "@/lib/security";

type Context = { params: Promise<{ id: string }> };
async function activeListing(id: string) {
  const [row] = await db.select({ id: equipment.id, ownerId: equipment.ownerId, title: equipment.title })
    .from(equipment).innerJoin(users, eq(users.id, equipment.ownerId))
    .where(and(eq(equipment.id, id), eq(equipment.status, "active"), eq(users.isBlocked, false), sql`${users.accountStatus} <> 'banned'`)).limit(1);
  return row;
}
export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!await activeListing(id)) return NextResponse.json({ error: "الإعلان غير متاح." }, { status: 404 });
  const current = await getCurrentUser();
  const rows = await db.select({
    id: listingComments.id, listingId: listingComments.listingId, userId: listingComments.userId,
    parentId: listingComments.parentId, body: listingComments.body, createdAt: listingComments.createdAt,
    userName: users.name, avatarUrl: users.avatarUrl, identityStatus: users.identityStatus,
    likeCount: sql<number>`(select count(*)::int from comment_likes cl where cl.comment_id=${listingComments.id})`,
    liked: current ? sql<boolean>`exists(select 1 from comment_likes cl where cl.comment_id=${listingComments.id} and cl.user_id=${current.id})` : sql<boolean>`false`,
  }).from(listingComments).innerJoin(users, eq(users.id, listingComments.userId))
    .where(eq(listingComments.listingId, id)).orderBy(asc(listingComments.createdAt));
  return NextResponse.json({ comments: rows });
}
export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "سجّل الدخول أولاً." }, { status: 401 });
  if (!await rateAllowed(request, "comment", 60, 3600, user.id, true)) return NextResponse.json({ error: "حاول لاحقاً." }, { status: 429 });
  const { id } = await params;
  let body = "", parentId: string | null = null;
  try {
    const input = await request.json();
    if (typeof input.body !== "string") throw new Error();
    body = input.body.trim(); parentId = input.parentId ? String(input.parentId) : null;
  } catch { return NextResponse.json({ error: "الطلب غير صالح." }, { status: 400 }); }
  if (!body || body.length > 2000) return NextResponse.json({ error: "التعليق غير صالح." }, { status: 400 });
  const listing = await activeListing(id);
  if (!listing) return NextResponse.json({ error: "الإعلان غير متاح." }, { status: 404 });
  let parentAuthor: string | null = null;
  if (parentId) {
    const [parent] = await db.select({ parentId: listingComments.parentId, userId: listingComments.userId })
      .from(listingComments).where(and(eq(listingComments.id, parentId), eq(listingComments.listingId, id))).limit(1);
    if (!parent || parent.parentId) return NextResponse.json({ error: "الرد غير صالح." }, { status: 400 });
    parentAuthor = parent.userId;
  }
  const [row] = await db.insert(listingComments).values({ listingId: id, userId: user.id, parentId, body }).returning();
  const recipients = [...new Set([listing.ownerId, parentAuthor].filter((v): v is string => Boolean(v && v !== user.id)))];
  if (recipients.length) await db.insert(accountNotifications).values(recipients.map(userId => ({
    userId, actorId: user.id, type: parentId ? "reply" : "comment", title: parentId ? "رد على التعليق" : "تعليق جديد",
    message: listing.title, href: `/equipment/${id}#comments`, listingId: id,
  })));
  return NextResponse.json({ ok: true, comment: row });
}
