"use client";

import Link from "next/link";
import { Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { cardCls } from "@/components/ui";
import { cn } from "@/lib/utils";

export function EquipmentVerificationGate({
  verificationStatus,
  rejectionReason,
}: {
  verificationStatus: string;
  rejectionReason?: string | null;
}) {
  const { t } = useLang();
  const isPending = verificationStatus === "pending";
  const isRejected = verificationStatus === "rejected";

  return (
    <div dir={t.dir} className={cn(cardCls, "mx-auto max-w-2xl p-6 text-center sm:p-10 animate-fade-up")}>
      <div
        className={cn(
          "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl",
          isPending
            ? "bg-amber-100 text-amber-600"
            : isRejected
              ? "bg-rose-100 text-rose-600"
              : "bg-brand-100 text-brand-700"
        )}
      >
        {isPending ? (
          <Clock className="h-8 w-8" />
        ) : isRejected ? (
          <ShieldAlert className="h-8 w-8" />
        ) : (
          <ShieldCheck className="h-8 w-8" />
        )}
      </div>

      <span
        className={cn(
          "mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black",
          isPending
            ? "bg-amber-100 text-amber-800"
            : isRejected
              ? "bg-rose-100 text-rose-700"
              : "bg-slate-100 text-slate-700"
        )}
      >
        {t.common.status}:{" "}
        {isPending ? t.common.pending : isRejected ? t.common.rejected : t.common.unverified}
      </span>

      <h2 className="mt-3 text-xl font-black text-slate-900 sm:text-2xl">{t.gate.blockedTitle}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {isPending ? t.gate.pendingDesc : isRejected ? t.gate.rejectedDesc : t.gate.unverifiedDesc}
      </p>

      {isRejected && rejectionReason && (
        <div className="mx-auto mt-4 max-w-md rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          {t.verify.rejectionReasonLabel} {rejectionReason}
        </div>
      )}

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/verify-identity"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-700"
        >
          <ShieldCheck className="h-4 w-4" />
          {isPending ? t.gate.viewStatus : isRejected ? t.gate.resubmit : t.gate.verifyNow}
        </Link>
        <Link
          href="/equipment"
          className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-bold text-zinc-800 hover:bg-stone-50"
        >
          {t.gate.browseMeanwhile}
        </Link>
      </div>
    </div>
  );
}
