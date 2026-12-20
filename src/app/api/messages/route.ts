import { NextResponse } from "next/server";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { eq, and, or, asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { safeUser } from "@/lib/data";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const url = new URL(req.url);
  const other = url.searchParams.get("other");

  if (!other) {
    const rows = await db.query.messages.findMany({
      where: or(eq(messages.senderId, user.id), eq(messages.receiverId, user.id)),
      orderBy: [asc(messages.createdAt)],
      with: { sender: true, receiver: true, equipment: true },
    });
    const groups = new Map<string, (typeof rows)[number] & { otherId: string; unread: number }>();
    for (const m of rows) {
      const otherId = m.senderId === user.id ? m.receiverId : m.senderId;
      const prev = groups.get(otherId);
      groups.set(otherId, { ...m, otherId, unread: (prev?.unread ?? 0) + (m.receiverId === user.id && !m.read ? 1 : 0) });
    }
    const otherIds = [...groups.keys()];
    const people = otherIds.length
      ? await db.select().from(users).where(or(...otherIds.map((id) => eq(users.id, id))))
      : [];
    const peopleMap = new Map(people.map((p) => [p.id, p]));
    const conversations = [...groups.values()]
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .map((g) => ({
        id: g.id,
        content: g.content,
        createdAt: g.createdAt,
        unread: g.unread,
        equipment: g.equipment ? { id: g.equipment.id, title: g.equipment.title } : null,
        other: (() => {
          const p = peopleMap.get(g.otherId);
          return p ? safeUser(p) : null;
        })(),
      }));
    return NextResponse.json({ conversations });
  }

  const rows = await db.query.messages.findMany({
    where: or(
      and(eq(messages.senderId, user.id), eq(messages.receiverId, other)),
      and(eq(messages.senderId, other), eq(messages.receiverId, user.id))
    ),
    orderBy: [asc(messages.createdAt)],
    with: { equipment: true },
  });
  await db
    .update(messages)
    .set({ read: true })
    .where(and(eq(messages.senderId, other), eq(messages.receiverId, user.id), eq(messages.read, false)));
  const otherRows = await db.select().from(users).where(eq(users.id, other)).limit(1);
  return NextResponse.json({
    thread: rows,
    other: otherRows[0] ? safeUser(otherRows[0]) : null,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json();
  const receiverId = String(body.receiverId ?? "");
  const content = String(body.content ?? "").trim();
  const equipmentId = body.equipmentId ? String(body.equipmentId) : null;
  if (!receiverId || content.length < 1) return NextResponse.json({ error: "الرسالة فارغة" }, { status: 400 });
  if (receiverId === user.id) return NextResponse.json({ error: "لا يمكن مراسلة نفسك" }, { status: 400 });
  if (content.length > 2000) return NextResponse.json({ error: "الرسالة طويلة جداً" }, { status: 400 });

  const row = await db
    .insert(messages)
    .values({ senderId: user.id, receiverId, content, equipmentId })
    .returning();
  return NextResponse.json({ ok: true, message: row[0] });
}
