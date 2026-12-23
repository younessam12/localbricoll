"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, MapPin, Package, Pencil, Plus, Star, Trash2, TrendingUp } from "lucide-react";
import { SmartImage } from "@/components/Media";
import { Badge, EmptyState, Button } from "@/components/ui";
import { CATEGORY_MAP, EQUIPMENT_STATUS } from "@/lib/constants";
import { cn, formatMad } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

type Managed = {
  id: string;
  title: string;
  category: string;
  city: string;
  priceDay: number;
  status: string;
  featured: boolean;
  images: string[];
  views: number;
  ratingAvg: number;
  reviewCount: number;
  rejectionReason?: string | null;
};

export function EquipmentManager({ items }: { items: Managed[] }) {
  const { lang } = useLang();
  const router = useRouter();
  const [local, setLocal] = useState(items);
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function patch(id: string, body: Record<string, unknown>) {
    setBusyId(id);
    const res = await fetch(`/api/equipment/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusyId(null);
    if (res.ok) router.refresh();
  }

  function remove(id: string) {
    if (!confirm("حذف الإعلان نهائياً؟ لا يمكن التراجع عن هذا الإجراء.")) return;
    setBusyId(id);
    startTransition(async () => {
      const res = await fetch(`/api/equipment/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLocal((l) => l.filter((i) => i.id !== id));
        router.refresh();
      }
      setBusyId(null);
    });
  }

  if (local.length === 0) {
    return (
      <EmptyState
        icon={<Package className="h-7 w-7" />}
        title="لم تنشر أي معدة بعد"
        description="حوّل معداتك غير المستعملة إلى مصدر دخل. النشر مجاني ولا يستغرق أكثر من دقيقتين."
        action={
          <Link href="/dashboard/equipment/new" className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">
            <Plus className="h-4 w-4" /> إضافة أول معدة
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {local.map((it) => {
        const cat = CATEGORY_MAP[it.category];
        return (
          <div key={it.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className="flex flex-wrap gap-4">
              <Link href={`/equipment/${it.id}`}>
                <SmartImage src={it.images[0]} alt={it.title} gradient={cat?.gradient} className="h-24 w-32 rounded-xl" imgClassName="rounded-xl" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/equipment/${it.id}`} className="line-clamp-1 text-sm font-black text-slate-900 hover:text-brand-700">
                    {it.title}
                  </Link>
                  <Badge className={EQUIPMENT_STATUS[it.status]?.classes}>{EQUIPMENT_STATUS[it.status]?.label}</Badge>
                  {it.featured && <Badge className="border-0 bg-amber-100 text-amber-800"><Star className="h-3 w-3 fill-current" /> مميز</Badge>}
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">{cat?.name} · <MapPin className="h-3.5 w-3.5" /> {it.city}</p>
                {it.status === "rejected" && it.rejectionReason && (
                  <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">سبب الرفض: {it.rejectionReason}</p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="font-black text-brand-700">{formatMad(it.priceDay, lang)} / {lang === "ar" ? "نهار" : lang === "fr" ? "jour" : "day"}</span>
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {it.views}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {it.ratingAvg.toFixed(1)} ({it.reviewCount})
                  </span>
                </div>
              </div>
              <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
                <Link href={`/dashboard/equipment/${it.id}/edit`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50">
                  <Pencil className="h-3.5 w-3.5" /> تعديل
                </Link>
                {!it.featured && it.status === "active" && (
                  <button
                    onClick={() => patch(it.id, { action: "boost", cost: 50 })}
                    disabled={busyId === it.id || pending}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                  >
                    <TrendingUp className="h-3.5 w-3.5" /> إبراز الإعلان (50 د)
                  </button>
                )}
                <button
                  onClick={() => remove(it.id)}
                  disabled={busyId === it.id}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> حذف
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
