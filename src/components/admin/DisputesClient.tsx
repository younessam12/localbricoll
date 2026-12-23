"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Gavel, Scale } from "lucide-react";
import { Avatar } from "@/components/Media";
import { Badge, Button, EmptyState } from "@/components/ui";
import { cn, formatDate, formatMad } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

type DisputeRow = {
  id: string;
  reason: string;
  description: string;
  status: string;
  resolution: string | null;
  createdAt: string;
  openerName: string;
  openerAvatar: string | null;
  againstName: string;
  equipmentTitle: string;
  category: string;
  total: number;
  startDate: string;
  endDate: string;
};

const tabs = [
  { key: "open", label: "مفتوحة" },
  { key: "resolved", label: "محسومة" },
  { key: "closed", label: "مغلقة" },
];

export function DisputesClient({ disputes }: { disputes: DisputeRow[] }) {
  const { lang } = useLang();
  const router = useRouter();
  const [tab, setTab] = useState("open");
  const [resolutionFor, setResolutionFor] = useState<string | null>(null);
  const [resolution, setResolution] = useState("تعويض جزئي للمستأجر مع تنبيه المالك، ومتابعة خلال الكراء المقبل.");
  const [busy, setBusy] = useState(false);
  const [localStatus, setLocalStatus] = useState<Record<string, string>>({});

  const shown = disputes.filter((d) => (localStatus[d.id] ?? d.status) === tab);

  async function resolve(id: string) {
    setBusy(true);
    const res = await fetch(`/api/disputes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "resolved", resolution }),
    });
    setBusy(false);
    if (res.ok) {
      setLocalStatus((m) => ({ ...m, [id]: "resolved" }));
      setResolutionFor(null);
      router.refresh();
    }
  }

  return (
    <div>
      <div className="mb-4 flex gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm w-fit">
        {tabs.map((t) => {
          const count = disputes.filter((d) => (localStatus[d.id] ?? d.status) === t.key).length;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-bold transition",
                tab === t.key ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-100"
              )}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<Scale className="h-7 w-7" />} title="لا نزاعات في هذه الفئة" description="النزاعات المحسومة تبقى موثقة هنا للرجوع إليها." />
      ) : (
        <div className="space-y-3">
          {shown.map((d) => (
            <div key={d.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <Gavel className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-black text-slate-900">{d.reason}</p>
                    <Badge className={d.status === "open" ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}>
                      {d.status === "open" ? "مفتوح" : d.status === "resolved" ? "محسوم" : "مغلق"}
                    </Badge>
                    <span className="text-[10px] text-slate-400">{formatDate(d.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-7 text-slate-600">{d.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Avatar name={d.openerName} src={d.openerAvatar} size={22} /> فاتح النزاع: <b className="text-slate-700">{d.openerName}</b>
                    </span>
                    <span>ضد: <b className="text-slate-700">{d.againstName}</b></span>
                    <span>· {d.equipmentTitle}</span>
                    <span>· {formatDate(d.startDate)} ← {formatDate(d.endDate)}</span>
                    <span>· <b>{formatMad(d.total, lang)}</b></span>
                  </div>

                  {d.resolution && (
                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs leading-6 text-emerald-800">
                      <Scale className="ml-1 inline h-3.5 w-3.5" />
                      <b>قرار التحكيم:</b> {d.resolution}
                    </div>
                  )}

                  {d.status === "open" && (
                    <div className="mt-3">
                      {resolutionFor === d.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={resolution}
                            onChange={(e) => setResolution(e.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                          />
                          <div className="flex gap-2">
                            <Button className="!px-4 !py-2 !text-xs" loading={busy} onClick={() => resolve(d.id)}>اعتماد القرار وإغلاق</Button>
                            <button onClick={() => setResolutionFor(null)} className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500">إلغاء</button>
                          </div>
                        </div>
                      ) : (
                        <Button variant="secondary" className="!px-4 !py-2 !text-xs" onClick={() => setResolutionFor(d.id)}>
                          <Scale className="h-3.5 w-3.5" /> التحكيم وحل النزاع
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
