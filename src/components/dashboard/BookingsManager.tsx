"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Download,
  Flag,
  MessagesSquare,
  Luggage,
  PackageSearch,
  MapPin,
  PlayCircle,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";
import { SmartImage, Avatar } from "@/components/Media";
import { Badge, Button, EmptyState, Modal, Stars, inputCls, labelCls } from "@/components/ui";
import { BOOKING_STATUS_FLOW, PAYMENT_STATUS, CATEGORY_MAP } from "@/lib/constants";
import { cn, formatDate, formatMad } from "@/lib/utils";
import { useLang } from "@/components/LanguageProvider";

type BookingLike = {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  days: number;
  total: number;
  subtotal: number;
  insuranceAmount: number;
  commission: number;
  payout: number;
  note: string | null;
  createdAt: string | Date;
  equipment: {
    id: string;
    title: string;
    images: string[];
    category: string;
    city: string;
    priceDay: number;
  };
  renter: { id: string; name: string; avatarUrl?: string | null; city?: string | null; phone?: string | null };
  owner: { id: string; name: string; avatarUrl?: string | null };
  payment: { status: string; method?: string; amount?: number } | null;
  review: { id: string } | null;
};

export function BookingsManager({
  bookings,
  scope,
  initialTab,
  limit,
  withTitle = true,
}: {
  bookings: BookingLike[];
  scope: "owner" | "renter";
  initialTab?: string;
  limit?: number;
  withTitle?: boolean;
}) {
  const { lang } = useLang();
  const tabs = useMemo(
    () =>
      scope === "owner"
        ? [
            { key: "incoming", label: "طلبات واردة", statuses: ["pending"] },
            { key: "active", label: "جارية", statuses: ["confirmed", "active"] },
            { key: "history", label: "السجل", statuses: ["completed", "cancelled", "declined"] },
          ]
        : [
            { key: "current", label: "الحالية", statuses: ["pending", "confirmed", "active"] },
            { key: "completed", label: "المكتملة", statuses: ["completed"] },
            { key: "history", label: "الملغاة", statuses: ["cancelled", "declined"] },
          ],
    [scope]
  );
  const [tab, setTab] = useState(initialTab ?? tabs[0].key);
  const [localStatus, setLocalStatus] = useState<Record<string, string>>({});
  const [reviewFor, setReviewFor] = useState<BookingLike | null>(null);
  const [disputeFor, setDisputeFor] = useState<BookingLike | null>(null);

  const statusOf = (b: BookingLike) => localStatus[b.id] ?? b.status;
  const active = tabs.find((t) => t.key === tab) ?? tabs[0];
  const filtered = bookings
    .filter((b) => active.statuses.includes(statusOf(b)))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div>
      {withTitle && (
        <div className="mb-4 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm no-scrollbar">
          {tabs.map((t) => {
            const count = bookings.filter((b) => t.statuses.includes(statusOf(b))).length;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition",
                  tab === t.key ? "bg-brand-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-100"
                )}
              >
                {t.label}
                <span className={cn("rounded-full px-1.5 text-[10px] font-black", tab === t.key ? "bg-white/20" : "bg-slate-100")}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {shown.length === 0 ? (
        <EmptyState
          icon={scope === "owner" ? <PackageSearch className="h-7 w-7" /> : <Luggage className="h-7 w-7" />}
          title="لا توجد حجوزات هنا"
          description={
            scope === "owner"
              ? "ستظهر هنا طلبات الكراء الجديدة فور توصلك بها."
              : "تصفح المعدات المتاحة وأرسل أول طلب كراء لك."
          }
          action={
            scope === "renter" ? (
              <Link href="/equipment" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">
                تصفح المعدات
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {shown.map((b) => (
            <BookingRow
              key={b.id}
              b={{ ...b, status: statusOf(b) }}
              scope={scope}
              onLocal={(status) => setLocalStatus((m) => ({ ...m, [b.id]: status }))}
              onReview={() => setReviewFor(b)}
              onDispute={() => setDisputeFor(b)}
            />
          ))}
        </div>
      )}

      <ReviewModal booking={reviewFor} onClose={() => setReviewFor(null)} />
      <DisputeModal booking={disputeFor} onClose={() => setDisputeFor(null)} />
    </div>
  );
}

function BookingRow({
  b,
  scope,
  onLocal,
  onReview,
  onDispute,
}: {
  b: BookingLike;
  scope: "owner" | "renter";
  onLocal: (s: string) => void;
  onReview: () => void;
  onDispute: () => void;
}) {
  const { lang } = useLang();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const cat = CATEGORY_MAP[b.equipment.category];

  function act(action: string) {
    setError(null);
    const prev = b.status;
    const nextMap: Record<string, string> = { confirm: "confirmed", start: "active", complete: "completed", decline: "declined", cancel: "cancelled" };
    onLocal(nextMap[action]);
    startTransition(async () => {
      const res = await fetch(`/api/bookings/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onLocal(prev);
        setError(data.error ?? "فشل الإجراء");
      } else {
        router.refresh();
      }
    });
  }

  const counterparty = scope === "owner" ? b.renter : b.owner;
  const statusInfo = BOOKING_STATUS_FLOW[b.status];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start gap-4">
        <Link href={`/equipment/${b.equipment.id}`} className="shrink-0">
          <SmartImage
            src={b.equipment.images[0]}
            alt={b.equipment.title}
            gradient={cat?.gradient ?? "from-slate-200 to-slate-300"}
            className="h-20 w-24 rounded-xl"
            imgClassName="rounded-xl"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/equipment/${b.equipment.id}`} className="line-clamp-1 text-sm font-black text-slate-900 hover:text-brand-700">
              {b.equipment.title}
            </Link>
            <Badge className={statusInfo.classes}>
              <span className={cn("h-1.5 w-1.5 rounded-full", statusInfo.dot)} /> {statusInfo.label}
            </Badge>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(b.startDate)} ← {formatDate(b.endDate)}</span>
            <span>· {b.days} يوم</span>
            <span className="inline-flex items-center gap-1">· <MapPin className="h-3.5 w-3.5" /> {b.equipment.city}</span>
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Avatar name={counterparty.name} src={counterparty.avatarUrl} size={26} />
            <span className="text-xs font-bold text-slate-600">
              {scope === "owner" ? "المستأجر: " : "المالك: "}{counterparty.name}
            </span>
            {b.payment && (
              <Badge className={PAYMENT_STATUS[b.payment.status]?.classes ?? "bg-slate-100 text-slate-600 ring-slate-200"}>
                {PAYMENT_STATUS[b.payment.status]?.label ?? b.payment.status}
              </Badge>
            )}
          </div>
          {b.note && (
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-6 text-slate-500">
              <span className="font-bold text-slate-600">ملاحظة: </span>{b.note}
            </p>
          )}
          {error && <p className="mt-2 text-xs font-bold text-rose-600">{error}</p>}
        </div>

        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end">
          <div className="text-left">
            <p className="text-base font-black text-slate-900">{formatMad(b.total, lang)}</p>
            {scope === "owner" && b.status === "completed" && <p className="text-[11px] font-bold text-brand-700">صافيك: {formatMad(b.payout, lang)}</p>}
            {b.insuranceAmount > 0 && <p className="text-[10px] text-slate-400">شامل تأمين {formatMad(b.insuranceAmount, lang)}</p>}
          </div>
          <div className="flex flex-wrap gap-1.5 sm:justify-end">
            {scope === "owner" && b.status === "pending" && (
              <>
                <Button variant="secondary" onClick={() => act("confirm")} loading={pending} className="!px-3 !py-1.5 !text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" /> تأكيد
                </Button>
                <Button variant="secondary" onClick={() => act("decline")} disabled={pending} className="!px-3 !py-1.5 !text-xs text-rose-600">
                  <XCircle className="h-3.5 w-3.5" /> رفض
                </Button>
              </>
            )}
            {scope === "owner" && b.status === "confirmed" && (
              <>
                <Button onClick={() => act("start")} loading={pending} className="!px-3 !py-1.5 !text-xs">
                  <PlayCircle className="h-3.5 w-3.5" /> تسليم المعدة
                </Button>
                <Button variant="secondary" onClick={() => act("cancel")} disabled={pending} className="!px-3 !py-1.5 !text-xs text-rose-600">
                  <Ban className="h-3.5 w-3.5" /> إلغاء
                </Button>
              </>
            )}
            {scope === "owner" && b.status === "active" && (
              <Button onClick={() => act("complete")} loading={pending} className="!px-3 !py-1.5 !text-xs">
                <CheckCircle2 className="h-3.5 w-3.5" /> إتمام الكراء
              </Button>
            )}

            {scope === "renter" && ["pending", "confirmed"].includes(b.status) && (
              <Button variant="secondary" onClick={() => act("cancel")} loading={pending} className="!px-3 !py-1.5 !text-xs text-rose-600">
                <RotateCcw className="h-3.5 w-3.5" /> إلغاء الحجز
              </Button>
            )}
            {scope === "renter" && b.status === "completed" && !b.review && (
              <Button onClick={onReview} variant="secondary" className="!px-3 !py-1.5 !text-xs text-amber-600">
                <Star className="h-3.5 w-3.5" /> تقييم
              </Button>
            )}
            {scope === "renter" && b.status === "completed" && (
              <Link href={`/dashboard/invoices/${b.id}`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                <Download className="h-3.5 w-3.5" /> الفاتورة
              </Link>
            )}
            {["active", "completed", "confirmed"].includes(b.status) && (
              <>
                <Link
                  href={`/dashboard/messages?with=${scope === "owner" ? b.renter.id : b.owner.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <MessagesSquare className="h-3.5 w-3.5" /> رسالة
                </Link>
                <button
                  onClick={onDispute}
                  className="inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="فتح نزاع"
                >
                  <Flag className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewModal({ booking, onClose }: { booking: BookingLike | null; onClose: () => void }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!booking) return null;

  async function submit() {
    if (comment.trim().length < 3) return setError("اكتب تعليقاً ولو قصيراً");
    setLoading(true);
    setError(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: booking!.id, rating, comment }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "فشل الإرسال");
    onClose();
    router.refresh();
  }

  return (
    <Modal open={!!booking} onClose={onClose} title="تقييم تجربة الكراء">
      <div className="text-center">
        <p className="text-sm font-bold text-slate-700">{booking.equipment.title}</p>
        <div className="my-4 flex justify-center">
          <Stars value={rating} interactive onChange={setRating} size={36} />
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="شارك تجربتك مع المالك وجودة المعدة والتسليم…"
          className={inputCls + " resize-none"}
        />
        {error && <p className="mt-2 text-xs font-bold text-rose-600">{error}</p>}
        <Button onClick={submit} loading={loading} className="mt-4 w-full">
          نشر التقييم
        </Button>
      </div>
    </Modal>
  );
}

const disputeReasons = ["تأخر في التسليم", "المعدة لا تطابق الوصف", "عطل أثناء الاستعمال", "مشكل عند الإرجاع", "سلوك غير لائق", "أخرى"];

function DisputeModal({ booking, onClose }: { booking: BookingLike | null; onClose: () => void }) {
  const router = useRouter();
  const [reason, setReason] = useState(disputeReasons[0]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!booking) return null;

  async function submit() {
    if (description.trim().length < 8) return setError("يرجى وصف المشكل بتفصيل بسيط (8 أحرف على الأقل)");
    setLoading(true);
    setError(null);
    const res = await fetch("/api/disputes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: booking!.id, reason, description }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "فشل فتح النزاع");
    onClose();
    router.refresh();
  }

  return (
    <Modal open={!!booking} onClose={onClose} title="الإبلاغ عن مشكل / نزاع">
      <div className="space-y-3">
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-6 text-amber-800">
          سيتواصل فريق LocalBrico مع الطرفين خلال 24 ساعة. يبقى مبلغ الكراء محتجزاً إلى حين حل النزاع.
        </p>
        <div>
          <label className={labelCls}>نوع المشكل</label>
          <select value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls}>
            {disputeReasons.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>تفاصيل</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={inputCls + " resize-none"} placeholder="اشرح ما حدث بدقة…" />
        </div>
        {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
        <Button onClick={submit} variant="danger" loading={loading} className="w-full">
          فتح النزاع
        </Button>
      </div>
    </Modal>
  );
}
