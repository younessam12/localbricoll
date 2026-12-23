"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, MapPin, XCircle, ShieldAlert } from "lucide-react";
import { SmartImage } from "@/components/Media";
import { Badge, Button } from "@/components/ui";
import { CATEGORY_MAP, EQUIPMENT_STATUS } from "@/lib/constants";
import { cn, formatMad } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

export type ModerationItem = {
  id: string;
  title: string;
  category: string;
  city: string;
  priceDay: number;
  status: string;
  featured: boolean;
  images: string[];
  views: number;
  ownerName: string;
  ownerPlan: string;
  ownerRating: number;
  ownerListings: number;
  marketRatio: number; // price / category average
  createdAt: string;
};

const rejectReasons = [
  "صور غير واضحة أو لا تطابق المعدة",
  "وصف ناقص أو مضلل",
  "سعر غير منطقي (احتيال محتمل)",
  "مادة ممنوعة أو خارج التصنيفات",
  "معلومات اتصال خارج المنصة",
];

export function ModerationClient({ pending, all }: { pending: ModerationItem[]; all: ModerationItem[] }) {
  const { lang } = useLang();
  const router = useRouter();
  const [list, setList] = useState(pending);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState(rejectReasons[0]);
  const [busy, setBusy] = useState<string | null>(null);

  async function moderate(item: ModerationItem, status: "active" | "rejected", customReason?: string) {
    setBusy(item.id + status);
    const res = await fetch(`/api/equipment/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, rejectionReason: customReason }),
    });
    setBusy(null);
    if (res.ok) {
      setList((l) => l.filter((x) => x.id !== item.id));
      setRejecting(null);
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-900">
            <ShieldAlert className="h-4 w-4 text-amber-500" /> قائمة الانتظار ({list.length})
          </h2>
        </div>
        {list.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-10 text-center text-sm font-bold text-emerald-700">
            <CheckCircle2 className="mr-1 inline h-4 w-4" /> رائع! لا توجد إعلانات بانتظار المراجعة.
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((it) => {
              const cat = CATEGORY_MAP[it.category];
              const suspicious = it.marketRatio < 0.5;
              return (
                <div key={it.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap gap-4">
                    <SmartImage src={it.images[0]} alt={it.title} gradient={cat?.gradient} className="h-24 w-32 rounded-xl" imgClassName="rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-slate-900">{it.title}</p>
                        {suspicious && <Badge className="border-0 bg-rose-100 text-rose-700"><AlertTriangle className="h-3 w-3" /> سعر أقل بـ {Math.round((1 - it.marketRatio) * 100)}% من السوق</Badge>}
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">{cat?.name} · <MapPin className="h-3.5 w-3.5" /> {it.city} · <b className="text-brand-700">{formatMad(it.priceDay, lang)} / {lang === "ar" ? "نهار" : lang === "fr" ? "jour" : "day"}</b></p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        المالك: {it.ownerName} ({it.ownerPlan}) · تقييم {it.ownerRating.toFixed(1)} · {it.ownerListings} إعلان
                      </p>
                    </div>
                    <div className="flex w-full flex-col gap-1.5 sm:w-auto">
                      {rejecting === it.id ? (
                        <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                          <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none">
                            {rejectReasons.map((r) => <option key={r}>{r}</option>)}
                          </select>
                          <div className="flex gap-1.5">
                            <Button variant="danger" className="flex-1 !px-2 !py-1.5 !text-xs" loading={busy === it.id + "rejected"} onClick={() => moderate(it, "rejected", reason)}>
                              تأكيد الرفض
                            </Button>
                            <button onClick={() => setRejecting(null)} className="rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500">إلغاء</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-1.5">
                          <Button className="!px-3 !py-1.5 !text-xs" loading={busy === it.id + "active"} onClick={() => moderate(it, "active")}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> اعتماد
                          </Button>
                          <Button variant="secondary" className="!px-3 !py-1.5 !text-xs text-rose-600" onClick={() => setRejecting(it.id)}>
                            <XCircle className="h-3.5 w-3.5" /> رفض
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-black text-slate-900">كل الإعلانات الأخيرة ({all.length})</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 text-slate-400">
              <tr>
                <th className="px-4 py-3 font-bold">المعدة</th>
                <th className="px-4 py-3 font-bold">المالك</th>
                <th className="px-4 py-3 font-bold">السعر</th>
                <th className="px-4 py-3 font-bold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {all.map((it) => {
                const cat = CATEGORY_MAP[it.category];
                return (
                  <tr key={it.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="line-clamp-1 max-w-56 font-bold text-slate-800">{it.title}</p>
                      <p className="text-[10px] text-slate-400">{cat?.name} · {it.city}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-600">{it.ownerName}</td>
                    <td className="px-4 py-3 font-black text-brand-700">{formatMad(it.priceDay, lang)}</td>
                    <td className="px-4 py-3">
                      <Badge className={EQUIPMENT_STATUS[it.status]?.classes}>{EQUIPMENT_STATUS[it.status]?.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
