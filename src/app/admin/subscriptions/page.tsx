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
      userSubscriptionEndAt: users.subscriptionEndAt,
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
            subscriptionEndAt: row.userSubscriptionEndAt?.toISOString() ?? null,
          },
        }))}
      />
    </main>
  );
}
