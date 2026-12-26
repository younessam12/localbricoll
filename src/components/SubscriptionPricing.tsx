"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Crown, Info, LoaderCircle } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

export function SubscriptionPricing({ currentPlan }: { currentPlan: "free" | "pro" }) {
  const { lang } = useLang();
  const t = uiText[lang];
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function requestUpgrade() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/subscription-requests", { method: "POST" });
      if (!response.ok) throw new Error("request");
      setMessage(t.upgradeRequestSent);
    } catch {
      setMessage(t.upgradeRequestError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e47724]">LocalBrico</p>
        <h1 className="mt-3 text-3xl font-black text-zinc-900 sm:text-4xl">{t.pricingTitle}</h1>
        <p className="mt-3 text-sm leading-7 text-stone-600">{t.pricingIntro}</p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-zinc-900">{t.freePlanTitle}</h2>
          <p className="mt-3 text-3xl font-black text-[#14432f]">0 <span className="text-sm">MAD</span></p>
          <ul className="mt-6 space-y-3 text-sm text-stone-700">
            {[t.freeLimit, t.freeBasic, t.freeNormalSearch].map((feature) => (
              <li key={feature} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600"/>{feature}</li>
            ))}
          </ul>
          <button disabled className="mt-7 min-h-12 w-full rounded-xl border border-stone-200 bg-stone-50 text-sm font-bold text-stone-500">{t.chooseFree}</button>
        </article>

        <article className="relative overflow-hidden rounded-3xl border-2 border-[#14432f] bg-[#14432f] p-6 text-white shadow-[0_20px_50px_-20px_rgba(20,67,47,.55)]">
          <div className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-white/5"/>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black">{t.proPlanTitle}</h2>
            <Crown className="h-6 w-6 text-amber-300"/>
          </div>
          <p className="mt-3 text-3xl font-black">{t.perMonth}</p>
          <ul className="mt-6 space-y-3 text-sm text-white/90">
            {[t.proUnlimited, t.proBadge, t.proPriority].map((feature) => (
              <li key={feature} className="flex items-center gap-2"><Check className="h-4 w-4 text-amber-300"/>{feature}</li>
            ))}
          </ul>
          {currentPlan === "pro" ? (
            <div className="mt-7 min-h-12 w-full rounded-xl bg-white/10 text-center text-sm font-bold leading-[3rem]">{t.chooseFree}</div>
          ) : (
            <button type="button" onClick={() => void requestUpgrade()} disabled={busy} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-black text-zinc-950 hover:bg-orange-400 disabled:opacity-60">
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Crown className="h-4 w-4"/>}
              {t.requestPro}
            </button>
          )}
        </article>
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0"/>
        <p>{t.paymentSoon}</p>
      </div>
      {message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{message}</p>}
      <div className="mt-6 text-center"><Link href="/" className="text-sm font-bold text-[#14432f] underline underline-offset-4">{lang === "ar" ? "العودة للرئيسية" : lang === "fr" ? "Retour à l’accueil" : "Back to home"}</Link></div>
    </div>
  );
}
