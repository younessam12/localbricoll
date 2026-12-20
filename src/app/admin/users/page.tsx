import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
const labels: Record<string, string> = { unverified: "غير مؤكدة", pending: "قيد المراجعة", verified: "مؤكدة", rejected: "مرفوضة" };
const colors: Record<string, string> = { unverified: "bg-stone-100 text-stone-700", pending: "bg-amber-50 text-amber-800", verified: "bg-emerald-50 text-emerald-800", rejected: "bg-rose-50 text-rose-800" };

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  if (!await getAdminSession()) redirect("/admin-access");
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, status: users.identityStatus, createdAt: users.createdAt, reason: users.identityRejectionReason })
    .from(users).where(query ? or(ilike(users.name, `%${query}%`), ilike(users.email, `%${query}%`)) : undefined).orderBy(desc(users.createdAt));
  return <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8"><div className="flex flex-wrap items-center justify-between gap-3"><div><Link href="/admin" className="text-sm font-bold text-[#e47724]">لوحة الإدارة</Link><h1 className="mt-2 text-2xl font-black text-zinc-900">المستخدمين</h1></div><span className="text-sm text-stone-500">{rows.length} حساب</span></div><form className="mt-5 flex gap-2"><input name="q" defaultValue={query} placeholder="قلب بالاسم ولا البريد الإلكتروني" className="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 text-sm outline-none focus:border-[#14432f]"/><button className="rounded-xl bg-[#14432f] px-5 text-sm font-bold text-white">قلب</button></form><div className="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">{rows.length ? <div className="divide-y divide-stone-100">{rows.map((row) => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"><div className="min-w-0"><h2 className="font-bold text-zinc-900">{row.name}</h2><p className="mt-1 break-all text-sm text-stone-500" dir="ltr">{row.email}</p><p className="mt-1 text-xs text-stone-400">تسجل نهار {new Date(row.createdAt).toLocaleDateString("ar-MA")}</p>{row.status === "rejected" && row.reason && <p className="mt-2 text-xs text-rose-700">السبب: {row.reason}</p>}</div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${colors[row.status] ?? colors.unverified}`}>{labels[row.status] ?? labels.unverified}</span></article>)}</div> : <p className="p-10 text-center text-sm text-stone-500">ما لقيناش حسابات بهاد البحث.</p>}</div></main>;
}
