import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accountNotifications, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { NotificationList, type NotificationRow } from "@/components/NotificationList";
import { ReturnButton } from "@/components/ReturnButton";
import { RouteFailure } from "@/components/RouteFailure";
import { getServerLang } from "@/lib/i18n-server";
import { uiText } from "@/lib/ui-translations";

export const dynamic = "force-dynamic";
export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const lang = await getServerLang();
  const t = uiText[lang];
  const { from } = await searchParams;
  let current;
  try { current = await getCurrentUser(); }
  catch (error) { console.error("Notifications auth lookup failed:", error); return <main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-8"><header className="mb-5 flex items-center gap-3"><ReturnButton fallback="/"/><h1 className="text-2xl font-black text-zinc-900">{t.notifications}</h1></header><RouteFailure message={t.pageLoadError}/></main>; }
  if (!current) redirect("/auth/login?next=%2Fnotifications");
  let initialRows: NotificationRow[] | null = null;
  try {
    const rows = await db.select({ id: accountNotifications.id, title: accountNotifications.title, message: accountNotifications.message, type: accountNotifications.type, href: accountNotifications.href, readAt: accountNotifications.readAt, createdAt: accountNotifications.createdAt, actorId: users.id, actorName: users.name, actorAvatar: users.avatarUrl, identityStatus: users.identityStatus })
      .from(accountNotifications).leftJoin(users, eq(users.id, accountNotifications.actorId)).where(eq(accountNotifications.userId, current.id)).orderBy(desc(accountNotifications.createdAt)).limit(100);
    initialRows = rows.map((row) => ({ ...row, readAt: row.readAt?.toISOString() ?? null, createdAt: row.createdAt.toISOString() }));
  } catch (error) {
    console.error("Notifications query failed for account:", current.id, error);
  }
  return <main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-6 sm:py-10"><header className="mb-5 flex items-center gap-3"><ReturnButton fallback={from || "/"}/><div><p className="text-xs font-bold text-[#e47724]">{t.account}</p><h1 className="mt-1 text-2xl font-black text-zinc-900">{t.notifications}</h1></div></header>{initialRows ? <NotificationList initialRows={initialRows}/> : <RouteFailure message={t.notificationLoadError}/>}</main>;
}
