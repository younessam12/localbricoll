"use client";

import { useMemo, useState, useTransition } from "react";
import { AlertTriangle, Ban, CheckCircle2, Clock3, Flag, MapPin, Search, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/Media";
import { Badge, Button } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  city: string | null;
  phone: string | null;
  role: string;
  plan: string;
  isAdmin: boolean;
  isBlocked: boolean;
  fraudFlag: boolean;
  verificationStatus: string;
  avatarUrl: string | null;
  ratingAvg: number;
  rentalsCount: number;
  createdAt: string;
  listings: number;
  bookings: number;
  pendingBookings: number;
  risk: number;
  riskReasons: string[];
};

export function UsersAdminTable({ users }: { users: AdminUser[] }) {
  const [q, setQ] = useState("");
  const [onlyRisk, setOnlyRisk] = useState(false);
  const [local, setLocal] = useState(users);
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return local.filter((u) => {
      const matchQ = !q || [u.name, u.email, u.city].join(" ").toLowerCase().includes(q.toLowerCase());
      const matchRisk = !onlyRisk || u.risk >= 2 || u.fraudFlag;
      return matchQ && matchRisk;
    });
  }, [local, q, onlyRisk]);

  function act(u: AdminUser, action: "block" | "unblock" | "flag" | "unflag") {
    setBusy(u.id + action);
    startTransition(async () => {
      const res = await fetch(`/api/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      setBusy(null);
      if (res.ok) {
        setLocal((list) =>
          list.map((x) =>
            x.id === u.id
              ? { ...x, isBlocked: action === "block" ? true : action === "unblock" ? false : x.isBlocked, fraudFlag: action === "flag" ? true : action === "unflag" ? false : x.fraudFlag }
              : x
          )
        );
      }
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-56">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم أو البريد أو المدينة…" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-9 ps-3 text-sm outline-none focus:border-brand-500" />
        </div>
        <button
          onClick={() => setOnlyRisk((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition",
            onlyRisk ? "border-rose-300 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          )}
        >
          <AlertTriangle className="h-4 w-4" /> الحسابات المشبوهة فقط
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((u) => (
          <div key={u.id} className={cn("rounded-2xl border bg-white p-4 shadow-sm", u.isBlocked ? "border-rose-200" : u.risk >= 2 ? "border-amber-200" : "border-slate-200/80")}>
            <div className="flex flex-wrap items-start gap-4">
              <Avatar name={u.name} src={u.avatarUrl} size={48} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-black text-slate-900">{u.name}</p>
                  {u.isAdmin && <Badge className="border-0 bg-slate-900 text-white"><ShieldCheck className="h-3 w-3" /> مشرف</Badge>}
                  {u.verificationStatus === "verified" ? (
                    <Badge className="border-0 bg-emerald-100 text-emerald-800"><CheckCircle2 className="h-3 w-3" /> هوية موثّقة</Badge>
                  ) : u.verificationStatus === "pending" ? (
                    <Badge className="border-0 bg-amber-100 text-amber-800"><Clock3 className="h-3 w-3" /> توثيق معلق</Badge>
                  ) : u.verificationStatus === "rejected" ? (
                    <Badge className="border-0 bg-rose-100 text-rose-700">توثيق مرفوض</Badge>
                  ) : (
                    <Badge className="border-0 bg-stone-100 text-stone-600">غير موثّق</Badge>
                  )}
                  {u.plan !== "free" && <Badge className="border-0 bg-brand-100 text-brand-800">{u.plan.toUpperCase()}</Badge>}
                  {u.isBlocked && <Badge className="border-0 bg-rose-100 text-rose-700">موقوف</Badge>}
                  {u.fraudFlag && <Badge className="border-0 bg-amber-100 text-amber-800"><Flag className="h-3 w-3" /> مشبوه</Badge>}
                  {u.risk >= 2 && !u.fraudFlag && (
                    <Badge className="border-0 bg-amber-50 text-amber-700 ring-amber-200">
                      <AlertTriangle className="h-3 w-3" /> خطر {u.risk}/4
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400" dir="ltr">{u.email}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  <MapPin className="me-1 inline h-3.5 w-3.5" />{u.city ?? "—"} · {u.phone ?? "بدون هاتف"} · انضم {formatDate(u.createdAt)}
                </p>
                {u.riskReasons.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {u.riskReasons.map((r) => (
                      <li key={r} className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700"><AlertTriangle className="h-3 w-3" /> {r}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-slate-50 px-3 py-1.5">
                  <p className="text-sm font-black text-slate-900">{u.listings}</p>
                  <p className="text-[10px] text-slate-400">إعلان</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-1.5">
                  <p className="text-sm font-black text-slate-900">{u.bookings}</p>
                  <p className="text-[10px] text-slate-400">حجز</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-1.5">
                  <p className="text-sm font-black text-amber-600">{u.pendingBookings}</p>
                  <p className="text-[10px] text-slate-400">معلّق</p>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                {u.isBlocked ? (
                  <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" disabled={busy?.startsWith(u.id)} onClick={() => act(u, "unblock")}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> تفعيل
                  </Button>
                ) : (
                  <Button variant="secondary" className="!px-3 !py-1.5 !text-xs text-rose-600" disabled={busy?.startsWith(u.id) || u.isAdmin} onClick={() => act(u, "block")}>
                    <Ban className="h-3.5 w-3.5" /> حظر
                  </Button>
                )}
                <button
                  onClick={() => act(u, u.fraudFlag ? "unflag" : "flag")}
                  disabled={busy?.startsWith(u.id) || u.isAdmin}
                  className={cn(
                    "inline-flex items-center justify-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:opacity-40",
                    u.fraudFlag ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50" : "border-amber-200 text-amber-700 hover:bg-amber-50"
                  )}
                >
                  <Flag className="h-3 w-3" /> {u.fraudFlag ? "إلغاء الشبهة" : "وسم كمشبوه"}
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="py-14 text-center text-sm text-slate-400">لا نتائج مطابقة</p>}
      </div>
    </div>
  );
}
