import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { subscriptionRequests, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { SubscriptionRequestsClient } from "@/components/admin/SubscriptionRequestsClient";

export const dynamic = "force-dynamic";

export default async function SubscriptionRequestsPage() {
  if (!await getAdminSession()) redirect("/admin-access");
  const rows = await db
    .select({
      id: subscriptionRequests.id,
      status: subscriptionRequests.status,
      requestedAt: subscriptionRequests.requestedAt,
      userId: users.id,
      userName: users.name,
      userEmail: users.email,
      userPlan: users.plan,
      userSubscriptionStartAt: users.subscriptionStartAt,
      userSubscriptionEndAt: users.subscriptionEndAt,
      plan: subscriptionRequests.plan,
      durationMonths: subscriptionRequests.durationMonths,
      priceMad: subscriptionRequests.priceMad,
      paymentMethod: subscriptionRequests.paymentMethod,
      receiptReference: subscriptionRequests.receiptReference,
      rejectionReason: subscriptionRequests.rejectionReason,
      subscriptionStartAt: subscriptionRequests.subscriptionStartAt,
    })
    .from(subscriptionRequests)
    .innerJoin(users, eq(users.id, subscriptionRequests.userId))
    .orderBy(desc(subscriptionRequests.requestedAt));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <SubscriptionRequestsClient
        initialRows={rows.map((row) => ({
          id: row.id,
          status: row.status,
          requestedAt: row.requestedAt.toISOString(),
          user: {
            id: row.userId,
            name: row.userName,
            email: row.userEmail,
            plan: row.userPlan,
            subscriptionStartAt: row.userSubscriptionStartAt?.toISOString() ?? null,
            subscriptionEndAt: row.userSubscriptionEndAt?.toISOString() ?? null,
          },
          plan: row.plan,
          durationMonths: row.durationMonths,
          priceMad: row.priceMad,
          paymentMethod: row.paymentMethod,
          receiptReference: row.receiptReference,
          rejectionReason: row.rejectionReason,
          subscriptionStartAt: row.subscriptionStartAt?.toISOString() ?? null,
        }))}
      />
    </main>
  );
}
