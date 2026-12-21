"use client";
import Link from "next/link";
import { useState } from "react";
import { LoaderCircle, ShieldAlert } from "lucide-react";

export type AdminReportRow = { id: string; reason: string; details: string; evidenceUrls: string[]; status: string; createdAt: string; listingId: string | null; commentId: string | null; commentBody: string | null; adminNote: string | null; reporterId: string; reporterName: string; reporterEmail: string; reportedUserId: string; reportedName: string; reportedEmail: string; listingTitle: string | null; previousReports: number };

export function AdminReportsClient({ initialRows }: { initialRows: AdminReportRow[] }) {
  const [rows, setRows] = useState(initialRows); const [reason, setReason] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(""); const [notice, setNotice] = useState("");
  async function act(row: AdminReportRow, action: "dismiss" | "warn" | "ban" | "delete_listing") {
    const note = reason[row.id]?.trim() ?? "";
    if ((action === "warn" || action === "ban") && note.length < 4) { setNotice("كتب السبب قبل ما تكمل."); return; }
    setBusy(row.id); setNotice("");
    try {
      const response = await fetch(`/api/admin/reports/${row.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, reason: note }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setNotice(data.error || "ما قدرناش نحفظو الإجراء."); return; }
      setRows((all) => all.filter((item) => item.id !== row.id));
      setNotice(data.reporterEmailSent === false || data.targetEmailSent === false ? "تسجل الإجراء. راجع إعدادات Gmail باش يوصل الإيميل." : "تسجل الإجراء وتوصلو الحسابات بالإشعار.");
    } catch { setNotice("وقع مشكل فالأنترنت."); } finally { setBusy(""); }
  }
  return <div>
    {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-900">{notice}</p>}
    {rows.length ? <div className="space-y-4">{rows.map((row) => <article key={row.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold text-rose-700">{row.reason}{row.commentId ? " · تعليق" : row.listingId ? " · إعلان" : " · حساب"}</p><p className="mt-1 text-xs text-stone-400">{new Date(row.createdAt).toLocaleString("ar-MA")} · توصل الحساب بـ {row.previousReports} بلاغ</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{row.status === "open" ? "مفتوح" : row.status}</span></header>
      <div className="mt-4 grid gap-3 rounded-xl bg-stone-50 p-4 sm:grid-cols-2"><div><p className="text-xs font-bold text-stone-500">صاحب البلاغ</p><p className="mt-1 font-bold text-zinc-900">{row.reporterName}</p><p dir="ltr" className="mt-1 text-xs text-stone-500">{row.reporterEmail}</p></div><div><p className="text-xs font-bold text-stone-500">الحساب المبلّغ عليه</p><Link href={`/users/${row.reportedUserId}`} className="mt-1 inline-block font-bold text-[#14432f] hover:underline">{row.reportedName}</Link><p dir="ltr" className="mt-1 text-xs text-stone-500">{row.reportedEmail}</p><Link href={`/users/${row.reportedUserId}`} className="mt-2 inline-block text-xs font-bold text-[#e47724]">شوف الملف والإعلانات</Link></div></div>
      {row.listingId && <Link href={`/equipment/${row.listingId}#comments`} className="mt-3 inline-block text-sm font-bold text-[#14432f]">الإعلان: {row.listingTitle || "فتح الإعلان"}</Link>}
      {row.commentBody && <blockquote className="mt-3 rounded-xl border-r-4 border-orange-300 bg-orange-50 p-3 text-sm leading-6 text-stone-700">التعليق المبلّغ عليه: {row.commentBody}</blockquote>}
      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-stone-700">{row.details}</p>
      {row.evidenceUrls.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{row.evidenceUrls.map((_, index) => <img key={index} src={`/api/admin/reports/${row.id}/evidence/${index}`} alt={`دليل البلاغ ${index + 1}`} className="h-40 w-full rounded-xl border border-stone-200 bg-stone-50 object-contain" />)}</div>}
      <label className="mt-4 block text-xs font-bold text-stone-600">سبب التحذير أو الحظر<textarea value={reason[row.id] ?? ""} onChange={(event) => setReason((all) => ({ ...all, [row.id]: event.target.value }))} rows={2} maxLength={500} className="mt-1 w-full rounded-xl border border-stone-300 p-3 text-sm" /></label>
      <div className="mt-4 flex flex-wrap gap-2"><button disabled={Boolean(busy)} onClick={() => void act(row, "dismiss")} className="min-h-10 rounded-xl border border-stone-300 px-3 text-xs font-bold text-stone-700">تجاهل البلاغ</button><button disabled={Boolean(busy)} onClick={() => void act(row, "warn")} className="min-h-10 rounded-xl border border-amber-300 px-3 text-xs font-bold text-amber-800">تحذير</button><button disabled={Boolean(busy)} onClick={() => void act(row, "ban")} className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-rose-700 px-3 text-xs font-bold text-white">{busy === row.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShieldAlert className="h-4 w-4" />}حظر الحساب</button>{row.listingId && <button disabled={Boolean(busy)} onClick={() => void act(row, "delete_listing")} className="min-h-10 rounded-xl border border-rose-200 px-3 text-xs font-bold text-rose-700">حذف الإعلان</button>}</div>
    </article>)}</div> : <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">ما كايناش بلاغات فهاد الحالة.</div>}
  </div>;
}
