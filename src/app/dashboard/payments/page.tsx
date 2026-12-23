import { Banknote, Clock, Download, Lightbulb, LockKeyhole, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { PageHeader, StatCard, cardCls, Badge } from "@/components/ui";
import { EarningsChart } from "@/components/dashboard/EarningsChart";
import { WithdrawPanel } from "@/components/dashboard/WithdrawPanel";
import { getCurrentUser } from "@/lib/auth";
import { getOwnerStats, getMonthlySeries } from "@/lib/data";
import { db } from "@/db";
import { payouts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { formatDate, formatMad } from "@/lib/utils";
import { getServerLang } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

const payoutStatusMap: Record<string, { label: string; cls: string }> = {
  requested: { label: "قيد المعالجة", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "تم التحويل", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
};

export default async function PaymentsPage() {
  const user = (await getCurrentUser())!;
  const lang = await getServerLang();
  const [stats, series, payoutRows] = await Promise.all([
    getOwnerStats(user.id),
    getMonthlySeries(6, user.id),
    db.select().from(payouts).where(eq(payouts.ownerId, user.id)).orderBy(desc(payouts.createdAt)),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="الأرباح والمدفوعات" description="تابع أرباحك، المبالغ المحتجزة، وطلبات السحب" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={<Wallet className="h-5 w-5" />} label="متاح للسحب" value={formatMad(stats.available, lang)} gradient="from-brand-500 to-emerald-700" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="محتجز (حجوزات مؤكدة)" value={formatMad(stats.pending, lang)} gradient="from-amber-500 to-orange-600" />
        <StatCard icon={<Banknote className="h-5 w-5" />} label="إجمالي الأرباح المحصّلة" value={formatMad(stats.earned, lang)} gradient="from-sky-500 to-blue-700" />
        <StatCard icon={<Download className="h-5 w-5" />} label="تم سحبه" value={formatMad(stats.withdrawn + stats.requested, lang)} sub={`${payoutRows.length} عملية سحب`} gradient="from-violet-500 to-purple-700" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <WithdrawPanel available={stats.available} />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><Lightbulb className="h-4 w-4 text-amber-500" /> كيف تُحسب العمولة؟</h3>
          <ul className="mt-3 space-y-3 text-xs leading-6 text-slate-500">
            <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-black">10%</span> عمولة الخطة المجانية عند اكتمال كل كراء.</li>
            <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[10px] font-black text-brand-700">7%</span> لمشتركي Pro.</li>
            <li className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-black text-white">5%</span> لمشتركي Business.</li>
            <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /> التأمين الاختياري (7%) يُعاد كله لشركة التأمين الشريكة ولا يخصم من أرباحك.</li>
            <li className="flex gap-2"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /> الأموال تبقى محتجزة إلى أن يؤكد المستأجر استلام المعدة.</li>
          </ul>
        </div>
      </div>

      <div className={cardCls + " p-5"}>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-slate-900"><TrendingUp className="h-4 w-4 text-brand-700" /> الأرباح الشهرية</h3>
        <EarningsChart data={series} mode="owner" />
      </div>

      <div className={cardCls + " overflow-hidden"}>
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-black text-slate-900">سجل عمليات السحب</h3>
        </div>
        {payoutRows.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">لا توجد عمليات سحب بعد. أكمل أول كراء واسحب أرباحك.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-right text-xs text-slate-400">
                  <th className="px-5 py-3 font-bold">التاريخ</th>
                  <th className="px-5 py-3 font-bold">المبلغ</th>
                  <th className="px-5 py-3 font-bold">الطريقة</th>
                  <th className="px-5 py-3 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payoutRows.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-semibold text-slate-600">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-3 font-black text-slate-900">{formatMad(p.amount, lang)}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{p.method}</td>
                    <td className="px-5 py-3">
                      <Badge className={payoutStatusMap[p.status]?.cls}>{payoutStatusMap[p.status]?.label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
