import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { appeals, reports } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const items = [
  ["/admin", "نظرة عامة"],
  ["/admin/verifications", "تأكيد الهوية"],
  ["/admin/reports", "البلاغات"],
  ["/admin/appeals", "الطعون"],
  ["/admin/users", "المستخدمين"],
] as const;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin-access");
  const [openReports, pendingAppeals] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(reports).where(eq(reports.status, "open")),
    db.select({ count: sql<number>`count(*)::int` }).from(appeals).where(eq(appeals.status, "pending")),
  ]);
  return <div dir="rtl" className="min-h-screen bg-[#f7f8f6] lg:flex">
    <aside className="border-b border-stone-200 bg-white p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-l lg:p-5">
      <Link href="/admin" className="block text-lg font-black text-[#14432f]">إدارة LocalBrico</Link>
      <nav aria-label="تنقل الإدارة" className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {items.map(([href, label]) => <Link key={href} href={href} className="inline-flex min-h-10 shrink-0 items-center justify-between gap-3 rounded-xl px-3 text-sm font-bold text-stone-700 hover:bg-[#edf4ef] hover:text-[#14432f]">
          {label}
          {href === "/admin/reports" && (openReports[0]?.count ?? 0) > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1.5 text-[10px] text-white">{openReports[0].count}</span>}
          {href === "/admin/appeals" && (pendingAppeals[0]?.count ?? 0) > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber-600 px-1.5 text-[10px] text-white">{pendingAppeals[0].count}</span>}
        </Link>)}
      </nav>
    </aside>
    <div className="min-w-0 flex-1">{children}</div>
  </div>;
}
