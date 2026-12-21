import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { appeals, reports, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminAppealsClient, type AdminAppealRow } from "@/components/admin/AdminAppealsClient";

export const dynamic = "force-dynamic";
export default async function AdminAppealsPage() {
  if (!await getAdminSession()) redirect("/admin-access");
  const rows = await db.select({ id: appeals.id, userId: users.id, name: users.name, email: users.email, message: appeals.message, banReason: users.banReason, bannedAt: appeals.banAt, createdAt: appeals.createdAt, status: appeals.status }).from(appeals).innerJoin(users, eq(users.id, appeals.userId)).where(eq(appeals.status, "pending")).orderBy(desc(appeals.createdAt));
  const reportCounts = await Promise.all(rows.map(async (row) => { const [count] = await db.select({ n: sql<number>`count(*)::int` }).from(reports).where(eq(reports.reportedUserId, row.userId)); return count?.n ?? 0; }));
  const mapped: AdminAppealRow[] = rows.map((row, index) => ({ ...row, bannedAt: row.bannedAt.toISOString(), createdAt: row.createdAt.toISOString(), reportCount: reportCounts[index] }));
  return <main dir="rtl" className="mx-auto max-w-5xl px-4 py-8"><Link href="/admin" className="text-sm font-bold text-[#e47724]">لوحة الإدارة</Link><h1 className="mt-2 text-2xl font-black text-zinc-900">الطعون</h1><p className="mt-1 text-sm text-stone-500">{mapped.length} طعن كيتسنى المراجعة.</p><div className="mt-5"><AdminAppealsClient initialRows={mapped}/></div></main>;
}
