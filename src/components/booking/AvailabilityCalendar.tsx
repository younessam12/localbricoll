"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Range = { start: string; end: string; status: string };

const WEEKDAYS = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
const STATUS_LABEL: Record<string, string> = {
  pending: "حجز قيد التأكيد",
  confirmed: "محجوزة",
  active: "جاري الكراء",
};

export function AvailabilityCalendar({ ranges }: { ranges: Range[] }) {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const view = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const blocked = new Map<string, string>();
  for (const r of ranges) {
    const cur = new Date(r.start + "T00:00:00");
    const end = new Date(r.end + "T00:00:00");
    while (cur <= end) {
      blocked.set(cur.toISOString().slice(0, 10), r.status);
      cur.setDate(cur.getDate() + 1);
    }
  }

  const monthLabel = new Intl.DateTimeFormat("ar-MA", { month: "long", year: "numeric" }).format(view);
  const cells: Array<number | null> = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><CalendarDays className="h-4 w-4 text-brand-700" /> تقويم التوفر</h3>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setOffset((o) => Math.max(0, o - 1))}
            disabled={offset === 0}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
            aria-label="الشهر السابق"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="min-w-28 text-center text-sm font-extrabold text-slate-700">{monthLabel}</span>
          <button
            onClick={() => setOffset((o) => Math.min(2, o + 1))}
            disabled={offset === 2}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
            aria-label="الشهر الموالي"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="pb-2 text-[11px] font-bold text-slate-400">{d}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isPast = dateStr < todayStr;
          const status = blocked.get(dateStr);
          const isToday = dateStr === todayStr;
          return (
            <div
              key={dateStr}
              title={status ? STATUS_LABEL[status] : "متاحة"}
              className={cn(
                "flex aspect-square items-center justify-center rounded-lg text-xs font-bold transition",
                isPast && "text-slate-300",
                !isPast && !status && "bg-brand-50 text-brand-700 hover:bg-brand-100",
                status === "confirmed" && "bg-rose-100 text-rose-500 line-through",
                status === "active" && "bg-blue-100 text-blue-600",
                status === "pending" && "bg-amber-100 text-amber-700",
                isToday && "ring-2 ring-inset ring-brand-500"
              )}
            >
              {day}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-[11px] font-bold text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-brand-100" /> متاحة</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-100" /> محجوزة</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-100" /> بانتظار التأكيد</span>
      </div>
    </div>
  );
}
