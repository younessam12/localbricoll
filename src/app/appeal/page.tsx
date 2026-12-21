import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { appeals } from "@/db/schema";
import { getAppealUser } from "@/lib/appeal-auth";
import { AppealForm } from "@/components/AppealForm";

export const dynamic = "force-dynamic";
export default async function AppealPage() {
  const user = await getAppealUser();
  if (!user) redirect("/auth/login");
  const banAt = user.bannedAt ?? user.createdAt;
  const [existing] = await db.select({ id: appeals.id, status: appeals.status }).from(appeals).where(and(eq(appeals.userId, user.id), eq(appeals.banAt, banAt))).limit(1);
  return <main dir="rtl" className="min-h-[80vh] bg-[#f5f7f6] px-4 py-10"><section className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-9"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-700"><svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3 21 20H3L12 3Z"/><path d="M12 9v5m0 3h.01" strokeLinecap="round"/></svg></div><h1 className="mt-5 text-2xl font-black text-zinc-900">تم حظر الحساب ديالك</h1><p className="mt-2 text-sm leading-7 text-stone-600">الحساب ديالك ما يقدرش يدخل ولا ينشر إعلانات حتى يتراجع القرار.</p><div className="mt-5 rounded-2xl bg-rose-50 p-4"><p className="text-xs font-bold text-rose-700">سبب الحظر</p><p className="mt-1 text-sm leading-7 text-rose-950">{user.banReason || "مخالفة شروط المنصة"}</p><p className="mt-2 text-xs text-rose-700">نهار {banAt.toLocaleDateString("ar-MA")}</p></div><div className="mt-6">{existing ? <p className="rounded-xl bg-amber-50 p-4 text-sm font-bold leading-7 text-amber-900">الطعن ديالك {existing.status === "pending" ? "قيد المراجعة" : existing.status === "accepted" ? "تقبل" : "ترفض"}.</p> : <AppealForm />}</div><Link href="/" className="mt-5 inline-flex text-sm font-bold text-[#14432f]">رجع للرئيسية</Link></section></main>;
}
