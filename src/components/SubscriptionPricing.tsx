"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Crown, LoaderCircle, Sparkles } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type { PlanPrices } from "@/lib/site-config-shared";

export function SubscriptionPricing({ currentPlan, planPrices, isLoggedIn, initialPlan }: { currentPlan: "free" | "pro"; planPrices: PlanPrices; isLoggedIn: boolean; initialPlan: 1 | 3 | 6 | 12 | null }) {
  const { lang } = useLang();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(initialPlan !== null);
  const [duration, setDuration] = useState<1 | 3 | 6 | 12>(initialPlan ?? 1);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  const copy = {
    ar: { title: "خطط الاشتراك", intro: "اختر المدة المناسبة ومكّن نشر معداتك.", free: "مجانية", browse: "تصفح المعدات", message: "المراسلة والحجز", publish: "نشر المعدات يتطلب اشتراكاً مدفوعاً نشيطاً", choose: "الخطة الحالية", choosePlan: "اختر الخطة", perMonth: "MAD / الشهر", best: "أفضل قيمة", payment: "معلومات الدفع", reference: "استخدم رقم هاتفك أو اسم المستخدم كمرجع للتحويل.", method: "طريقة الدفع", holder: "صاحب الحساب", copyNumber: "نسخ الرقم", copied: "تم النسخ", receipt: "إيصال الدفع (صورة أو PDF، 5 ميغابايت كحد أقصى)", submit: "إرسال الطلب", sent: "تم إرسال طلب الاشتراك وهو الآن قيد المراجعة.", error: "تعذّر إرسال الطلب.", selectMethod: "اختر طريقة الدفع.", uploadReceipt: "ارفع إيصال الدفع.", home: "العودة للرئيسية", month: "شهر", months: "أشهر" },
    fr: { title: "Forfaits d’abonnement", intro: "Choisissez la durée adaptée et publiez vos équipements.", free: "Gratuite", browse: "Parcourir les équipements", message: "Messagerie et réservation", publish: "La publication nécessite un abonnement actif", choose: "Forfait actuel", choosePlan: "Choisir", perMonth: "MAD / mois", best: "Meilleur rapport", payment: "Informations de paiement", reference: "Indiquez votre numéro de téléphone ou nom d’utilisateur comme référence du virement.", method: "Méthode de paiement", holder: "Titulaire", copyNumber: "Copier le numéro", copied: "Copié", receipt: "Reçu de paiement (image ou PDF, 5 Mo max)", submit: "Envoyer la demande", sent: "Votre demande d’abonnement est en attente.", error: "Impossible d’envoyer la demande.", selectMethod: "Sélectionnez une méthode de paiement.", uploadReceipt: "Téléversez le reçu.", home: "Retour à l’accueil", month: "mois", months: "mois" },
    en: { title: "Subscription plans", intro: "Choose the right duration and start publishing your equipment.", free: "Free", browse: "Browse equipment", message: "Messaging and booking", publish: "Publishing requires an active paid subscription", choose: "Current plan", choosePlan: "Choose plan", perMonth: "MAD / month", best: "Best value", payment: "Payment information", reference: "Put your phone number or username as the transfer reference.", method: "Payment method", holder: "Account holder", copyNumber: "Copy number", copied: "Copied", receipt: "Payment receipt (image or PDF, max 5 MB)", submit: "Submit request", sent: "Your subscription request is pending review.", error: "Could not submit the request.", selectMethod: "Select a payment method.", uploadReceipt: "Upload a payment receipt.", home: "Back to home", month: "month", months: "months" },
  }[lang];

  const methods = [
    ["barid-bank", "Barid Bank", "30045803", "/payment-logos/barid-bank.png"],
    ["cih-bank", "CIH Bank", "3407331211027900", "/payment-logos/cih-bank.png"],
    ["soge", "Soge", "022780000760004001619474", "/payment-logos/soge.png"],
    ["wafacash", "Wafacash", "0708-086937", "/payment-logos/wafacash.png"],
    ["cash-plus", "Cash Plus", "0694948256", "/payment-logos/cash-plus.png"],
    ["simple", "Simple", "007150000633430040252544", "/payment-logos/simple.png"],
  ] as const;
  const plans = [1, 3, 6, 12] as const;
  const selectedMethod = methods.find(([id]) => id === paymentMethod);

  async function submit() {
    setBusy(true); setMessage("");
    try {
      if (!paymentMethod) { setMessage(copy.selectMethod); return; }
      if (!receipt) { setMessage(copy.uploadReceipt); return; }
      const form = new FormData();
      const methodName = methods.find(([id]) => id === paymentMethod)?.[1];
      if (!methodName) { setMessage(copy.selectMethod); return; }
      form.set("paymentMethod", methodName);
      form.set("durationMonths", String(duration));
      form.set("receipt", receipt);
      const response = await fetch("/api/subscription-requests", { method: "POST", body: form });
      if (!response.ok) throw new Error();
      setMessage(copy.sent); setShowForm(false); setReceipt(null);
    } catch { setMessage(copy.error); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e47724]">LocalBrico</p>
        <h1 className="mt-3 text-3xl font-black text-zinc-900 sm:text-4xl">{copy.title}</h1>
        <p className="mt-3 text-sm leading-7 text-stone-600">{copy.intro}</p>
      </header>

      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <article className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-1">
          <h2 className="text-lg font-black text-zinc-900">{copy.free}</h2>
          <p className="mt-4 text-3xl font-black text-[#14432f]">0 <span className="text-sm">MAD</span></p>
          <ul className="mt-5 space-y-3 text-sm text-stone-700">
            {[copy.browse, copy.message, copy.publish].map((feature) => <li key={feature} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"/><span>{feature}</span></li>)}
          </ul>
          <button disabled className="mt-6 min-h-11 w-full rounded-xl bg-stone-100 text-sm font-bold text-stone-500">{copy.choose}</button>
        </article>

        {plans.map((months) => {
          const price = planPrices[String(months) as keyof PlanPrices];
          const monthly = months === 1 ? price : Math.round(price / months);
          return (
            <article key={months} className={`relative overflow-hidden rounded-3xl p-5 shadow-sm transition ${months === 12 ? "border-2 border-[#e47724] bg-[#14432f] text-white" : "border border-stone-200 bg-white text-zinc-900"}`}>
              {months === 12 && <span className="absolute end-4 top-4 inline-flex items-center gap-1 rounded-full bg-orange-400 px-2.5 py-1 text-[11px] font-black text-zinc-950"><Sparkles size={12}/>{copy.best}</span>}
              <h2 className="pe-20 text-lg font-black">{months} {months === 1 ? copy.month : copy.months}</h2>
              <p className="mt-4 text-3xl font-black">{price} <span className="text-sm">MAD</span></p>
              <p className={`mt-1 text-xs ${months === 12 ? "text-white/70" : "text-stone-500"}`}>{monthly} {copy.perMonth}</p>
              <button type="button" onClick={() => {
                setDuration(months);
                if (!isLoggedIn) {
                  window.location.assign(`/auth/login?next=${encodeURIComponent(`/pricing?plan=${months}`)}`);
                  return;
                }
                setShowForm(true);
              }} disabled={currentPlan === "pro"} className={`mt-6 min-h-11 w-full rounded-xl text-sm font-black disabled:opacity-60 ${months === 12 ? "bg-orange-500 text-zinc-950" : "bg-[#14432f] text-white"}`}>
                {currentPlan === "pro" ? copy.choose : copy.choosePlan}
              </button>
            </article>
          );
        })}
      </div>

      {message && <p role="status" className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{message}</p>}
      {showForm && (
        <section className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-2"><Crown className="h-5 w-5 text-[#e47724]"/><h2 className="text-xl font-black">{copy.payment} · {duration} {duration === 1 ? copy.month : copy.months}</h2></div>
          <p className="mt-2 text-sm leading-6 text-stone-600">{copy.reference}</p>
          <div className="mt-5 w-full rounded-xl bg-slate-50 p-3 shadow-md sm:p-4">
            <p className="mb-3 capitalize text-sm font-semibold text-zinc-800">{copy.method}</p>
            <div className="flex flex-col gap-1">
              {methods.map(([id, name, number, logo]) => (
                <label
                  key={id}
                  className="relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-lg border border-transparent p-2.5 transition-all duration-500 hover:bg-slate-200 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 has-[:checked]:font-bold has-[:checked]:text-indigo-900 sm:p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-12 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-white px-2 shadow-sm">
                      {!failedLogos[id] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={logo}
                          alt=""
                          className="h-10 w-full max-w-full object-contain"
                          onError={() => setFailedLogos((current) => ({ ...current, [id]: true }))}
                        />
                      )}
                    </div>
                    <span className="min-w-0 truncate text-sm sm:text-base">{name}</span>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    value={id}
                    checked={paymentMethod === id}
                    onChange={() => { setPaymentMethod(id); setCopied(false); }}
                    className="h-5 w-5 shrink-0 border-slate-300 text-indigo-500 checked:text-indigo-500 checked:ring-0 focus:ring-0 focus:ring-current"
                  />
                </label>
              ))}
            </div>
          </div>
          {selectedMethod && (
            <div className="mt-5 rounded-2xl border-2 border-emerald-100 bg-emerald-50 p-5 sm:p-6">
              <p className="text-sm font-bold text-[#14432f]">{selectedMethod[1]}</p>
              <p className="mt-2 text-sm text-stone-700">{copy.holder}: <strong>Mohamed Aboussouf</strong></p>
              <p dir="ltr" className="mt-4 break-all text-xl font-black tracking-wide text-zinc-950 sm:text-3xl" style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{selectedMethod[2]}</p>
              <button type="button" onClick={async () => { await navigator.clipboard.writeText(selectedMethod[2]); setCopied(true); }} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#14432f] px-5 text-sm font-black text-white sm:w-auto">
                {copied ? <Check size={18}/> : <Copy size={18}/>} {copied ? copy.copied : copy.copyNumber}
              </button>
            </div>
          )}
          <label className="mt-5 block text-sm font-black text-zinc-800">{copy.receipt}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setReceipt(event.target.files?.[0] ?? null)} className="mt-2 block w-full rounded-xl border border-stone-300 p-2 text-sm"/></label>
          <button type="button" onClick={() => void submit()} disabled={busy} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#14432f] px-5 text-sm font-black text-white disabled:opacity-60">
            {busy ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Crown className="h-4 w-4"/>}{copy.submit}
          </button>
        </section>
      )}
      <div className="mt-7 text-center"><Link href="/" className="text-sm font-bold text-[#14432f] underline underline-offset-4">{copy.home}</Link></div>
    </div>
  );
}
