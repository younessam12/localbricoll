import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    const body = await req.json();
    const equipmentId = String(body.equipmentId ?? "");
    const want = Boolean(body.favorited);
    if (!equipmentId) return NextResponse.json({ error: "missing id" }, { status: 400 });

    const existing = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, user.id), eq(favorites.equipmentId, equipmentId)))
      .limit(1);

    if (want && !existing[0]) {
      await db.insert(favorites).values({ userId: user.id, equipmentId });
    } else if (!want && existing[0]) {
      await db.delete(favorites).where(eq(favorites.id, existing[0].id));
    }
    return NextResponse.json({ ok: true, favorited: want });
  } catch (err) {
    console.error("Request failed");
    return NextResponse.json({ error: "favorite failed" }, { status: 500 });
  }
}
