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
    const endAt = new Date(now);
    endAt.setMonth(endAt.getMonth() + 1);
    await db.transaction(async (tx) => {
      await tx.update(subscriptionRequests).set({ status: "approved", reviewedAt: now, reviewedById: null }).where(eq(subscriptionRequests.id, id));
      await tx.update(users).set({ plan: "pro", subscriptionStatus: "active", subscriptionEndAt: endAt }).where(eq(users.id, requestRow.userId));
    });
    return NextResponse.json({ ok: true, status: "approved", subscriptionEndAt: endAt.toISOString() });
  }

  if (action === "cancel") {
    await db.transaction(async (tx) => {
      await tx.update(subscriptionRequests).set({ status: "cancelled", reviewedAt: now, reviewedById: null }).where(eq(subscriptionRequests.id, id));
      await tx.update(users).set({ plan: "free", subscriptionStatus: "inactive", subscriptionEndAt: null }).where(eq(users.id, requestRow.userId));
    });
    return NextResponse.json({ ok: true, status: "cancelled" });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
