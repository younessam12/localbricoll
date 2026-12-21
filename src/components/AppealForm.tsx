"use client";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";

export function AppealForm() {
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { const response = await fetch("/api/appeal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) }); const data = await response.json().catch(() => ({})); if (!response.ok) { setError(data.error || "ما قدرناش نصيفطو الطعن."); return; } window.location.reload(); }
    catch { setError("وقع مشكل فالأنترنت. عاود المحاولة."); } finally { setBusy(false); }
  }
  return <form onSubmit={submit}><h2 className="text-lg font-black text-zinc-900">طعن في القرار</h2><label className="mt-2 block text-sm leading-6 text-stone-600">شرح لينا علاش كتشوف أن القرار خاصو يتراجع. كتب على الأقل 10 حروف.</label><textarea required minLength={10} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="mt-3 w-full rounded-2xl border border-stone-300 p-4 text-sm leading-7 outline-none focus:border-[#14432f]"/>{error && <p role="alert" className="mt-2 text-sm font-bold text-rose-700">{error}</p>}<button disabled={busy || message.trim().length < 10} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#14432f] px-4 text-sm font-bold text-white disabled:opacity-50">{busy && <LoaderCircle className="h-4 w-4 animate-spin"/>}صيفط الطعن</button></form>;
}
