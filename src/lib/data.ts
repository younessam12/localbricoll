import { and, asc, desc, eq, inArray, or, ilike, isNull, lte, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  users,
  equipment,
  bookings,
  payments,
  reviews,
  favorites,
  messages,
  disputes,
  payouts,
  accountNotifications,
  type User,
  type Equipment as EquipmentRow,
} from "@/db/schema";
import { daysBetween } from "./utils";

type UserRow = User;
export type SafeUser = Omit<UserRow, "passwordHash">;

export function safeUser(u: UserRow): SafeUser {
  const { passwordHash, ...rest } = u;
  return rest;
}

// Only these fields may cross the public listing boundary.
function publicOwner(u: UserRow) {
  const { id, name, avatarUrl, city, bio, plan, subscriptionStatus, subscriptionEndAt, identityStatus, verificationStatus,
    ratingAvg, rentalsCount, isBlocked, accountStatus } = u;
  return { id, name, avatarUrl, city, bio, plan, subscriptionStatus, subscriptionEndAt, identityStatus, verificationStatus,
    ratingAvg, rentalsCount, isBlocked, accountStatus };
}

export type ListingCard = Omit<EquipmentRow, "owner"> & {
  owner: ReturnType<typeof publicOwner>;
  ratingAvg: number;
  reviewCount: number;
};

type ListingWithRelations = EquipmentRow & {
  owner: UserRow;
  reviews: Array<{ rating: number }>;
};

export function enrichListing(e: ListingWithRelations): ListingCard {
  const revs = e.reviews ?? [];
  const ratingAvg = revs.length ? revs.reduce((s, r) => s + r.rating, 0) / revs.length : 0;
  const { owner, reviews, ...listing } = e;
  return { ...listing, owner: publicOwner(owner), ratingAvg, reviewCount: revs.length };
}

type ListingsOpts = {
  q?: string;
  city?: string;
  category?: string;
  subcategory?: string;
  maxPrice?: number;
  ownerId?: string;
  status?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular" | "rating";
  limit?: number;
  offset?: number;
  featuredFirst?: boolean;
};

function listingConditions(opts: ListingsOpts): SQL[] {
  const conds: SQL[] = [];
  if (!opts.ownerId && !opts.status) conds.push(sql`EXISTS (SELECT 1 FROM users listing_owner WHERE listing_owner.id = ${equipment.ownerId} AND listing_owner.account_status <> 'banned' AND listing_owner.is_blocked = false)`);
  if (opts.status) conds.push(eq(equipment.status, opts.status));
  else if (!opts.ownerId) conds.push(eq(equipment.status, "active"));
  if (opts.category) conds.push(eq(equipment.category, opts.category));
  if (opts.city) conds.push(eq(equipment.city, opts.city));
  if (opts.subcategory) conds.push(ilike(equipment.subcategory, `%${opts.subcategory.trim()}%`));
  if (opts.maxPrice && opts.maxPrice > 0) conds.push(lte(equipment.priceDay, opts.maxPrice));
  if (opts.ownerId) conds.push(eq(equipment.ownerId, opts.ownerId));
  if (opts.q) {
    const p = `%${opts.q.trim()}%`;
    conds.push(
      or(
        ilike(equipment.title, p),
        ilike(equipment.description, p),
        ilike(equipment.subcategory, p),
        ilike(equipment.manufacturer, p)
      )!
    );
  }
  return conds;
}

export async function getListingCount(opts: ListingsOpts = {}): Promise<number> {
  const conditions = listingConditions(opts);
  try {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(equipment)
      .where(conditions.length ? and(...conditions) : undefined);
    return row?.count ?? 0;
  } catch (error) {
    console.error("Listing count query failed");
    return 0;
  }
}

