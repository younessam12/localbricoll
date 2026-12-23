"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { formatMadShort } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

type Point = { label: string; payout: number; platform: number; amount: number; count: number };

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  const { lang } = useLang();
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="mb-1.5 font-black text-slate-800">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 font-bold text-slate-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: {formatMadShort(p.value, lang)}
        </p>
      ))}
    </div>
  );
}

export function EarningsChart({ data, mode = "owner" }: { data: Point[]; mode?: "owner" | "admin" }) {
  const { lang } = useLang();
  return (
    <div dir="ltr" className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {mode === "owner" ? (
          <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="gPayout" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#94a3b8", fontFamily: "inherit" }} axisLine={false} tickLine={false} reversed />
            <YAxis tickFormatter={(v) => formatMadShort(Number(v), lang)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="payout" name="صافي الأرباح" stroke="#059669" strokeWidth={2.5} fill="url(#gPayout)" />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#94a3b8", fontFamily: "inherit" }} axisLine={false} tickLine={false} reversed />
            <YAxis tickFormatter={(v) => formatMadShort(Number(v), lang)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(16,185,129,0.06)" }} />
            <Legend wrapperStyle={{ fontSize: 12, fontWeight: 700 }} formatter={(v: string) => <span className="text-slate-600">{v}</span>} />
            <Bar dataKey="platform" name="إيراد المنصة" fill="#0f766e" radius={[6, 6, 0, 0]} />
            <Bar dataKey="payout" name="مبالغ مدفوعة للملاك" fill="#6ee7b7" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
