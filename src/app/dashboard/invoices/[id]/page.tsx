import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { Logo } from "@/components/Logo";
import { SmartImage } from "@/components/Media";
import { Badge } from "@/components/ui";
import { getBookingById } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORY_MAP, PAYMENT_STATUS } from "@/lib/constants";
import { formatDate, formatMad } from "@/lib/utils";
import { getServerLang } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export default async function InvoicePage({ params }: Ctx) {
  const lang = await getServerLang();
  const user = (await getCurrentUser())!;
  const { id } = await params;
  const b = await getBookingById(id);
  if (!b) notFound();
  if (b.renterId !== user.id && b.ownerId !== user.id && !user.isAdmin) redirect("/dashboard/invoices");

  const cat = CATEGORY_MAP[b.equipment.category];
  const invoiceNo = `RT-${b.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="no-print mb-5 flex items-center justify-between">
        <Link href="/dashboard/invoices" className="text-sm font-bold text-slate-500 hover:text-brand-700">
          ← العودة للفواتير
        </Link>
        <PrintButton />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-slate-400">منصة كراء المعدات بين الأفراد والشركات</p>
            <p className="text-xs text-slate-400">الدار البيضاء، المغرب · support@localbrico.ma</p>
          </div>
          <div className="text-left">
            <h1 className="text-2xl font-black text-slate-900">فاتورة</h1>
            <p className="mt-1 font-mono text-xs font-bold text-slate-500" dir="ltr">{invoiceNo}</p>
            {b.payment && <Badge className={"mt-2 " + (PAYMENT_STATUS[b.payment.status]?.classes ?? "")}>{PAYMENT_STATUS[b.payment.status]?.label}</Badge>}
          </div>
        </div>

        <div className="grid gap-6 py-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-black uppercase text-slate-400">مستلم الفاتورة</p>
            <p className="mt-1 text-sm font-extrabold text-slate-900">{b.renter.name}</p>
            <p className="text-xs text-slate-500">{b.renter.city ?? "—"}</p>
            <p className="text-xs text-slate-500">{b.renter.phone ?? b.renter.email}</p>
          </div>
          <div className="sm:text-left">
            <p className="text-[11px] font-black uppercase text-slate-400">مزوّد الخدمة (المالك)</p>
            <p className="mt-1 text-sm font-extrabold text-slate-900">{b.owner.name}</p>
            <p className="text-xs text-slate-500">{b.owner.city ?? "—"}</p>
            <p className="mt-2 text-[11px] text-slate-400">تاريخ الإصدار: {formatDate(b.createdAt)}</p>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
          <SmartImage src={b.equipment.images[0]} alt={b.equipment.title} gradient={cat?.gradient} className="h-16 w-20 rounded-xl" />
          <div>
            <p className="text-sm font-black text-slate-900">{b.equipment.title}</p>
            <p className="text-xs text-slate-400">
              {cat?.name} · من {formatDate(b.startDate)} إلى {formatDate(b.endDate)} · {b.days} يوم كراء
            </p>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-slate-200 text-right text-xs text-slate-400">
              <th className="py-2.5 font-bold">الوصف</th>
              <th className="py-2.5 text-center font-bold">العدد</th>
              <th className="py-2.5 text-left font-bold">المبلغ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="py-3 font-semibold text-slate-700">مبلغ الكراء ({b.days} يوم، التعرفة اليومية/الأسبوعية/الشهرية)</td>
              <td className="py-3 text-center text-slate-500">1</td>
              <td className="py-3 text-left font-bold text-slate-900">{formatMad(b.subtotal, lang)}</td>
            </tr>
            {b.insuranceAmount > 0 && (
              <tr>
                <td className="py-3 font-semibold text-slate-700">تأمين شامل ضد التلف والضياع (7%)</td>
                <td className="py-3 text-center text-slate-500">1</td>
                <td className="py-3 text-left font-bold text-slate-900">{formatMad(b.insuranceAmount, lang)}</td>
            </tr>
            )}
            <tr>
              <td className="py-3 font-semibold text-slate-700">عمولة المنصة</td>
              <td className="py-3 text-center text-slate-500">—</td>
              <td className="py-3 text-left font-bold text-emerald-600">مجانية للمستأجر</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-4 flex justify-end">
          <div className="w-full max-w-xs rounded-2xl bg-brand-900 p-5 text-white">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-white/70">المجموع شامل الضرائب</span>
              <span className="text-xl font-black">{formatMad(b.total, lang)}</span>
            </div>
            {b.payment && <p className="mt-2 text-[11px] text-white/60">طريقة الأداء: {b.payment.method}</p>}
          </div>
        </div>

        <div className="mt-10 grid gap-8 border-t border-slate-200 pt-8 text-xs text-slate-400 sm:grid-cols-2">
          <div>
            <p className="font-black text-slate-600">شروط الكراء</p>
            <p className="mt-1.5 leading-6">
              هذه الفاتورة صادرة إلكترونياً من منصة LocalBrico. الدفع محتجز حتى تأكيد استلام المعدة. التأمين الاختياري يغطي
              التلف والضياع حسب بنود العقد. أي نزاع يُعالج عبر المنصة خلال 24 ساعة.
            </p>
          </div>
          <div className="sm:text-left">
            <p className="font-black text-slate-600">توقيع المستلم</p>
            <div className="mt-6 h-10 border-b border-dashed border-slate-300" />
            <p className="mt-2">{b.renter.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
