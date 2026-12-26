import { ProfileClient } from "@/components/dashboard/ProfileClient";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { equipment, bookings, subscriptionRequests } from "@/db/schema";
import { eq, or, sql, desc } from "drizzle-orm";
import { getServerLang } from "@/lib/i18n-server";
import { accountSettingsText } from "@/lib/ui-translations";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const lang = await getServerLang();
  const t = accountSettingsText[lang];
  const user = (await getCurrentUser())!;
  const [listingRows, bookingRows] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(equipment).where(eq(equipment.ownerId, user.id)),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(bookings)
      .where(or(eq(bookings.renterId, user.id), eq(bookings.ownerId, user.id))),
  ]);
  const [latestSubscription] = await db.select().from(subscriptionRequests).where(eq(subscriptionRequests.userId, user.id)).orderBy(desc(subscriptionRequests.requestedAt)).limit(1);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="mb-5"><h1 className="text-2xl font-semibold text-zinc-900">{t.title}</h1><p className="mt-1 text-sm text-stone-500">{t.intro}</p></header>
      <ProfileClient
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          city: user.city,
          role: user.role,
          plan: user.plan,
          subscriptionStatus: user.subscriptionStatus,
          subscriptionStartAt: user.subscriptionStartAt?.toISOString() ?? null,
          subscriptionEndAt: user.subscriptionEndAt?.toISOString() ?? null,
          subscriptionRequestStatus: latestSubscription?.status ?? null,
          subscriptionRequestPlan: latestSubscription?.plan ?? null,
          subscriptionPaymentMethod: latestSubscription?.paymentMethod ?? null,
          subscriptionRequestedAt: latestSubscription?.requestedAt.toISOString() ?? null,
          subscriptionPriceMad: latestSubscription?.priceMad ?? null,
          subscriptionDurationMonths: latestSubscription?.durationMonths ?? null,
          subscriptionRejectionReason: latestSubscription?.rejectionReason ?? null,
          bio: user.bio,
          avatarUrl: user.avatarUrl,
          ratingAvg: user.ratingAvg,
          rentalsCount: user.rentalsCount,
          verificationStatus: user.verificationStatus,
          identityStatus: user.identityStatus,
          identityRejectionReason: user.identityRejectionReason,
          identityReviewedAt: user.identityReviewedAt?.toISOString() ?? null,
        }}
        listingsCount={listingRows[0].n}
        bookingsCount={bookingRows[0].n}
      />
    </div>
  );
}