export async function getListings(opts: ListingsOpts = {}): Promise<ListingCard[]> {
  const conds = listingConditions(opts);

  let order: SQL[] = [desc(equipment.createdAt)];
  if (opts.sort === "price_asc") order = [asc(equipment.priceDay)];
  else if (opts.sort === "price_desc") order = [desc(equipment.priceDay)];
  else if (opts.sort === "popular") order = [desc(equipment.views)];
  else if (opts.sort === "rating") order = [desc(equipment.views), desc(equipment.createdAt)];
  if (opts.featuredFirst !== false && (!opts.sort || opts.sort === "newest" || opts.sort === "rating")) {
    order = [desc(equipment.featured), ...order];
  }

  try {
    const rows = await db.query.equipment.findMany({
      where: conds.length ? and(...conds) : undefined,
      with: { owner: true, reviews: true },
      orderBy: order,
      limit: Math.max(opts.limit ?? 100, 1000),
      offset: 0,
    });
    const now = Date.now();
    const listings = rows.map(enrichListing).sort((a, b) => {
      const aPro = a.owner.plan === "pro" && a.owner.subscriptionStatus === "active" && !!a.owner.subscriptionEndAt && new Date(a.owner.subscriptionEndAt).getTime() > now;
      const bPro = b.owner.plan === "pro" && b.owner.subscriptionStatus === "active" && !!b.owner.subscriptionEndAt && new Date(b.owner.subscriptionEndAt).getTime() > now;
      return Number(bPro) - Number(aPro);
    });
    const start = opts.offset ?? 0;
    return listings.slice(start, start + (opts.limit ?? 100));
  } catch (error) {
    console.error("Listings query failed");
    return [];
  }
}

export async function getListingById(id: string) {
  let row;
  try { row = await db.query.equipment.findFirst({
    where: eq(equipment.id, id),
    with: {
      owner: true,
      reviews: { with: { renter: true }, orderBy: [desc(reviews.createdAt)] },
      bookings: {
        where: inArray(bookings.status, ["pending", "confirmed", "active"]),
      },
    },
  }); } catch (error) {
    console.error("Listing detail query failed");
    return null;
  }
  if (!row) return null;
  const ratingAvg = row.reviews.length
    ? row.reviews.reduce((s, r) => s + r.rating, 0) / row.reviews.length
    : 0;
  return { ...row, owner: publicOwner(row.owner),
    reviews: row.reviews.map(r => ({ ...r, renter: publicOwner(r.renter) })),
    bookings: row.bookings.map(({ startDate, endDate, status }) => ({ startDate, endDate, status })),
    ratingAvg, reviewCount: row.reviews.length };
}

export async function getFavoriteIds(userId: string): Promise<Set<string>> {
  const favs = await db.select({ equipmentId: favorites.equipmentId }).from(favorites).where(eq(favorites.userId, userId));
  return new Set(favs.map((f) => f.equipmentId));
}

export async function getBookingsFor(userId: string, role: "renter" | "owner") {
  const where = role === "renter" ? eq(bookings.renterId, userId) : eq(bookings.ownerId, userId);
  const rows = await db.query.bookings.findMany({
    where,
    orderBy: [desc(bookings.createdAt)],
    with: {
      equipment: true,
      renter: true,
      owner: true,
      review: true,
    },
  });
  if (!rows.length) return [];
  const pays = await db.select().from(payments).where(inArray(payments.bookingId, rows.map((r) => r.id)));
  const payMap = new Map(pays.map((p) => [p.bookingId, p]));
  return rows.map((b) => ({
    ...b,
    renter: publicOwner(b.renter),
    owner: publicOwner(b.owner),
    payment: payMap.get(b.id) ?? null,
  }));
}

export async function getBookingById(id: string) {
  const b = await db.query.bookings.findFirst({
    where: eq(bookings.id, id),
    with: { equipment: { with: { owner: true } }, renter: true, owner: true, review: true },
  });
  if (!b) return null;
  const payRows = await db.select().from(payments).where(eq(payments.bookingId, id));
  return {
    ...b,
    renter: safeUser(b.renter),
    owner: safeUser(b.owner),
    equipment: { ...b.equipment, owner: safeUser(b.equipment.owner) },
    payment: payRows[0] ?? null,
  };
}

export async function getBlockedRanges(equipmentId: string) {
  const rows = await db
    .select({ start: bookings.startDate, end: bookings.endDate, status: bookings.status })
    .from(bookings)
    .where(and(eq(bookings.equipmentId, equipmentId), inArray(bookings.status, ["pending", "confirmed", "active"])));
  return rows;
}

