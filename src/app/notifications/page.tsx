import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accountNotifications, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { NotificationList, type NotificationRow } from "@/components/NotificationList";

export const dynamic = "force-dynamic";
export default async function NotificationsPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/auth/login?next=%2Fnotifications");
  const rows = await db.select({ id: accountNotifications.id, title: accountNotifications.title, message: accountNotifications.message, type: accountNotifications.type, href: accountNotifications.href, readAt: accountNotifications.readAt, createdAt: accountNotifications.createdAt, actorId: users.id, actorName: users.name, actorAvatar: users.avatarUrl, identityStatus: users.identityStatus })
    .from(accountNotifications).leftJoin(users, eq(users.id, accountNotifications.actorId)).where(eq(accountNotifications.userId, current.id)).orderBy(desc(accountNotifications.createdAt)).limit(100);
  const initialRows: NotificationRow[] = rows.map((row) => ({ ...row, readAt: row.readAt?.toISOString() ?? null, createdAt: row.createdAt.toISOString() }));
  return <main dir="rtl" className="mx-auto max-w-3xl px-4 py-8 sm:py-12"><header className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold text-[#e47724]">حسابك</p><h1 className="mt-1 text-2xl font-black text-zinc-900">الإشعارات</h1></div><NotificationList initialRows={initialRows}/></header></main>;
}
