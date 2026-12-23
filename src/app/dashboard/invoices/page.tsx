import Link from "next/link";
import { Download, FileText, Receipt } from "lucide-react";
import { PageHeader, EmptyState, Badge } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getBookingsFor } from "@/lib/data";
import { PAYMENT_STATUS } from "@/lib/constants";
import { formatDate, formatMad } from "@/lib/utils";
import { getServerLang } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const user = (await getCurrentUser())!;
  const lang = await getServerLang();
  const bookings = await getBookingsFor(user.id, "renter");
  const invoiced = bookings
    .filter((b) => b.payment)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="الفواتير" description="حمّل فواتير كراءاتك بصيغة PDF (طباعة)" />

      {invoiced.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-7 w-7" />}
          title="لا توجد فواتير بعد"
          description="ستظهر هنا فواتير كل كراء مكتمل، ويمكنك تحميلها بصيغة PDF."
          action={
            <Link href="/equipment" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">
              تصفح المعدات
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {invoiced.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-black text-slate-900">{b.equipment.title}</p>
                <p className="text-[11px] text-slate-400">
                  فاتورة RT-{b.id.slice(0, 8).toUpperCase()} · {formatDate(b.startDate)} ← {formatDate(b.endDate)}
                </p>
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-slate-900">{formatMad(b.total, lang)}</p>
                {b.payment && <Badge className={PAYMENT_STATUS[b.payment.status]?.classes ?? ""}>{PAYMENT_STATUS[b.payment.status]?.label}</Badge>}
              </div>
              <Link
                href={`/dashboard/invoices/${b.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> PDF
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
