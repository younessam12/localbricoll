import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptionRequests, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const action = String(body.action ?? "");
  const now = new Date();

  const [requestRow] = await db.select().from(subscriptionRequests).where(eq(subscriptionRequests.id, id)).limit(1);
  if (!requestRow) return NextResponse.json({ error: "Request not found" }, { status: 404 });

  if (action === "activate") {
    const [user] = await db.select().from(users).where(eq(users.id, requestRow.userId)).limit(1);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    const activeEnd = user.subscriptionStatus === "active" && user.subscriptionEndAt && user.subscriptionEndAt.getTime() > now.getTime()
      ? user.subscriptionEndAt
      : null;
    const startAt = activeEnd ? (user.subscriptionStartAt ?? now) : now;
    const endAt = new Date(activeEnd ?? now);
    endAt.setMonth(endAt.getMonth() + (requestRow.durationMonths ?? 1));
    await db.transaction(async (tx) => {
      await tx.update(subscriptionRequests).set({ status: "approved", reviewedAt: now, reviewedById: null, subscriptionStartAt: startAt, rejectionReason: null }).where(eq(subscriptionRequests.id, id));
      await tx.update(users).set({ plan: "pro", subscriptionStatus: "active", subscriptionStartAt: startAt, subscriptionEndAt: endAt }).where(eq(users.id, requestRow.userId));
    });
    return NextResponse.json({ ok: true, status: "approved", subscriptionStartAt: startAt.toISOString(), subscriptionEndAt: endAt.toISOString() });
  }

  if (action === "reject") {
    const reason = String(body.reason ?? "").trim().slice(0, 300);
    if (!reason) return NextResponse.json({ error: "Rejection reason is required" }, { status: 400 });
    await db.transaction(async (tx) => {
      await tx.update(subscriptionRequests).set({ status: "rejected", reviewedAt: now, reviewedById: null, rejectionReason: reason }).where(eq(subscriptionRequests.id, id));
    });
    return NextResponse.json({ ok: true, status: "rejected" });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
