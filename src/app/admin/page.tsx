import Link from "next/link";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  if (!await getAdminSession()) redirect("/admin-access");
  const [total, pending, verified, rejected] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(users),
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(eq(users.identityStatus, "pending")),
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(eq(users.identityStatus, "verified")),
    db.select({ count: sql<number>`count(*)::int` }).from(users).where(eq(users.identityStatus, "rejected")),
  ]);
  const cards = [["المستخدمين", total[0]?.count ?? 0], ["طلبات كيتراجعو", pending[0]?.count ?? 0], ["هويات مؤكدة", verified[0]?.count ?? 0], ["طلبات مرفوضة", rejected[0]?.count ?? 0]] as const;
  return <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8 sm:py-12"><header><p className="text-sm font-bold text-[#e47724]">LocalBrico</p><h1 className="mt-2 text-3xl font-black text-zinc-900">لوحة الإدارة</h1><p className="mt-2 text-sm text-stone-600">نظرة على الحسابات وطلبات تأكيد الهوية.</p></header><section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value]) => <article key={label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><p className="text-sm text-stone-500">{label}</p><p className="mt-2 text-3xl font-black text-[#14432f]">{value}</p></article>)}</section><section className="mt-6 grid gap-4 md:grid-cols-2"><Link href="/admin/verifications" className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:border-[#14432f]"><h2 className="font-black text-zinc-900">مراجعة تأكيد الهوية</h2><p className="mt-2 text-sm leading-6 text-stone-600">شوف الوثائق ونتائج التحليل، وقبل الطلب ولا رفضو مع السبب.</p></Link><Link href="/admin/users" className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:border-[#14432f]"><h2 className="font-black text-zinc-900">المستخدمين</h2><p className="mt-2 text-sm leading-6 text-stone-600">قلب على الحسابات وشوف حالة تأكيد الهوية ديالهم.</p></Link></section></main>;
}
