"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, Handshake, Loader2, LogOut, Package, ShieldCheck, Star } from "lucide-react";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { Button, inputCls, labelCls, cardCls, Spinner } from "@/components/ui";
import { CITIES, PLANS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: string;
  plan: string;
  bio: string | null;
  avatarUrl: string | null;
  ratingAvg: number;
  rentalsCount: number;
  verificationStatus?: string;
  identityStatus?: string;
  identityRejectionReason?: string | null;
};

export function ProfileClient({ user, listingsCount, bookingsCount }: { user: ProfileUser; listingsCount: number; bookingsCount: number }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone ?? "",
    city: user.city ?? "",
    bio: user.bio ?? "",
    role: user.role,
    avatarUrl: user.avatarUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [planBusy, setPlanBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const identityStatus = user.identityStatus ?? user.verificationStatus ?? "unverified";

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("تم حفظ التعديلات");
      router.refresh();
    }
  }

  async function choosePlan(plan: string) {
    setPlanBusy(plan);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    setPlanBusy(null);
    router.refresh();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className={cardCls + " flex flex-wrap items-center gap-5 p-6"}>
        <Avatar name={form.name || user.name} src={form.avatarUrl || user.avatarUrl} size={72} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-black text-slate-900">{user.name}</p>
            {identityStatus === "verified" && (
              <VerifiedBadge size={16} showLabel label="هوية مؤكدة" />
            )}
          </div>
          <p className="text-sm text-slate-400" dir="ltr">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-slate-500">
            <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {user.ratingAvg.toFixed(1)}</span>
            <span className="inline-flex items-center gap-1"><Handshake className="h-3.5 w-3.5" /> {user.rentalsCount} كراء مكتمل</span>
            <span className="inline-flex items-center gap-1"><Package className="h-3.5 w-3.5" /> {listingsCount} إعلان</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {bookingsCount} حجز</span>
          </div>
        </div>
        <button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50">
          <LogOut className="h-4 w-4" /> خروج
        </button>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 animate-fade-in">{msg}</div>}

      <section className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm" dir="rtl">
        <div className="h-1.5 bg-gradient-to-l from-[#e47724] via-[#34744f] to-[#14432f]" />
        <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-[#14432f]"><ShieldCheck className="h-5 w-5"/></span><div><h3 className="text-sm font-black text-zinc-900">تأكيد الهوية</h3><p className="mt-1 text-xs leading-6 text-stone-500">التأكيد كيساعد يحافظ على الثقة فالمعاملات.</p></div></div>
          <span className={cn("rounded-full px-3 py-1.5 text-xs font-black", identityStatus === "verified" ? "bg-emerald-50 text-emerald-800" : identityStatus === "pending" ? "bg-amber-50 text-amber-800" : identityStatus === "rejected" ? "bg-rose-50 text-rose-800" : "bg-stone-100 text-stone-700")}>
            {identityStatus === "verified" ? "مؤكد ✓" : identityStatus === "pending" ? "قيد المراجعة" : identityStatus === "rejected" ? "مرفوض" : "غير مؤكد"}
          </span>
        </div>
        {identityStatus === "rejected" && user.identityRejectionReason && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm leading-6 text-rose-800">السبب: {user.identityRejectionReason}</p>}
        {identityStatus !== "verified" && identityStatus !== "pending" && <Link href="/verify-identity" className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-[#14432f] px-4 text-sm font-bold text-white">{identityStatus === "rejected" ? "عاود التأكيد" : "بدا تأكيد الهوية"}</Link>}
        </div>
      </section>

      <div className={cardCls + " p-6"}>
        <h3 className="mb-4 text-sm font-black text-slate-900">المعلومات الشخصية</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>الاسم الكامل</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>الهاتف</label>
            <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="06XXXXXXXX" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>المدينة</label>
            <select value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls}>
              <option value="">اختر مدينة</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>نوع الحساب</label>
            <select value={form.role} onChange={(e) => set("role", e.target.value)} className={inputCls}>
              <option value="renter">مستأجر</option>
              <option value="owner">صاحب معدات</option>
              <option value="both">الاثنان معاً</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>رابط الصورة الشخصية</label>
            <input value={form.avatarUrl} onChange={(e) => set("avatarUrl", e.target.value)} dir="ltr" placeholder="https://…" className={inputCls} />
            <div className="mt-2 flex flex-wrap gap-2">
              {[12, 32, 45, 60, 8, 20].map((n) => (
                <button key={n} type="button" onClick={() => set("avatarUrl", `https://i.pravatar.cc/160?img=${n}`)} className="rounded-full ring-2 ring-transparent transition hover:ring-brand-400">
                  <Avatar name={`a${n}`} src={`https://i.pravatar.cc/80?img=${n}`} size={36} />
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>نبذة تعريفية</label>
            <textarea value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} className={inputCls + " resize-none"} placeholder="عرّف بنفسك وبمعداتك…" />
          </div>
        </div>
        <Button onClick={save} loading={saving} className="mt-5">حفظ التغييرات</Button>
      </div>

      <div className={cardCls + " p-6"}>
        <h3 className="mb-1 text-sm font-black text-slate-900">الاشتراك</h3>
        <p className="mb-4 text-xs text-slate-400">ترقية فورية (تجريبية) — بدون أداء فعلي في النسخة التجريبية.</p>
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => {
            const current = user.plan === plan.id;
            return (
              <div key={plan.id} className={cn("rounded-2xl border-2 p-5", current ? "border-brand-500 bg-brand-50/50" : "border-slate-200")}>
                <div className="flex items-center justify-between">
                  <p className="font-black text-slate-900">{plan.name}</p>
                  {current && <span className="rounded-full bg-brand-600 p-1 text-white"><Check className="h-3 w-3" /></span>}
                </div>
                <p className="mt-2 text-2xl font-black text-slate-900">{plan.price} <span className="text-xs font-bold text-slate-400">{plan.period || "درهم"}</span></p>
                <ul className="my-3 space-y-1.5 text-xs text-slate-500">
                  {plan.features.slice(0, 3).map((f) => (
                    <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}</li>
                  ))}
                </ul>
                <Button
                  variant={current ? "secondary" : "primary"}
                  disabled={current || planBusy === plan.id}
                  onClick={() => choosePlan(plan.id)}
                  className="w-full !py-2 text-xs"
                >
                  {planBusy === plan.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : current ? "خطتك الحالية" : "اختيار"}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
