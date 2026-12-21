import Link from "next/link";
import { redirect } from "next/navigation";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { equipment, listingComments, reports, users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminReportsClient, type AdminReportRow } from "@/components/admin/AdminReportsClient";

export const dynamic = "force-dynamic";
export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!await getAdminSession()) redirect("/admin-access");
  const { status: selected = "open" } = await searchParams;
  const reportedUser = alias(users, "reported_user");
  const statusFilter = ["open", "reviewed", "action_taken", "dismissed"].includes(selected) ? selected : "open";
  const rows = await db.select({ id: reports.id, reason: reports.reason, details: reports.details, evidenceUrls: reports.evidenceUrls, status: reports.status, createdAt: reports.createdAt, listingId: reports.listingId, commentId: reports.commentId, commentBody: listingComments.body, adminNote: reports.adminNote, reporterId: users.id, reporterName: users.name, reporterEmail: users.email, reportedUserId: reportedUser.id, reportedName: reportedUser.name, reportedEmail: reportedUser.email, listingTitle: equipment.title })
    .from(reports).innerJoin(users, eq(users.id, reports.reporterId)).innerJoin(reportedUser, eq(reportedUser.id, reports.reportedUserId)).leftJoin(equipment, eq(equipment.id, reports.listingId)).leftJoin(listingComments, eq(listingComments.id, reports.commentId))
    .where(statusFilter === "all" ? undefined : eq(reports.status, statusFilter)).orderBy(desc(reports.createdAt));
  const history = await Promise.all(rows.map(async (row) => { const [count] = await db.select({ n: sql<number>`count(*)::int` }).from(reports).where(and(eq(reports.reportedUserId, row.reportedUserId), ne(reports.id, row.id))); return count?.n ?? 0; }));
  const mapped: AdminReportRow[] = rows.map((row, index) => ({ ...row, evidenceUrls: row.evidenceUrls ?? [], createdAt: row.createdAt.toISOString(), previousReports: history[index] }));
  const [openRow] = await db.select({ n: sql<number>`count(*)::int` }).from(reports).where(eq(reports.status, "open"));
  return <main dir="rtl" className="mx-auto max-w-7xl px-4 py-8"><header className="flex flex-wrap items-end justify-between gap-3"><div><Link href="/admin" className="text-sm font-bold text-[#e47724]">لوحة الإدارة</Link><h1 className="mt-2 text-2xl font-black text-zinc-900">البلاغات <span className="ms-1 rounded-full bg-rose-100 px-2 py-0.5 text-sm text-rose-800">{openRow?.n ?? 0}</span></h1></div><nav className="flex flex-wrap gap-2">{[["open","مفتوحة"],["reviewed","تراجعات"],["action_taken","تم الإجراء"],["dismissed","متجاهلة"],["all","الكل"]].map(([value,label])=><Link key={value} href={`/admin/reports?status=${value}`} className={`rounded-xl px-3 py-2 text-xs font-bold ${statusFilter===value?"bg-[#14432f] text-white":"border border-stone-200 bg-white text-stone-600"}`}>{label}</Link>)}</nav></header><div className="mt-5"><AdminReportsClient initialRows={mapped}/></div></main>;
}
