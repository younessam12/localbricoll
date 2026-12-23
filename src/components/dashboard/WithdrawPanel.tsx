"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Banknote, Loader2 } from "lucide-react";
import { Button, inputCls, labelCls } from "@/components/ui";
import { cn, formatMad } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

export function WithdrawPanel({ available }: { available: number }) {
  const { lang } = useLang();
  const router = useRouter();
  const [amount, setAmount] = useState<number | "">(Math.min(available, 1000));
  const [method, setMethod] = useState("تحويل بنكي (RIB)");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit() {
    if (!amount || amount < 100) return setMsg({ ok: false, text: "الحد الأدنى للسحب 100 درهم" });
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Number(amount), method }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setMsg({ ok: false, text: data.error ?? "فشل الطلب" });
    setMsg({ ok: true, text: "تم تسجيل طلب السحب وسيصلك التحويل خلال 48 ساعة." });
    setAmount("");
    router.refresh();
  }

  return (
    <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6">
      <p className="flex items-center gap-2 text-sm font-black text-brand-900">
        <Banknote className="h-4.5 w-4.5" width={18} height={18} /> طلب سحب الأرباح
      </p>
      <p className="mt-3 text-3xl font-black text-brand-700">{formatMad(available, lang)}</p>
      <p className="text-xs text-brand-700/70">الرصيد المتاح للتحويل</p>

      <div className="mt-4 space-y-3">
        <div className="flex gap-2">
          {[0.25, 0.5, 1].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setAmount(Math.round((available * f) / 10) * 10)}
              className="flex-1 rounded-lg border border-brand-200 bg-white py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
            >
              {f === 1 ? "الكل" : `${f * 100}%`}
            </button>
          ))}
        </div>
        <div>
          <label className={labelCls}>المبلغ (درهم)</label>
          <input type="number" min={100} value={amount} onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : "")} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>طريقة الاستقبال</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls}>
            <option>تحويل بنكي (RIB)</option>
            <option>تحويل بنكي (IBAN)</option>
            <option>محفظة إلكترونية</option>
          </select>
        </div>
        {msg && <p className={cn("rounded-lg px-3 py-2 text-xs font-bold", msg.ok ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700")}>{msg.text}</p>}
        <Button onClick={submit} loading={loading} disabled={available < 100} className="w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "تأكيد طلب السحب"}
        </Button>
        <p className="text-center text-[10px] text-slate-400">تُعالج طلبات السحب من الاثنين إلى الجمعة خلال 24-48 ساعة.</p>
      </div>
    </div>
  );
}
