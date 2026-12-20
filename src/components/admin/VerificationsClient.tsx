"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, CreditCard, FileCheck2, MapPin, ShieldAlert, XCircle, ZoomIn } from "lucide-react";
import { Avatar } from "@/components/Media";
import { useLang } from "@/components/LanguageProvider";
import { Badge, Button, Modal, cardCls, inputCls } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";

export type AdminVerificationRow = {
  id: string;
  userId: string;
  documentType: string;
  idFrontImage: string;
  idBackImage: string | null;
  selfieImage: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    city: string | null;
    role: string;
    avatarUrl: string | null;
    verificationStatus: string;
  };
};

export function VerificationsClient({ initialRows }: { initialRows: AdminVerificationRow[] }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [rows, setRows] = useState(initialRows);
  const [tab, setTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminVerificationRow | null>(null);
  const [reason, setReason] = useState("");
  const [zoomImg, setZoomImg] = useState<{ src: string; title: string } | null>(null);

  const counts = useMemo(() => {
    return {
      pending: rows.filter((r) => r.status === "pending").length,
      approved: rows.filter((r) => r.status === "approved").length,
      rejected: rows.filter((r) => r.status === "rejected").length,
      all: rows.length,
    };
  }, [rows]);

  const filtered = useMemo(() => {
    if (tab === "all") return rows;
    return rows.filter((r) => r.status === tab);
  }, [rows, tab]);

  async function approve(row: AdminVerificationRow) {
    setBusyId(row.id);
    const res = await fetch(`/api/admin/verifications/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve" }),
    });
    setBusyId(null);
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
                ...r,
                status: "approved",
                rejectionReason: null,
                reviewedAt: new Date().toISOString(),
                user: { ...r.user, verificationStatus: "verified" },
              }
            : r
        )
      );
      router.refresh();
    }
  }

  async function confirmReject() {
    if (!rejectTarget) return;
    setBusyId(rejectTarget.id);
    const res = await fetch(`/api/admin/verifications/${rejectTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", rejectionReason: reason }),
    });
    setBusyId(null);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      const finalReason = data.rejectionReason ?? reason;
      setRows((prev) =>
        prev.map((r) =>
          r.id === rejectTarget.id
            ? {
                ...r,
                status: "rejected",
                rejectionReason: finalReason,
                reviewedAt: new Date().toISOString(),
                user: { ...r.user, verificationStatus: "rejected" },
              }
            : r
        )
      );
      setRejectTarget(null);
      setReason("");
      router.refresh();
    }
  }

  const tabs: Array<{ id: typeof tab; label: string; count: number }> = [
    { id: "pending", label: t.adminVerify.tabPending, count: counts.pending },
    { id: "approved", label: t.adminVerify.tabApproved, count: counts.approved },
    { id: "rejected", label: t.adminVerify.tabRejected, count: counts.rejected },
    { id: "all", label: t.adminVerify.tabAll, count: counts.all },
  ];

  return (
    <div dir={t.dir} className="space-y-5">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition",
              tab === tb.id
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <span>{tb.label}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-black",
                tab === tb.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
              )}
            >
              {tb.count}
            </span>
          </button>
        ))}
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className={cn(cardCls, "p-12 text-center text-sm font-bold text-slate-400")}>
          {t.adminVerify.empty}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((row) => {
            const isPending = row.status === "pending";
            const isApproved = row.status === "approved";
            return (
              <div key={row.id} className={cn(cardCls, "p-4 sm:p-6")}>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={row.user.name} src={row.user.avatarUrl} size={46} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-slate-900">{row.user.name}</p>
                        <Badge
                          className={cn(
                            "border-0",
                            isApproved
                              ? "bg-emerald-100 text-emerald-700"
                              : isPending
                                ? "bg-amber-100 text-amber-800"
                                : "bg-rose-100 text-rose-700"
                          )}
                        >
                          {isApproved ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> {t.common.verified}
                            </>
                          ) : isPending ? (
                            <>
                              <Clock className="h-3 w-3" /> {t.common.pending}
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="h-3 w-3" /> {t.common.rejected}
                            </>
                          )}
                        </Badge>
                        <Badge className="border-0 bg-slate-100 text-slate-700">
                          {row.documentType === "passport" ? (
                            <>
                              <FileCheck2 className="h-3 w-3" /> {t.adminVerify.docPassport}
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-3 w-3" /> {t.adminVerify.docIdCard}
                            </>
                          )}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-400" dir="ltr">
                        {row.user.email}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        <MapPin className="me-1 inline h-3.5 w-3.5" />{row.user.city ?? "—"} · {row.user.phone ?? "—"} ·{" "}
                        {formatDate(row.createdAt)}
                      </p>
                    </div>
                  </div>

                  {isPending && (
                    <div className="flex w-full gap-2 sm:w-auto">
                      <Button
                        onClick={() => approve(row)}
                        loading={busyId === row.id}
                        className="flex-1 !py-2 !text-xs sm:flex-none"
                      >
                        <CheckCircle2 className="h-4 w-4" /> {t.adminVerify.approve}
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => {
                          setRejectTarget(row);
                          setReason("");
                        }}
                        disabled={busyId === row.id}
                        className="flex-1 !py-2 !text-xs sm:flex-none"
                      >
                        <XCircle className="h-4 w-4" /> {t.adminVerify.reject}
                      </Button>
                    </div>
                  )}
                </div>

                {row.status === "rejected" && row.rejectionReason && (
                  <div className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                    {t.verify.rejectionReasonLabel} {row.rejectionReason}
                  </div>
                )}

                {/* Document & Selfie Previews */}
                <div
                  className={cn(
                    "mt-4 grid gap-3",
                    row.documentType === "id_card" && row.idBackImage
                      ? "grid-cols-1 sm:grid-cols-3"
                      : "grid-cols-1 sm:grid-cols-2"
                  )}
                >
                  <DocThumb
                    label={t.adminVerify.frontPhoto}
                    src={row.idFrontImage}
                    hint={t.adminVerify.zoomHint}
                    onClick={() => setZoomImg({ src: row.idFrontImage, title: t.adminVerify.frontPhoto })}
                  />
                  {row.documentType === "id_card" && row.idBackImage && (
                    <DocThumb
                      label={t.adminVerify.backPhoto}
                      src={row.idBackImage}
                      hint={t.adminVerify.zoomHint}
                      onClick={() =>
                        setZoomImg({ src: row.idBackImage!, title: t.adminVerify.backPhoto })
                      }
                    />
                  )}
                  <DocThumb
                    label={t.adminVerify.selfiePhoto}
                    src={row.selfieImage}
                    hint={t.adminVerify.zoomHint}
                    onClick={() =>
                      setZoomImg({ src: row.selfieImage, title: t.adminVerify.selfiePhoto })
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Zoom Modal */}
      <Modal
        open={!!zoomImg}
        onClose={() => setZoomImg(null)}
        title={zoomImg?.title}
        wide
      >
        {zoomImg && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={zoomImg.src} alt={zoomImg.title} className="max-h-[75vh] w-full object-contain" />
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title={
          rejectTarget
            ? `${t.adminVerify.reject} — ${rejectTarget.user.name}`
            : t.adminVerify.reject
        }
      >
        <div dir={t.dir} className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {t.adminVerify.quickReasons.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => setReason(qr)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700 hover:border-rose-300 hover:bg-rose-50"
              >
                {qr}
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t.adminVerify.reasonPlaceholder}
            className={inputCls + " resize-none"}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRejectTarget(null)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="danger"
              loading={busyId === rejectTarget?.id}
              onClick={confirmReject}
            >
              {t.adminVerify.confirmReject}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function DocThumb({
  label,
  src,
  hint,
  onClick,
}: {
  label: string;
  src: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-start transition hover:border-brand-400 hover:shadow-sm"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="h-40 w-full object-cover transition group-hover:scale-[1.02]" />
      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 py-2">
        <span className="text-xs font-extrabold text-slate-700">{label}</span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-700">
          <ZoomIn className="h-3 w-3" /> {hint}
        </span>
      </div>
    </button>
  );
}
