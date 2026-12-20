import { desc, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  activityLogs,
  bookings,
  equipment,
  identityVerifications,
  messages,
  users,
} from "@/db/schema";
import { getAdminSession, getOrInitAdminConfig } from "@/lib/admin-auth";
import { getSiteConfig } from "@/lib/site-config";
import { AdminAccessLogin } from "@/components/admin/AdminAccessLogin";
import { AdminPanelClient, type AdminDashboardData } from "@/components/admin/AdminPanelClient";

export const dynamic = "force-dynamic";

export default async function SecretAdminAccessPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminAccessLogin />;
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);

  const [
    config,
    siteConfig,
    allUsers,
    allVerifications,
    allEquipment,
    allBookings,
    allMessages,
    recentLogs,
    todayVisitsRow,
    totalVisitsRow,
    onlineUsersRow,
  ] = await Promise.all([
    getOrInitAdminConfig(),
    getSiteConfig(),
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.query.identityVerifications.findMany({
      with: { user: true },
      orderBy: [desc(identityVerifications.createdAt)],
    }),
    db.query.equipment.findMany({
      with: { owner: true },
      orderBy: [desc(equipment.createdAt)],
    }),
    db.query.bookings.findMany({
      with: { equipment: true, renter: true, owner: true },
      orderBy: [desc(bookings.createdAt)],
    }),
    db.query.messages.findMany({
      with: { sender: true, receiver: true, equipment: true },
      orderBy: [desc(messages.createdAt)],
      limit: 100,
    }),
    db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(120),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(activityLogs)
      .where(gte(activityLogs.createdAt, startOfDay)),
    db.select({ n: sql<number>`count(*)::int` }).from(activityLogs),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(users)
      .where(gte(users.lastSeenAt, fiveMinsAgo)),
  ]);

  const listingCountByOwner = new Map<string, number>();
  for (const eqItem of allEquipment) {
    listingCountByOwner.set(eqItem.ownerId, (listingCountByOwner.get(eqItem.ownerId) ?? 0) + 1);
  }
  const bookingCountByRenter = new Map<string, number>();
  for (const b of allBookings) {
    bookingCountByRenter.set(b.renterId, (bookingCountByRenter.get(b.renterId) ?? 0) + 1);
  }

  // Build 6-month activity chart
  const now = new Date();
  const months: Array<{ key: string; label: string; users: number; equipment: number; bookings: number }> = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("en-US", { month: "short" }).format(d);
    months.push({ key, label, users: 0, equipment: 0, bookings: 0 });
  }
  const monthMap = new Map(months.map((m) => [m.key, m]));
  for (const u of allUsers) {
    const k = u.createdAt.toISOString().slice(0, 7);
    const slot = monthMap.get(k);
    if (slot) slot.users += 1;
  }
  for (const e of allEquipment) {
    const k = e.createdAt.toISOString().slice(0, 7);
    const slot = monthMap.get(k);
    if (slot) slot.equipment += 1;
  }
  for (const b of allBookings) {
    const k = b.createdAt.toISOString().slice(0, 7);
    const slot = monthMap.get(k);
    if (slot) slot.bookings += 1;
  }

  const payload: AdminDashboardData = {
    adminEmail: config.email,
    siteConfig,
    stats: {
      totalUsers: allUsers.length,
      verifiedUsers: allUsers.filter((u) => u.verificationStatus === "verified").length,
      pendingUsers: allUsers.filter((u) => u.verificationStatus === "pending").length,
      totalEquipment: allEquipment.length,
      totalBookings: allBookings.length,
      totalMessages: allMessages.length,
      totalVisits: totalVisitsRow[0]?.n ?? 0,
      todayVisits: todayVisitsRow[0]?.n ?? 0,
      onlineUsers: onlineUsersRow[0]?.n ?? 0,
    },
    chartSeries: months,
    activityLogs: recentLogs.map((l) => ({
      id: l.id,
      eventType: l.eventType,
      path: l.path,
      userId: l.userId,
      userName: l.userName,
      userEmail: l.userEmail,
      ip: l.ip,
      userAgent: l.userAgent,
      meta: l.meta,
      createdAt: l.createdAt.toISOString(),
    })),
    verifications: allVerifications.map((v) => ({
      id: v.id,
      userId: v.userId,
      documentType: v.documentType,
      idFrontImage: v.idFrontImage,
      idBackImage: v.idBackImage,
      selfieImage: v.selfieImage,
      status: v.status,
      rejectionReason: v.rejectionReason,
      createdAt: v.createdAt.toISOString(),
      user: {
        id: v.user.id,
        name: v.user.name,
        email: v.user.email,
        phone: v.user.phone,
        city: v.user.city,
        role: v.user.role,
        verificationStatus: v.user.verificationStatus,
      },
    })),
    equipmentList: allEquipment.map((e) => ({
      id: e.id,
      title: e.title,
      category: e.category,
      city: e.city,
      priceDay: e.priceDay,
      status: e.status,
      featured: e.featured,
      views: e.views,
      image: e.images[0] ?? null,
      createdAt: e.createdAt.toISOString(),
      ownerName: e.owner.name,
      ownerEmail: e.owner.email,
      ownerVerified: e.owner.verificationStatus === "verified",
    })),
    bookingsList: allBookings.map((b) => ({
      id: b.id,
      equipmentTitle: b.equipment.title,
      renterName: b.renter.name,
      renterEmail: b.renter.email,
      ownerName: b.owner.name,
      startDate: b.startDate,
      endDate: b.endDate,
      days: b.days,
      total: b.total,
      status: b.status,
      createdAt: b.createdAt.toISOString(),
    })),
    messagesList: allMessages.map((m) => ({
      id: m.id,
      senderName: m.sender.name,
      senderEmail: m.sender.email,
      receiverName: m.receiver.name,
      receiverEmail: m.receiver.email,
      equipmentTitle: m.equipment?.title ?? null,
      content: m.content,
      read: m.read,
      createdAt: m.createdAt.toISOString(),
    })),
    usersList: allUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      city: u.city,
      role: u.role,
      plan: u.plan,
      isBlocked: u.isBlocked,
      verificationStatus: u.verificationStatus,
      lastSeenAt: u.lastSeenAt ? u.lastSeenAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
      listingsCount: listingCountByOwner.get(u.id) ?? 0,
      bookingsCount: bookingCountByRenter.get(u.id) ?? 0,
    })),
  };

  return <AdminPanelClient initialData={payload} />;
}
