import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { reports, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminUsersClient, type ModeratedUser } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";
export default async function AdminUsersPage() {
  if (!await getAdminSession()) redirect("/admin-access");
  const [allUsers, counts] = await Promise.all([
    db.select({ id: users.id, name: users.name, email: users.email, city: users.city, accountStatus: users.accountStatus, identityStatus: users.identityStatus, banReason: users.banReason }).from(users).orderBy(desc(users.createdAt)),
    db.select({ userId: reports.reportedUserId, count: sql<number>`count(*)::int` }).from(reports).groupBy(reports.reportedUserId),
  ]);
  const byUser = new Map(counts.map((row) => [row.userId, row.count]));
  const rows: ModeratedUser[] = allUsers.map((row) => ({ ...row, reportCount: byUser.get(row.id) ?? 0 }));
  return <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8"><div className="mb-5"><Link href="/admin" className="text-sm font-bold text-[#e47724]">لوحة الإدارة</Link><h1 className="mt-2 text-2xl font-black text-zinc-900">المستخدمين</h1><p className="mt-1 text-sm text-stone-500">{rows.length} حساب مسجل</p></div><AdminUsersClient initialRows={rows}/></main>;
}
