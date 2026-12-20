"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileCheck2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { LangToggle, useLang } from "@/components/LanguageProvider";
import { Button, cardCls } from "@/components/ui";
import { cn } from "@/lib/utils";

type LatestVerification = {
  id: string;
  documentType: string;
  idFrontImage: string;
  idBackImage: string | null;
  selfieImage: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
} | null;

type VerifyUser = {
  id: string;
  name: string;
  verificationStatus: string;
  verificationRejectionReason: string | null;
};

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onerror = () => reject(new Error("img_error"));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function IdentityVerificationClient({
  user,
  initialLatest,
}: {
  user: VerifyUser;
  initialLatest: LatestVerification;
}) {
  const { lang, t } = useLang();
  const [status, setStatus] = useState(user.verificationStatus);
  const [rejectionReason, setRejectionReason] = useState(user.verificationRejectionReason);
  const [latest, setLatest] = useState<LatestVerification>(initialLatest);

  const [docType, setDocType] = useState<"id_card" | "passport">(
    initialLatest?.documentType === "passport" ? "passport" : "id_card"
  );
  const [idFront, setIdFront] = useState<string>(initialLatest?.status === "rejected" ? "" : "");
  const [idBack, setIdBack] = useState<string>("");
  const [selfie, setSelfie] = useState<string>("");

  const [previewStep, setPreviewStep] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Camera selfie modal/inline state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }

  async function openCamera() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t.verify.cameraError);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(t.verify.cameraError);
    }
  }

  function captureSelfie() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    const w = video.videoWidth || 720;
    const h = video.videoHeight || 540;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Mirror horizontally to match natural selfie preview
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    setSelfie(canvas.toDataURL("image/jpeg", 0.85));
    stopCamera();
    setError(null);
  }

  async function handleFileSelect(
    file: File | undefined,
    setter: (val: string) => void
  ) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError(t.verify.invalidImage);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(t.verify.fileTooLarge);
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setter(compressed);
    } catch {
      setError(t.verify.invalidImage);
    }
  }

  const hasAllRequired =
    Boolean(idFront) &&
    Boolean(selfie) &&
    (docType === "passport" || Boolean(idBack));

  function goToPreview() {
    setError(null);
    if (!hasAllRequired) {
      setError(t.verify.missingFiles);
      return;
    }
    setPreviewStep(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitVerification() {
    setError(null);
    if (!hasAllRequired) {
      setError(t.verify.missingFiles);
      return;
    }
    if (!confirmed) {
      setError(t.verify.mustConfirm);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType: docType,
          idFrontImage: idFront,
          idBackImage: docType === "id_card" ? idBack : null,
          selfieImage: selfie,
        }),
      });
      const data = await res.json().catch(() => ({}));
      setSubmitting(false);
      if (!res.ok) {
        setError(data.error ?? "Error");
        return;
      }
      setStatus("pending");
      setRejectionReason(null);
      setLatest(data.verification);
      setSuccessMsg(t.verify.submitSuccess);
      setPreviewStep(false);
    } catch {
      setSubmitting(false);
      setError(t.login.networkError);
    }
  }

  const BackIcon = lang === "fr" ? ArrowLeft : ArrowRight;

  return (
    <div dir={t.dir} className="min-h-screen bg-[#fafaf9] pb-14">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <LangToggle />
            <Link
              href="/dashboard"
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-zinc-800 transition hover:bg-stone-50"
            >
              {t.common.dashboard}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Progress Stepper */}
        <div className="mb-6 grid grid-cols-3 gap-2 rounded-xl border border-stone-200 bg-white p-1.5 text-center text-[11px] font-extrabold sm:text-xs">
          <div className="rounded-lg bg-emerald-50 px-2 py-2 text-[#14432f]">{t.verify.stepAccount}</div>
          <div
            className={cn(
              "rounded-lg px-2 py-2",
              status === "verified" ? "bg-emerald-50 text-[#14432f]" : "bg-[#14432f] text-white"
            )}
          >
            {t.verify.stepIdentity}
          </div>
          <div
            className={cn(
              "rounded-lg px-2 py-2",
              status === "verified" ? "bg-[#14432f] text-white" : "bg-stone-100 text-stone-400"
            )}
          >
            {t.verify.stepPublish}
          </div>
        </div>

        {/* Title Header */}
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2f7f4] px-3 py-1 text-xs font-black text-[#14432f]">
            <ShieldCheck className="h-3.5 w-3.5" /> {t.verify.badge}
          </span>
          <h1 className="mt-3 text-2xl font-black text-zinc-900 sm:text-3xl">{t.verify.title}</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-stone-500">{t.verify.subtitle}</p>
        </div>

        {successMsg && (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-bold text-emerald-800 animate-fade-up">
            {successMsg}
          </div>
        )}

        {/* STATE 1: VERIFIED */}
        {status === "verified" && (
          <div className={cn(cardCls, "p-6 text-center sm:p-10 animate-fade-up")}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="mt-4 text-xl font-black text-slate-900">{t.verify.statusVerifiedTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{t.verify.statusVerifiedDesc}</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/equipment/new"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
              >
                <Sparkles className="h-4 w-4" /> {t.verify.postEquipmentCta}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                {t.common.dashboard}
              </Link>
            </div>
          </div>
        )}

        {/* STATE 2: PENDING */}
        {status === "pending" && (
          <div className="space-y-5 animate-fade-up">
            <div className={cn(cardCls, "border-amber-200 bg-amber-50/70 p-6 text-center sm:p-8")}>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <Clock className="h-8 w-8" />
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-200/80 px-3 py-1 text-xs font-black text-amber-900">
                {t.common.status}: {t.common.pending}
              </span>
              <h2 className="mt-3 text-xl font-black text-slate-900">{t.verify.statusPendingTitle}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{t.verify.statusPendingDesc}</p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800"
                >
                  {t.common.dashboard}
                </Link>
                <Link
                  href="/equipment"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  {t.gate.browseMeanwhile}
                </Link>
              </div>
            </div>

            {latest && (
              <div className={cn(cardCls, "p-5 sm:p-6")}>
                <h3 className="mb-4 text-sm font-black text-slate-900">{t.verify.submittedDocsTitle}</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <PreviewTile label={t.verify.previewFront} src={latest.idFrontImage} />
                  {latest.documentType === "id_card" && latest.idBackImage && (
                    <PreviewTile label={t.verify.previewBack} src={latest.idBackImage} />
                  )}
                  <PreviewTile label={t.verify.previewSelfie} src={latest.selfieImage} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STATE 3: UNVERIFIED OR REJECTED */}
        {(status === "unverified" || status === "rejected") && (
          <div className="space-y-5">
            {status === "rejected" && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5 animate-fade-up">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div>
                    <p className="text-sm font-black text-rose-800">{t.verify.statusRejectedTitle}</p>
                    <p className="mt-1 text-xs text-rose-700">{t.verify.statusRejectedDesc}</p>
                    {rejectionReason && (
                      <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-xs font-bold text-rose-800">
                        {t.verify.rejectionReasonLabel} {rejectionReason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 animate-fade-in">
                {error}
              </div>
            )}

            {!previewStep ? (
              <div className={cn(cardCls, "space-y-6 p-5 sm:p-7")}>
                {/* 1. Document Type */}
                <div>
                  <label className="mb-2.5 block text-sm font-black text-slate-900">
                    {t.verify.docTypeLabel}
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDocType("id_card");
                        setError(null);
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border-2 p-4 text-start transition",
                        docType === "id_card"
                          ? "border-brand-500 bg-brand-50/70"
                          : "border-slate-200 hover:border-slate-300"
                      )}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                        <CreditCard className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-black text-slate-900">{t.verify.idCard}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{t.verify.idCardHint}</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDocType("passport");
                        setError(null);
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border-2 p-4 text-start transition",
                        docType === "passport"
                          ? "border-[#14432f] bg-[#f2f7f4]"
                          : "border-stone-200 hover:border-stone-300"
                      )}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[#14432f]">
                        <FileCheck2 className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-black text-slate-900">{t.verify.passport}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{t.verify.passportHint}</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* 2. Document Uploads */}
                <div className={cn("grid gap-4", docType === "id_card" ? "sm:grid-cols-2" : "grid-cols-1")}>
                  <UploadBox
                    label={docType === "id_card" ? t.verify.idFrontLabel : t.verify.passportPageLabel}
                    value={idFront}
                    onSelect={(f) => handleFileSelect(f, setIdFront)}
                    onClear={() => setIdFront("")}
                    uploadText={t.verify.uploadBtn}
                    replaceText={t.verify.replaceBtn}
                  />
                  {docType === "id_card" && (
                    <UploadBox
                      label={t.verify.idBackLabel}
                      value={idBack}
                      onSelect={(f) => handleFileSelect(f, setIdBack)}
                      onClear={() => setIdBack("")}
                      uploadText={t.verify.uploadBtn}
                      replaceText={t.verify.replaceBtn}
                    />
                  )}
                </div>

                {/* 3. Selfie Upload / Live Camera */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-slate-900">{t.verify.selfieLabel}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{t.verify.selfieHint}</p>
                    </div>
                    {!cameraOpen && (
                      <button
                        type="button"
                        onClick={openCamera}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                      >
                        <Camera className="h-4 w-4" /> {t.verify.takeSelfieBtn}
                      </button>
                    )}
                  </div>

                  {cameraError && (
                    <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">
                      {cameraError}
                    </p>
                  )}

                  {cameraOpen && (
                    <div className="mb-4 overflow-hidden rounded-2xl border border-slate-200 bg-black">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="aspect-video w-full -scale-x-100 object-cover"
                      />
                      <div className="flex items-center justify-center gap-3 bg-slate-900 p-3">
                        <button
                          type="button"
                          onClick={captureSelfie}
                          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-black text-white hover:bg-brand-700"
                        >
                          <Camera className="h-4 w-4" /> {t.verify.captureBtn}
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                        >
                          {t.verify.closeCameraBtn}
                        </button>
                      </div>
                    </div>
                  )}

                  <UploadBox
                    label=""
                    value={selfie}
                    capture="user"
                    onSelect={(f) => handleFileSelect(f, setSelfie)}
                    onClear={() => setSelfie("")}
                    uploadText={t.verify.uploadBtn}
                    replaceText={t.verify.replaceBtn}
                    compact
                  />
                </div>

                {/* Next: Preview */}
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    href="/dashboard"
                    className="text-center text-xs font-bold text-slate-400 hover:text-slate-600"
                  >
                    {t.common.skipForNow}
                  </Link>
                  <Button type="button" onClick={goToPreview} className="w-full py-3 sm:w-auto sm:px-7">
                    <Eye className="h-4 w-4" /> {t.verify.reviewBtn}
                  </Button>
                </div>
              </div>
            ) : (
              /* PREVIEW BEFORE SUBMITTING */
              <div className={cn(cardCls, "space-y-6 p-5 sm:p-7 animate-fade-up")}>
                <div>
                  <h2 className="text-lg font-black text-slate-900">{t.verify.previewSectionTitle}</h2>
                  <p className="mt-1 text-xs text-slate-500">{t.verify.previewSectionDesc}</p>
                </div>

                <div className={cn("grid gap-4", docType === "id_card" ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
                  <PreviewTile label={t.verify.previewFront} src={idFront} />
                  {docType === "id_card" && idBack && (
                    <PreviewTile label={t.verify.previewBack} src={idBack} />
                  )}
                  <PreviewTile label={t.verify.previewSelfie} src={selfie} />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => {
                      setConfirmed(e.target.checked);
                      setError(null);
                    }}
                    className="mt-0.5 h-4 w-4 rounded accent-brand-600"
                  />
                  <span className="text-xs font-bold leading-5 text-slate-700">{t.verify.confirmCheck}</span>
                </label>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setPreviewStep(false)}
                    disabled={submitting}
                    className="w-full sm:w-auto"
                  >
                    <BackIcon className="h-4 w-4" /> {t.verify.editBtn}
                  </Button>
                  <Button
                    type="button"
                    onClick={submitVerification}
                    loading={submitting}
                    className="w-full py-3 sm:w-auto sm:px-8"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> {t.verify.submitting}
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" /> {t.verify.submitBtn}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function UploadBox({
  label,
  value,
  onSelect,
  onClear,
  uploadText,
  replaceText,
  capture,
  compact = false,
}: {
  label: string;
  value: string;
  onSelect: (f: File | undefined) => void;
  onClear: () => void;
  uploadText: string;
  replaceText: string;
  capture?: "user" | "environment";
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div>
      {label && <p className="mb-2 text-xs font-black text-slate-700">{label}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture={capture}
        className="hidden"
        onChange={(e) => {
          onSelect(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {value ? (
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label || "preview"}
            className={cn("w-full object-cover", compact ? "h-48" : "h-44")}
          />
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-white px-3 py-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" /> {replaceText}
            </button>
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Remove"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white text-center transition hover:border-brand-400 hover:bg-brand-50/40",
            compact ? "py-7 px-4" : "py-9 px-4"
          )}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {capture === "user" ? <ImagePlus className="h-5 w-5" /> : <Upload className="h-5 w-5" />}
          </span>
          <span className="text-xs font-extrabold text-slate-700">{uploadText}</span>
          <span className="text-[11px] text-slate-400">JPG, PNG, WebP</span>
        </button>
      )}
    </div>
  );
}

function PreviewTile({ label, src }: { label: string; src: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="h-44 w-full object-cover" />
      <p className="border-t border-slate-200 bg-white px-3 py-2 text-center text-xs font-extrabold text-slate-700">
        {label}
      </p>
    </div>
  );
}
