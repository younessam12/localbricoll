"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";

const methods = [
  ["Barid Bank", "30045803"],
  ["CIH Bank", "3407331211027900"],
  ["Société Générale", "022780000760004001619474"],
  ["Wafacash", "0708-086937"],
  ["Cash Plus", "0694948256"],
  ["Simple", "007150000633430040252544"],
] as const;

const copy = {
  fr: {
    title: "Paiement manuel", holder: "Titulaire", button: "Copier", copied: "Copié",
    error: "Copie impossible. Copiez le numéro manuellement.",
    intro: "Pour le virement, indiquez votre numéro de téléphone ou votre nom d’utilisateur en référence. Nous activerons votre abonnement manuellement après vérification du paiement.",
  },
  ar: {
    title: "الدفع اليدوي", holder: "صاحب الحساب", button: "نسخ", copied: "تم النسخ",
    error: "تعذّر النسخ. انسخ الرقم يدوياً.",
    intro: "عند تحويل المبلغ، اكتب رقم هاتفك أو اسم المستخدم كمرجع. سنفعّل اشتراكك يدوياً بعد التحقق من الدفع.",
  },
  en: {
    title: "Manual payment", holder: "Account holder", button: "Copy", copied: "Copied",
    error: "Copy failed. Please copy the number manually.",
    intro: "Include your phone number or username as the transfer reference. We will activate your subscription manually after verifying payment.",
  },
};

export function PaymentInstructions() {
  const { lang } = useLang();
  const t = copy[lang];
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState(false);

  async function copyNumber(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setError(false);
      setCopied(number);
      window.setTimeout(() => setCopied((current) => current === number ? null : current), 2200);
    } catch {
      setError(true);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
      <h2 className="text-lg font-bold text-[#14432f]">{t.title}</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">{t.intro}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {methods.map(([name, number]) => (
          <article key={name} className="min-w-0 rounded-xl border border-stone-200 bg-stone-50 p-4">
            <h3 className="font-bold text-zinc-900">{name}</h3>
            <p className="mt-1 text-xs text-stone-600">{t.holder} · Mohamed Aboussouf</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span dir="ltr" className="select-all break-all font-mono text-sm text-zinc-900">{number}</span>
              <button type="button" onClick={() => void copyNumber(number)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 text-xs font-bold text-[#14432f] hover:bg-emerald-50">
                {copied === number ? <Check size={15}/> : <Copy size={15}/>}
                <span aria-live="polite">{copied === number ? t.copied : t.button}</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{t.error}</p>}
    </section>
  );
}