// ───────────── Owner dashboard stats ─────────────
export async function getOwnerStats(ownerId: string) {
  const [listings, allBookings, payRows, payoutRows] = await Promise.all([
    db.select({ id: equipment.id, status: equipment.status }).from(equipment).where(eq(equipment.ownerId, ownerId)),
    db.select().from(bookings).where(eq(bookings.ownerId, ownerId)),
    db.select().from(payments).where(eq(payments.ownerId, ownerId)),
    db.select().from(payouts).where(eq(payouts.ownerId, ownerId)),
  ]);
  const paid = payRows.filter((p) => p.status === "paid");
  const held = payRows.filter((p) => p.status === "held");
  const withdrawn = payoutRows.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const requested = payoutRows.filter((p) => p.status === "requested").reduce((s, p) => s + p.amount, 0);
  const earned = paid.reduce((s, p) => s + p.payout, 0);
  const available = earned - withdrawn - requested;
  const pending = held.reduce((s, p) => s + p.payout, 0);

  const requests = allBookings.filter((b) => b.status === "pending").length;
  const activeListings = listings.filter((l) => l.status === "active").length;

  // occupancy over the past 90 days
  const since = new Date();
  since.setDate(since.getDate() - 90);
  const sinceStr = since.toISOString().slice(0, 10);
  const usedDays = allBookings
    .filter((b) => ["confirmed", "active", "completed"].includes(b.status) && b.endDate >= sinceStr)
    .reduce((s, b) => {
      const start = b.startDate < sinceStr ? sinceStr : b.startDate;
      return s + daysBetween(start, b.endDate);
    }, 0);
  const occupancy = listings.length ? Math.min(100, Math.round((usedDays / (90 * Math.max(1, activeListings))) * 100)) : 0;

  return {
    earned,
    available: Math.max(0, available),
    pending,
    withdrawn,
    requested,
    requests,
    totalBookings: allBookings.filter((b) => b.status !== "declined" && b.status !== "cancelled").length,
    activeListings,
    pendingListings: listings.filter((l) => l.status === "pending").length,
    occupancy,
  };
}

export async function getRenterStats(renterId: string) {
  const [myBookings, favRows, payRows] = await Promise.all([
    db.select().from(bookings).where(eq(bookings.renterId, renterId)),
    db.select({ id: favorites.id }).from(favorites).where(eq(favorites.userId, renterId)),
    db.select().from(payments).where(eq(payments.renterId, renterId)),
  ]);
  const active = myBookings.filter((b) => ["pending", "confirmed", "active"].includes(b.status)).length;
  const completed = myBookings.filter((b) => b.status === "completed").length;
  const spent = payRows.filter((p) => ["paid", "held"].includes(p.status)).reduce((s, p) => s + p.amount, 0);
  return {
    active,
    completed,
    favorites: favRows.length,
    spent,
    estimatedSavings: Math.round(spent * 2.4), // renting typically avoids ~purchase cost
  };
}

export async function getAdminStats() {
  const [userRows, listingRows, bookingRows, payRows, openDisputes, pendingListings] = await Promise.all([
    db.select({ id: users.id, plan: users.plan, isBlocked: users.isBlocked, fraudFlag: users.fraudFlag }).from(users),
    db.select({ id: equipment.id, status: equipment.status, featured: equipment.featured }).from(equipment),
    db.select({ id: bookings.id, status: bookings.status }).from(bookings),
    db.select().from(payments),
    db.select({ id: disputes.id }).from(disputes).where(eq(disputes.status, "open")),
    db.select({ id: equipment.id }).from(equipment).where(eq(equipment.status, "pending")),
  ]);
  const realized = payRows.filter((p) => p.status === "paid");
  const held = payRows.filter((p) => p.status === "held");
  const revenue = [...realized, ...held].reduce((s, p) => s + p.commission + p.insuranceAmount, 0);
  const paidOut = realized.reduce((s, p) => s + p.payout, 0);
  return {
    users: userRows.length,
    blocked: userRows.filter((u) => u.isBlocked).length,
    flagged: userRows.filter((u) => u.fraudFlag).length,
    listings: listingRows.length,
    activeListings: listingRows.filter((l) => l.status === "active").length,
    pendingListings: pendingListings.length,
    bookings: bookingRows.length,
    disputes: openDisputes.length,
    revenue,
    paidOut,
  };
}

