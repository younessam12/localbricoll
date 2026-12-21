import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { blocks, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "auth" }, { status: 401 });
  const rows = await db.select({ id: users.id, name: users.name, avatarUrl: users.avatarUrl, createdAt: blocks.createdAt })
    .from(blocks).innerJoin(users, eq(users.id, blocks.blockedId)).where(eq(blocks.blockerId, current.id)).orderBy(blocks.createdAt);
  return NextResponse.json({ users: rows });
}
