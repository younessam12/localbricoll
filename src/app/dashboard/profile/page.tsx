import { PageHeader } from "@/components/ui";
import { ProfileClient } from "@/components/dashboard/ProfileClient";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { equipment, bookings } from "@/db/schema";
import { and, eq, or, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = (await getCurrentUser())!;
  const [listingRows, bookingRows] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(equipment).where(eq(equipment.ownerId, user.id)),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(bookings)
      .where(or(eq(bookings.renterId, user.id), eq(bookings.ownerId, user.id))),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="الحساب والإعدادات" description="تحكم في بياناتك، اشتراكك، وهويتك على المنصة" />
      <ProfileClient
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          city: user.city,
          role: user.role,
          plan: user.plan,
          bio: user.bio,
          avatarUrl: user.avatarUrl,
          ratingAvg: user.ratingAvg,
          rentalsCount: user.rentalsCount,
          verificationStatus: user.verificationStatus,
          identityStatus: user.identityStatus,
          identityRejectionReason: user.identityRejectionReason,
        }}
        listingsCount={listingRows[0].n}
        bookingsCount={bookingRows[0].n}
      />
    </div>
  );
}
