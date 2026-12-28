import { notFound } from "next/navigation";
import { and, eq, desc, sql, inArray } from "drizzle-orm";
import { db } from "@/db";
import { users, equipment, follows, reviews, bookings } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getListings } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { PublicProfile } from "@/components/PublicProfile";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export default async function PublicUserPage({ params }: Context) {
  const { id } = await params;
  const [person] = await db.select({
    id: users.id, name: users.name, avatarUrl: users.avatarUrl, city: users.city,
    bio: users.bio, createdAt: users.createdAt, identityStatus: users.identityStatus,
    plan: users.plan, subscriptionStatus: users.subscriptionStatus, subscriptionEndAt: users.subscriptionEndAt,
    accountStatus: users.accountStatus, isBlocked: users.isBlocked,
  }).from(users).where(eq(users.id, id)).limit(1);
  if (!person || person.accountStatus === "banned" || person.isBlocked) notFound();

  const [visitor, listings, followerRows, followingRows, completedRows, recentReviews, bookingRows, ratingRows] = await Promise.all([
    getCurrentUser(),
    getListings({ ownerId: id, status: "active", limit: 100 }),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followingId, id)),
    db.select({ n: sql<number>`count(*)::int` }).from(follows).where(eq(follows.followerId, id)),
    db.select({ n: sql<number>`count(*)::int` }).from(bookings).where(and(eq(bookings.ownerId, id), eq(bookings.status, "completed"))),
    db.select({ id: reviews.id, rating: reviews.rating, comment: reviews.comment, date: reviews.createdAt, name: users.name, avatar: users.avatarUrl })
      .from(reviews).innerJoin(bookings, eq(reviews.bookingId, bookings.id))
      .innerJoin(users, eq(reviews.renterId, users.id))
      .where(and(eq(reviews.ownerId, id), eq(bookings.status, "completed")))
      .orderBy(desc(reviews.createdAt)).limit(20),
    db.select({ equipmentId: bookings.equipmentId, start: bookings.startDate, end: bookings.endDate })
      .from(bookings).where(and(eq(bookings.ownerId, id), inArray(bookings.status, ["confirmed", "active"]))),
    db.select({ average: sql<number | null>`avg(${reviews.rating})::float` }).from(reviews)
      .innerJoin(bookings, eq(reviews.bookingId, bookings.id))
      .where(and(eq(reviews.ownerId, id), eq(bookings.status, "completed"))),
  ]);
  const following = visitor ? Boolean((await db.select({ id: follows.id }).from(follows)
    .where(and(eq(follows.followerId, visitor.id), eq(follows.followingId, id))).limit(1))[0]) : false;
  const average = ratingRows[0]?.average ?? null;
  const pro = person.plan === "pro" && person.subscriptionStatus === "active" && !!person.subscriptionEndAt && person.subscriptionEndAt.getTime() > Date.now();
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + i);
    const key = date.toISOString().slice(0, 10);
    const busy = new Set(bookingRows.filter(b => b.start <= key && b.end >= key).map(b => b.equipmentId));
    return { date: key, full: listings.length > 0 && listings.every(l => busy.has(l.id)), busyIds: [...busy] };
  });

  return <SiteShell publicProfile>
    <PublicProfile person={{ id, name: person.name, avatar: person.avatarUrl, city: person.city, bio: person.bio,
      joined: person.createdAt.toISOString(), verified: person.identityStatus === "verified", pro }}
      visitorId={visitor?.id ?? null} following={following} followers={followerRows[0]?.n ?? 0}
      followingCount={followingRows[0]?.n ?? 0} completed={completedRows[0]?.n ?? 0} average={average}
      listings={listings.map(l => ({ id: l.id, title: l.title, city: l.city, category: l.category, image: l.images[0] ?? null, price: l.priceDay }))}
      days={days} reviews={recentReviews.map(r => ({ ...r, date: r.date.toISOString() }))}/>
  </SiteShell>;
}
