"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Mail, ShieldCheck, ShieldAlert, MessageCircle, Pencil, Loader2 } from "lucide-react";
import { inputCls, btnPrimary, btnSecondary, Modal } from "@/components/ui";
import { computeQuote, findOverlap } from "@/lib/booking";
import { cn, formatMad, toDateInput, addDays } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

type WidgetEquipment = {
  id: string;
  ownerId: string;
  title: string;
  priceDay: number;
  priceWeek: number;
  priceMonth: number;
};

type Range = { start: string; end: string; status: string };

export function BookingWidget({
  equipment: item,
  ranges,
  authed,
  isOwner,
}: {
  equipment: WidgetEquipment;
  ranges: Range[];
  authed: boolean;
  isOwner: boolean;
}) {
  const { lang } = useLang();
  const router = useRouter();
  const [start, setStart] = useState(toDateInput(addDays(new Date(), 2)));
  const [end, setEnd] = useState(toDateInput(addDays(new Date(), 4)));
  const [insurance, setInsurance] = useState(true);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);

  const quote = useMemo(() => {
    if (!start || !end || end < start) return null;
    return computeQuote(start, end, item.priceDay, item.priceWeek, item.priceMonth, insurance);
  }, [start, end, insurance, item]);

  const overlap = useMemo(() => {
    if (!start || !end || end < start) return null;
    return findOverlap(start, end, ranges);
  }, [start, end, ranges]);

  async function book() {
    setError(null);
    if (!quote) return setError("اختر تواريخ صحيحة");
    if (overlap) return setError("المعدة محجوزة في هذه الفترة");
    setLoading(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ equipmentId: item.id, startDate: start, endDate: end, insurance, note }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.status === 401) return router.push("/auth/login");
    if (!res.ok) return setError(data.error ?? "تعذّر إرسال الطلب");
    setDone(true);
    setTimeout(() => router.push("/dashboard/bookings?sent=1"), 900);
  }

  if (isOwner) {
    return (
      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5">
        <p className="text-sm font-black text-brand-800">هذه معدتك</p>
        <p className="mt-1 text-xs leading-6 text-brand-700">يمكنك تعديلها، إبرازها، أو متابعة طلبات الكراء من لوحة التحكم.</p>
        <Link href={`/dashboard/equipment/${item.id}/edit`} className={cn(btnPrimary, "mt-4 w-full")}>
          <Pencil className="h-4 w-4" /> تعديل الإعلان
        </Link>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-black text-slate-900">سجّل الدخول للحجز</p>
        <p className="mt-1 text-xs leading-6 text-slate-500">أنشئ حسابك المجاني في أقل من دقيقة وتمتع بالدفع الآمن والتأمين.</p>
        <div className="mt-4 grid gap-2">
          <Link href="/auth/login" className={cn(btnPrimary, "w-full")}>تسجيل الدخول</Link>
          <Link href="/auth/register" className={cn(btnSecondary, "w-full")}>حساب جديد</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {done ? (
        <div className="py-6 text-center animate-scale-in">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-700"><CheckCircle2 className="h-7 w-7" /></span>
          <p className="font-black text-slate-900">تم إرسال طلب الحجز!</p>
          <p className="mt-1 text-xs text-slate-500">سنوجّهك إلى حجوزاتك…</p>
        </div>
      ) : (
        <>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-black text-brand-700">{formatMad(item.priceDay, lang)}<span className="text-xs font-bold text-slate-400">{lang === "ar" ? " / نهار" : lang === "fr" ? " / jour" : " / day"}</span></p>
            <button onClick={() => setMsgOpen(true)} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-700">
              <MessageCircle className="h-4 w-4" /> راسل المالك
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <label className="rounded-xl border border-slate-200 px-3 py-2">
              <span className="text-[10px] font-bold text-slate-400">من</span>
              <input type="date" min={toDateInput(new Date())} value={start} onChange={(e) => setStart(e.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" />
            </label>
            <label className="rounded-xl border border-slate-200 px-3 py-2">
              <span className="text-[10px] font-bold text-slate-400">إلى</span>
              <input type="date" min={start} value={end} onChange={(e) => setEnd(e.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" />
            </label>
          </div>

          {overlap && (
            <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">
              <AlertTriangle className="inline h-4 w-4" /> هذه الفئة محجوزة. الأيام {ranges.length ? "الملوّنة" : ""} غير متاحة في التقويم.
            </p>
          )}

          <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3">
            <input type="checkbox" checked={insurance} onChange={(e) => setInsurance(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-600" />
            <span className="flex-1">
              <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <ShieldCheck className="h-4 w-4 text-brand-600" /> تأمين شامل ضد التلف والضياع
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-400">7% من قيمة الكراء — تغطية فورية</span>
            </span>
          </label>

          {quote && (
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-sm">
              <Row label={`مبلغ الكراء (${quote.days} يوم)`} value={formatMad(quote.subtotal, lang)} />
              <Row label="العمولة" value="مجانية للمستأجر" muted />
              {insurance && <Row label="التأمين (7%)" value={formatMad(quote.insuranceAmount, lang)} />}
              <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-2 font-black text-slate-900">
                <span>المجموع</span>
                <span className="text-brand-700">{formatMad(quote.total, lang)}</span>
              </div>
            </div>
          )}

          {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">{error}</p>}

          <button onClick={book} disabled={loading || !!overlap} className={cn(btnPrimary, "mt-4 w-full py-3 text-base")}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "اطلب الحجز الآن"}
          </button>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5" /> لن يتم الدفع للمالك إلا بعد استلامك المعدة
          </p>
        </>
      )}

      <ContactModal open={msgOpen} onClose={() => setMsgOpen(false)} equipmentId={item.id} receiverId={item.ownerId} title={item.title} />
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span className={cn("font-bold", muted && "text-xs font-semibold text-brand-600")}>{value}</span>
    </div>
  );
}

export function ContactModal({
  open,
  onClose,
  equipmentId,
  title,
  receiverId,
}: {
  open: boolean;
  onClose: () => void;
  equipmentId: string;
  title: string;
  receiverId?: string;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function send() {
    if (text.trim().length < 2) return setErr("اكتب رسالة قصيرة");
    setLoading(true);
    setErr(null);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId, equipmentId, content: text }),
    });
    setLoading(false);
    if (res.ok) {
      setSent(true);
      setTimeout(() => router.push(`/dashboard/messages?with=${receiverId}&from=${encodeURIComponent(`/equipment/${equipmentId}`)}`), 800);
    } else {
      setErr("تعذّر الإرسال، حاول مجدداً");
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`مراسلة بخصوص: ${title.slice(0, 40)}`}>
      {sent ? (
        <div className="py-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700"><Mail className="h-5 w-5" /></span>
          <p className="font-black">تم إرسال رسالتك</p>
          <p className="mt-1 text-sm text-slate-500">ستجد المحادثة في لوحة التحكم.</p>
        </div>
      ) : (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={`مرحباً، هل «${title.slice(0, 30)}…» متوفر في التواريخ التي أريدها؟`}
            className={inputCls + " resize-none"}
          />
          {err && <p className="mt-2 text-xs font-bold text-rose-600">{err}</p>}
          <button onClick={send} disabled={loading} className={cn(btnPrimary, "mt-4 w-full")}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "إرسال الرسالة"}
          </button>
        </>
      )}
    </Modal>
  );
}
