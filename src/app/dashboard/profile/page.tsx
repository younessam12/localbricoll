import { ProfileClient } from "@/components/dashboard/ProfileClient";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { equipment, favorites, follows, reviews, users } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = (await getCurrentUser())!;
  const [listingRows, followerRows, followingRows, reviewRows, favoriteRows] = await Promise.all([
    db.select({ id: equipment.id, title: equipment.title, city: equipment.city, images: equipment.images, priceDay: equipment.priceDay })
      .from(equipment).where(eq(equipment.ownerId, user.id)),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followingId, user.id)),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followerId, user.id)),
    db.select({ id: reviews.id, rating: reviews.rating, comment: reviews.comment, name: users.name })
      .from(reviews).innerJoin(users, eq(reviews.renterId, users.id))
      .where(eq(reviews.ownerId, user.id)).orderBy(desc(reviews.createdAt)),
    db.select({ id: equipment.id, title: equipment.title, city: equipment.city, images: equipment.images, price: equipment.priceDay })
      .from(favorites).innerJoin(equipment, eq(favorites.equipmentId, equipment.id))
      .where(eq(favorites.userId, user.id)).orderBy(desc(favorites.createdAt)),
  ]);

  return (
    <div className="-m-4 sm:-m-7">
      <ProfileClient
        user={{
          id: user.id,
          name: user.name,
          avatarUrl: user.avatarUrl,
          ratingAvg: user.ratingAvg,
          identityStatus: user.identityStatus,
        }}
        listings={listingRows.map((listing) => ({
          id: listing.id,
          title: listing.title,
          city: listing.city,
          image: listing.images[0] ?? null,
          price: listing.priceDay,
        }))}
        followers={followerRows[0]?.n ?? 0}
        following={followingRows[0]?.n ?? 0}
        reviews={reviewRows}
        favorites={favoriteRows.map((item) => ({ ...item, image: item.images[0] ?? null }))}
      />
    </div>
  );
}