export async function getMonthlySeries(months = 6, ownerId?: string, renterId?: string) {
  const month = sql<string>`to_char(${payments.paidAt}, 'YYYY-MM')`;
  const conds: SQL[] = [eq(payments.status, "paid")];
  if (ownerId) conds.push(eq(payments.ownerId, ownerId));
  if (renterId) conds.push(eq(payments.renterId, renterId));
  const rows = await db
    .select({
      month,
      payout: sql<number>`coalesce(sum(${payments.payout}),0)`,
      platform: sql<number>`coalesce(sum(${payments.commission} + ${payments.insuranceAmount}),0)`,
      amount: sql<number>`coalesce(sum(${payments.amount}),0)`,
      count: sql<number>`count(*)`,
    })
    .from(payments)
    .where(and(...conds))
    .groupBy(month)
    .orderBy(month);
  const map = new Map(rows.map((r) => [r.month, r]));
  const now = new Date();
  const out: Array<{ key: string; label: string; payout: number; platform: number; amount: number; count: number }> = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("ar-MA", { month: "short" }).format(d);
    const found = map.get(key);
    out.push({
      key,
      label,
      payout: Number(found?.payout ?? 0),
      platform: Number(found?.platform ?? 0),
      amount: Number(found?.amount ?? 0),
      count: Number(found?.count ?? 0),
    });
  }
  return out;
}

// ───────────── Messages ─────────────
export async function getConversations(userId: string) {
  const rows = await db.query.messages.findMany({
    where: or(eq(messages.senderId, userId), eq(messages.receiverId, userId)),
    orderBy: [desc(messages.createdAt)],
    with: { sender: true, receiver: true, equipment: true },
  });
  const groups = new Map<string, (typeof rows)[number] & { other: UserRow }>();
  for (const m of rows) {
    const otherId = m.senderId === userId ? m.receiverId : m.senderId;
    const other = m.senderId === userId ? m.receiver : m.sender;
    if (!groups.has(otherId)) groups.set(otherId, { ...m, other });
  }
  return [...groups.values()].map(({ sender, receiver, other, ...g }) => ({
    ...g,
    other: publicOwner(other),
    unread: rows.filter((m) => m.receiverId === userId && m.senderId === other.id && !m.read).length,
  }));
}

export async function getThread(userId: string, otherId: string) {
  const rows = await db.query.messages.findMany({
    where: or(
      and(eq(messages.senderId, userId), eq(messages.receiverId, otherId)),
      and(eq(messages.senderId, otherId), eq(messages.receiverId, userId))
    ),
    orderBy: [asc(messages.createdAt)],
    with: { equipment: true },
  });
  const other = await db.select().from(users).where(eq(users.id, otherId)).limit(1);
  // mark incoming as read
  await db
    .update(messages)
    .set({ read: true })
    .where(and(eq(messages.senderId, otherId), eq(messages.receiverId, userId), eq(messages.read, false)));
  return { messages: rows, other: other[0] ? publicOwner(other[0]) : null };
}

export async function getUnreadCount(userId: string): Promise<number> {
  const rows = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(messages)
    .where(and(eq(messages.receiverId, userId), eq(messages.read, false)));
  return rows[0]?.n ?? 0;
}

export async function getUnreadNotificationsCount(userId: string): Promise<number> {
  const rows = await db.select({ n: sql<number>`count(*)::int` }).from(accountNotifications)
    .where(and(eq(accountNotifications.userId, userId), isNull(accountNotifications.readAt)));
  return rows[0]?.n ?? 0;
}

// ───────────── Recommendations (AI "similar items") ─────────────
export async function getRecommendations(category: string, city: string, excludeId: string, limit = 4) {
  const sameCity = await getListings({ category, city, limit: limit + 2 });
  let recs = sameCity.filter((e) => e.id !== excludeId);
  if (recs.length < limit) {
    const sameCat = await getListings({ category, limit: limit + 4 });
    const seen = new Set(recs.map((r) => r.id));
    for (const e of sameCat) {
      if (e.id !== excludeId && !seen.has(e.id)) {
        recs.push(e);
        seen.add(e.id);
      }
      if (recs.length >= limit) break;
    }
  }
  recs.sort((a, b) => Number(b.featured) - Number(a.featured) || b.views - a.views);
  return recs.slice(0, limit);
}

export async function recalcOwner(ownerId: string) {
  const revs = await db
    .select({ rating: reviews.rating })
    .from(reviews)
    .innerJoin(bookings, eq(reviews.bookingId, bookings.id))
    .where(eq(bookings.ownerId, ownerId));
  const ratingAvg = revs.length ? Math.round((revs.reduce((s, r) => s + r.rating, 0) / revs.length) * 10) / 10 : 0;
  const completed = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(bookings)
    .where(and(eq(bookings.ownerId, ownerId), eq(bookings.status, "completed")));
  await db.update(users).set({ ratingAvg, rentalsCount: completed[0]?.n ?? 0 }).where(eq(users.id, ownerId));
}
