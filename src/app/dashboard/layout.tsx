import { redirect } from "next/navigation";
import { Ban } from "lucide-react";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadCount, getUnreadNotificationsCount } from "@/lib/data";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Logo } from "@/components/Logo";
import { db } from "@/db";
import { users } from "@/db/schema";
import { accountNotifications } from "@/db/schema";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import Link from "next/link";
import { RouteFailure } from "@/components/RouteFailure";
import "./dashboard.css";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  let user;
  try { user = await getCurrentUser(); }
  catch (error) {
    console.error("Operation failed");
    return <main className="min-h-screen bg-[#fafaf9] p-4"><div className="mx-auto max-w-xl"><header className="mb-4 flex items-center gap-3"><Link href="/" className="grid h-10 w-10 place-items-center rounded-xl border border-stone-200 bg-white text-zinc-700">←</Link><h1 className="text-2xl font-black">حسابك</h1></header><RouteFailure message="وقع مشكل فالاتصال بقاعدة البيانات. عاود المحاولة من بعد."/></div></main>;
  }
  if (!user) redirect("/auth/login");

  if (user.isBlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fafaf9] p-6 text-center">
        <Logo />
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 shadow-xs">
          <Ban className="h-10 w-10 text-rose-600" strokeWidth={1.7} />
          <h1 className="mt-3 text-lg font-black text-zinc-900">الحساب موقوف / Compte suspendu</h1>
          <p className="mt-2 text-sm leading-7 text-stone-500">
            تم توقيف هذا الحساب لمخالفة شروط المنصة. تواصل مع الدعم عبر support@localbrico.ma
          </p>
          <Link href="/" className="mt-5 inline-block rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-bold text-white">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const subscriptionNow = new Date();
  if (
    user.plan === "pro" &&
    (user.subscriptionStatus !== "active" || !user.subscriptionEndAt || user.subscriptionEndAt.getTime() <= subscriptionNow.getTime())
  ) {
    await db.update(users).set({ plan: "free", subscriptionStatus: "inactive", subscriptionEndAt: null }).where(eq(users.id, user.id));
  }

  const [unread, notificationUnread, pendingVerifs, moderationNotifications] = await Promise.all([
    getUnreadCount(user.id),
    getUnreadNotificationsCount(user.id),
    user.isAdmin
      ? db
          .select({ n: sql<number>`count(*)::int` })
          .from(users)
          .where(eq(users.identityStatus, "pending"))
      : Promise.resolve([{ n: 0 }]),
    db.select({ id: accountNotifications.id, title: accountNotifications.title, message: accountNotifications.message }).from(accountNotifications).where(and(eq(accountNotifications.userId, user.id), isNull(accountNotifications.readAt))).orderBy(desc(accountNotifications.createdAt)).limit(4),
  ]);

  return (
    <DashboardShell
      user={{
        id: user.id,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role,
        plan: user.plan,
        subscriptionStatus: user.subscriptionStatus,
        subscriptionEndAt: user.subscriptionEndAt?.toISOString() ?? null,
        isAdmin: user.isAdmin,
        verificationStatus: user.verificationStatus,
        identityStatus: user.identityStatus,
        identityRejectionReason: user.identityRejectionReason,
        identityReviewedAt: user.identityReviewedAt?.toISOString() ?? null,
        identityNoticeSeenAt: user.identityNoticeSeenAt?.toISOString() ?? null,
      }}
      unread={unread}
      notificationUnread={notificationUnread}
      pendingVerifications={pendingVerifs[0]?.n ?? 0}
      moderationNotifications={moderationNotifications}
    >
      {children}
    </DashboardShell>
  );
}
