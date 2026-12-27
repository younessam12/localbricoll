"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Crown, LoaderCircle, Sparkles } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type { PlanPrices } from "@/lib/site-config-shared";

export function SubscriptionPricing({ currentPlan, planPrices: _planPrices, isLoggedIn, initialPlan }: { currentPlan: "free" | "pro"; planPrices: PlanPrices; isLoggedIn: boolean; initialPlan: 1 | 3 | 6 | 12 | null }) {
  const { lang } = useLang();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(initialPlan !== null);
  const [duration, setDuration] = useState<1 | 3 | 6 | 12>(initialPlan ?? 1);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);

  const copy = {
    ar: {
      eyebrow: "خطط مرنة تناسب احتياجاتك",
      title: "باقات الاشتراك",
      intro: "انشر معداتك واستقبل طلبات الكراء",
      paymentTitle: "طرق الدفع",
      paymentIntro: "اختر وسيلة الدفع المناسبة، جميع المعاملات آمنة ومشفرة",
      choosePlan: "اشترك الآن",
      current: "الخطة الحالية",
      best: "الأكثر طلباً",
      perMonth: "درهم / للشهر",
      payment: "معلومات الدفع",
      reference: "استخدم رقم هاتفك أو اسم المستخدم كمرجع للتحويل.",
      method: "طريقة الدفع",
      holder: "صاحب الحساب",
      copyNumber: "نسخ الرقم",
      copied: "تم النسخ",
      receipt: "إيصال الدفع",
      submit: "إرسال الطلب",
      sent: "تم إرسال طلب الاشتراك وهو الآن قيد المراجعة.",
      error: "تعذّر إرسال الطلب.",
      selectMethod: "اختر طريقة الدفع.",
      uploadReceipt: "ارفع إيصال الدفع.",
      home: "العودة للرئيسية",
    },
    fr: {
      eyebrow: "Des plans adaptés à vos besoins",
      title: "Abonnements",
      intro: "Publiez vos équipements et recevez des demandes",
      paymentTitle: "Modes de paiement",
      paymentIntro: "Choisissez votre moyen de paiement",
      choosePlan: "Choisir",
      current: "Forfait actuel",
      best: "Le plus demandé",
      perMonth: "MAD / mois",
      payment: "Informations de paiement",
      reference: "Indiquez votre téléphone ou nom d’utilisateur.",
      method: "Méthode de paiement",
      holder: "Titulaire",
      copyNumber: "Copier",
      copied: "Copié",
      receipt: "Reçu de paiement",
      submit: "Envoyer",
      sent: "Votre demande est en attente.",
      error: "Impossible d’envoyer la demande.",
      selectMethod: "Sélectionnez un paiement.",
      uploadReceipt: "Téléversez le reçu.",
      home: "Retour",
    },
    en: {
      eyebrow: "Flexible plans for your needs",
      title: "Subscription plans",
      intro: "Publish your equipment and receive booking requests",
      paymentTitle: "Payment methods",
      paymentIntro: "Choose your preferred payment method",
      choosePlan: "Subscribe",
      current: "Current plan",
      best: "Most popular",
      perMonth: "MAD / month",
      payment: "Payment information",
      reference: "Use your phone number or username as transfer reference.",
      method: "Payment method",
      holder: "Account holder",
      copyNumber: "Copy",
      copied: "Copied",
      receipt: "Payment receipt",
      submit: "Submit",
      sent: "Your request is pending review.",
      error: "Could not submit the request.",
      selectMethod: "Select a payment method.",
      uploadReceipt: "Upload the receipt.",
      home: "Back home",
    },
  }[lang];

  const methods = [
    ["barid-bank", "Barid Bank", "30045803", "/payment-logos/barid-bank.png"],
    ["cih-bank", "CIH Bank", "3407331211027900", "/payment-logos/cih-bank.png"],
    ["soge", "Soge", "022780000760004001619474", "/payment-logos/soge.png"],
    ["wafacash", "Wafacash", "0708-086937", "/payment-logos/wafacash.png"],
    ["cash-plus", "Cash Plus", "0694948256", "/payment-logos/cash-plus.png"],
    ["simple", "Simple", "007150000633430040252544", "/payment-logos/simple.png"],
  ] as const;
  const plans = [
    { months: 1 as const, price: 93, monthly: 93, title: lang === "ar" ? "شهر واحد" : lang === "fr" ? "1 mois" : "1 month", saving: null },
    { months: 3 as const, price: 249, monthly: 83, title: lang === "ar" ? "3 أشهر" : lang === "fr" ? "3 mois" : "3 months", saving: "11%" },
    { months: 6 as const, price: 449, monthly: 75, title: lang === "ar" ? "6 أشهر" : lang === "fr" ? "6 mois" : "6 months", saving: "19%" },
    { months: 12 as const, price: 799, monthly: 67, title: lang === "ar" ? "سنة كاملة" : lang === "fr" ? "12 mois" : "1 year", saving: "28%" },
  ] as const;
  const selectedMethod = methods.find(([id]) => id === paymentMethod);
  const features = lang === "ar"
    ? ["نشر معدات بلا حدود", "ظهور في المقدمة", "شارة موثوقة", "دعم الأولوية"]
    : lang === "fr"
      ? ["Publication illimitée", "Priorité dans les résultats", "Badge vérifié", "Support prioritaire"]
      : ["Unlimited listings", "Priority visibility", "Verified badge", "Priority support"];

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
      form.set("priceMad", String(plans.find((plan) => plan.months === duration)?.price ?? 0));
      form.set("receipt", receipt);
      const response = await fetch("/api/subscription-requests", { method: "POST", body: form });
      if (!response.ok) throw new Error();
      setMessage(copy.sent); setShowForm(false); setReceipt(null);
    } catch { setMessage(copy.error); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:py-9" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="mx-auto max-w-2xl text-center">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-1.5 text-xs font-black text-[#e47724]">
          <Sparkles className="h-4 w-4" /> {copy.eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-black text-zinc-900 sm:text-4xl">{copy.title}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-base">{copy.intro}</p>
      </header>

      <div className="mt-6 grid grid-cols-2 items-stretch gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        {plans.map((plan) => {
          const highlighted = plan.months === 6;
          const selected = duration === plan.months;
          return (
            <article key={plan.months} className={`relative flex min-h-[280px] flex-col rounded-xl border bg-white px-2 pb-3 pt-6 text-center shadow-sm transition sm:min-h-[330px] sm:rounded-2xl sm:px-4 ${highlighted ? "border-2 border-[#14432f] shadow-[0_14px_28px_-18px_rgba(20,67,47,.7)]" : "border-stone-200"} ${selected ? "ring-2 ring-[#ef7b22]/20" : ""}`}>
              {highlighted && (
                <span className="absolute -top-2 start-1/2 z-10 inline-flex max-w-[calc(100%-1.25rem)] -translate-x-1/2 items-center justify-center gap-0.5 whitespace-nowrap rounded-full bg-[#ef7b22] px-1.5 py-0.5 text-[8px] font-black text-white shadow-sm sm:-top-3 sm:max-w-none sm:gap-1 sm:px-3 sm:py-1 sm:text-[11px]">
                  <Crown className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" /> {copy.best}
                </span>
              )}
              {plan.saving && <span className="absolute end-3 top-3 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-black text-[#ef7b22]">{lang === "ar" ? `وفّر ${plan.saving}` : `-${plan.saving}`}</span>}
              <div className="flex min-h-7 items-center justify-center gap-1 text-[11px] font-black text-zinc-800 sm:gap-2 sm:text-sm">
                <span className="rounded-lg border border-stone-200 p-1 text-[#14432f] sm:p-1.5">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
                </span>
                {plan.title}
              </div>
              <p className="mt-3 text-2xl font-black text-[#14432f] sm:text-4xl">{plan.monthly} <span className="text-xs sm:text-base">درهم</span></p>
              <p className="mt-1 text-xs font-bold text-stone-400">{lang === "ar" ? "/ الشهر" : lang === "fr" ? "/ mois" : "/ month"}</p>
              <p className="mt-2 text-xs font-bold text-stone-500">{plan.price} MAD</p>
              <ul className="mt-3 flex-1 space-y-1.5 text-[10px] text-stone-700 sm:mt-4 sm:space-y-2 sm:text-sm">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><Check className="h-3 w-3" /></span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => {
                setDuration(plan.months);
                if (!isLoggedIn) {
                  window.location.assign(`/auth/login?next=${encodeURIComponent(`/pricing?plan=${plan.months}`)}`);
                  return;
                }
                setShowForm(true);
              }} disabled={currentPlan === "pro"} className={`mt-3 min-h-9 w-full rounded-full border text-xs font-black transition disabled:opacity-60 sm:mt-4 sm:min-h-10 sm:text-sm ${highlighted ? "border-[#ef7b22] bg-[#ef7b22] text-white hover:bg-[#dc6917]" : "border-[#14432f] bg-white text-[#14432f] hover:bg-[#14432f] hover:text-white"}`}>
                {currentPlan === "pro" ? copy.current : copy.choosePlan}
              </button>
            </article>
          );
        })}
      </div>

      <section className="mt-10">
        <header className="text-center">
          <h2 className="text-xl font-black text-[#14432f] sm:text-2xl">{copy.paymentTitle}</h2>
          <p className="mt-2 text-xs text-stone-500 sm:text-sm">{copy.paymentIntro}</p>
        </header>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {methods.map(([id, name, number, logo]) => (
            <button
              type="button"
              key={id}
              onClick={() => { setPaymentMethod(id); setCopied(false); setShowForm(true); }}
              aria-pressed={paymentMethod === id}
              className={`grid h-16 place-items-center rounded-xl border bg-white px-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${paymentMethod === id ? "border-[#14432f] ring-2 ring-[#14432f]/10" : "border-stone-200"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt={name} className="max-h-10 max-w-full object-contain" />
            </button>
          ))}
        </div>
      </section>

      {message && <p role="status" className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-bold text-emerald-800">{message}</p>}
      {showForm && (
        <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-2"><Crown className="h-5 w-5 text-[#e47724]"/><h2 className="text-xl font-black">{copy.payment} · {plans.find((plan) => plan.months === duration)?.title}</h2></div>
          <p className="mt-2 text-sm leading-6 text-stone-600">{copy.reference}</p>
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
