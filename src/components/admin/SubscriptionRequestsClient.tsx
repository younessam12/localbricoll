"use client";

import { useState } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

export type SubscriptionRequestRow = {
  id: string;
  status: string;
  requestedAt: string;
  user: { id: string; name: string; email: string; plan: string; subscriptionEndAt: string | null };
};

export function SubscriptionRequestsClient({ initialRows }: { initialRows: SubscriptionRequestRow[] }) {
  const { lang } = useLang();
  const t = uiText[lang];
  const [rows, setRows] = useState(initialRows);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function review(row: SubscriptionRequestRow, action: "activate" | "cancel") {
    setBusy(row.id);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/subscription-requests/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!response.ok) throw new Error("request");
      setRows((all) => all.map((item) => item.id === row.id ? { ...item, status: action === "activate" ? "approved" : "cancelled" } : item));
      setMessage(action === "activate" ? t.subscriptionApproved : t.subscriptionCancelled);
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-4">
      {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{message}</p>}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">{t.subscriptionNoRequests}</div>
      ) : rows.map((row) => (
        <article key={row.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-black text-zinc-900">{row.user.name}</h2>
              <p className="mt-1 text-sm text-stone-500" dir="ltr">{row.user.email}</p>
              <p className="mt-1 text-xs text-stone-400">{new Date(row.requestedAt).toLocaleString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US")}</p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{row.status === "pending" ? t.subscriptionRequestPending : row.status === "approved" ? t.subscriptionApproved : t.subscriptionCancelled}</span>
          </div>
          {row.status === "pending" && (
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" disabled={busy === row.id} onClick={() => void review(row, "activate")} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#14432f] px-4 text-sm font-bold text-white disabled:opacity-60">
                {busy === row.id ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4"/>}{t.subscriptionActivateMonth}
              </button>
              <button type="button" disabled={busy === row.id} onClick={() => void review(row, "cancel")} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-200 px-4 text-sm font-bold text-rose-700 disabled:opacity-60"><X className="h-4 w-4"/>{t.subscriptionCancelFree}</button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
