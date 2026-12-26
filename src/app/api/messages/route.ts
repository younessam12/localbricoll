import { NextResponse } from "next/server";
import { and, desc, eq, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { blocks, chatPresence, equipment, follows, messages, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { verifyChatUpload } from "@/lib/chat-upload";
import { rateAllowed } from "@/lib/security";

export const dynamic = "force-dynamic";
const publicPerson = (user: { id: string; name: string; avatarUrl: string | null; identityStatus: string; city?: string | null }) => ({ id: user.id, name: user.name, avatarUrl: user.avatarUrl, identityStatus: user.identityStatus, ...(user.city ? { city: user.city } : {}) });

export async function GET(request: Request) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "auth" }, { status: 401 });
  const url = new URL(request.url);
  const otherId = url.searchParams.get("other");
  const now = new Date();
  await db.insert(chatPresence).values({ userId: current.id, lastSeenAt: now }).onConflictDoUpdate({ target: chatPresence.userId, set: { lastSeenAt: now } });

  if (!otherId) {
    const rows = await db.query.messages.findMany({ where: or(eq(messages.senderId, current.id), eq(messages.receiverId, current.id)), orderBy: [desc(messages.createdAt)], with: { equipment: true } });
    const groups = new Map<string, { last: (typeof rows)[number]; unread: number }>();
    for (const message of rows) {
      const id = message.senderId === current.id ? message.receiverId : message.senderId;
      const previous = groups.get(id);
      groups.set(id, { last: previous?.last ?? message, unread: (previous?.unread ?? 0) + (message.receiverId === current.id && !message.read ? 1 : 0) });
    }
    const ids = [...groups.keys()];
    const people = ids.length ? await db.select().from(users).where(or(...ids.map((id) => eq(users.id, id)))) : [];
    const presences = ids.length ? await db.select().from(chatPresence).where(or(...ids.map((id) => eq(chatPresence.userId, id)))) : [];
    const presenceMap = new Map(presences.map((presence) => [presence.userId, presence]));
    const conversations = [...groups.entries()].flatMap(([id, group]) => {
      const person = people.find((candidate) => candidate.id === id);
      if (!person) return [];
      const presence = presenceMap.get(id);
      return [{ id: group.last.id, content: group.last.imageUrl ? "صورة" : group.last.content, createdAt: group.last.createdAt, unread: group.unread,
        equipment: group.last.equipment ? { id: group.last.equipment.id, title: group.last.equipment.title } : null,
        other: { ...publicPerson(person), online: Boolean(presence && now.getTime() - presence.lastSeenAt.getTime() < 90_000), lastSeenAt: presence?.lastSeenAt.toISOString() ?? person.lastSeenAt?.toISOString() ?? null },
        typing: Boolean(presence?.typingToId === current.id && presence.lastSeenAt.getTime() > now.getTime() - 12_000) }];
    }).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return NextResponse.json({ conversations });
  }

  if (otherId === current.id) return NextResponse.json({ error: "ما تقدرش تراسل الحساب ديالك." }, { status: 400 });
  const [other] = await db.select().from(users).where(eq(users.id, otherId)).limit(1);
  if (!other) return NextResponse.json({ error: "الحساب ما تلقيناهش." }, { status: 404 });
  const blockRows = await db.select({ blockerId: blocks.blockerId }).from(blocks).where(or(and(eq(blocks.blockerId, current.id), eq(blocks.blockedId, otherId)), and(eq(blocks.blockerId, otherId), eq(blocks.blockedId, current.id))));
  const blockedByMe = blockRows.some((block) => block.blockerId === current.id);
  const blockedByOther = blockRows.some((block) => block.blockerId === otherId);
  const beforeValue = url.searchParams.get("before");
  const before = beforeValue ? new Date(beforeValue) : null;
  const pair = or(and(eq(messages.senderId, current.id), eq(messages.receiverId, otherId)), and(eq(messages.senderId, otherId), eq(messages.receiverId, current.id)));
  const cursor = before && !Number.isNaN(before.getTime()) ? before : null;
  const threadRows = await db.query.messages.findMany({ where: cursor ? and(pair, lt(messages.createdAt, cursor)) : pair, orderBy: [desc(messages.createdAt)], limit: 50, with: { equipment: true } });
  const thread = threadRows.reverse();
  if (!before && !blockedByMe && !blockedByOther) await db.update(messages).set({ read: true }).where(and(eq(messages.senderId, otherId), eq(messages.receiverId, current.id), eq(messages.read, false)));
  const [presence] = await db.select().from(chatPresence).where(eq(chatPresence.userId, otherId)).limit(1);
  const [follow] = await db.select({ id: follows.id }).from(follows).where(and(eq(follows.followerId, current.id), eq(follows.followingId, otherId))).limit(1);
  return NextResponse.json({ thread, hasOlder: threadRows.length === 50, other: { ...publicPerson(other), lastSeenAt: presence?.lastSeenAt.toISOString() ?? other.lastSeenAt?.toISOString() ?? null }, online: Boolean(presence && now.getTime() - presence.lastSeenAt.getTime() < 90_000), typing: Boolean(presence?.typingToId === current.id && now.getTime() - presence.lastSeenAt.getTime() < 12_000), blockedByMe, blockedByOther, following: Boolean(follow) });
}

export async function POST(request: Request) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (!await rateAllowed(request, "message-send", 60, 60, current.id, true)) return NextResponse.json({ error: "حاول لاحقاً." }, { status: 429 });
  let body: { receiverId?: string; content?: string; equipmentId?: string | null; imageUrl?: string | null; imageReceipt?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "الطلب ما مفهومش." }, { status: 400 }); }
  const receiverId = String(body.receiverId ?? "");
  const content = String(body.content ?? "").trim();
  const imageUrl = body.imageUrl ? String(body.imageUrl) : null;
  if (imageUrl && (!body.imageReceipt || !verifyChatUpload(current.id, imageUrl, String(body.imageReceipt)))) {
    return NextResponse.json({ error: "الصورة غير صالحة. أعد رفعها." }, { status: 400 });
  }
  if (!receiverId || (!content && !imageUrl) || content.length > 2000) return NextResponse.json({ error: "الرسالة فارغة ولا طويلة." }, { status: 400 });
  if (receiverId === current.id) return NextResponse.json({ error: "ما تقدرش تراسل الحساب ديالك." }, { status: 400 });
  const [block] = await db.select({ id: blocks.id }).from(blocks).where(or(and(eq(blocks.blockerId, current.id), eq(blocks.blockedId, receiverId)), and(eq(blocks.blockerId, receiverId), eq(blocks.blockedId, current.id)))).limit(1);
  if (block) return NextResponse.json({ error: "ما يمكنش تصيفط رسالة حيث واحد من الحسابين دار حظر." }, { status: 403 });
  const [message] = await db.insert(messages).values({ senderId: current.id, receiverId, content, imageUrl, equipmentId: body.equipmentId || null }).returning();
  return NextResponse.json({ ok: true, message });
}
