import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptionRequests } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });

  const [existing] = await db
    .select()
    .from(subscriptionRequests)
    .where(and(eq(subscriptionRequests.userId, user.id), eq(subscriptionRequests.status, "pending")))
    .orderBy(desc(subscriptionRequests.requestedAt))
    .limit(1);
  if (existing) return NextResponse.json({ ok: true, alreadyRequested: true });

  await db.insert(subscriptionRequests).values({ userId: user.id, plan: "pro", status: "pending" });
  return NextResponse.json({ ok: true, alreadyRequested: false });
}
