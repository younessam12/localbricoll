"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeDollarSign, Eye, EyeOff, IdCard, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { AuthVisualLayout } from "@/components/auth/AuthVisualLayout";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import { useLang } from "@/components/LanguageProvider";
import { inputCls } from "@/components/ui";

function LoginForm() {
  const { lang, t } = useLang();
  const params = useSearchParams();
  const nextUrl = params.get("next");
  const authError = params.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(authError === "google_link_required"
    ? (lang === "fr" ? "Connectez-vous à votre compte, puis associez Google depuis votre profil." : lang === "ar" ? "سجّل الدخول إلى حسابك ثم اربط Google من ملفك الشخصي." : "Sign in to your account, then link Google from your profile.")
    : authError === "google_unavailable"
    ? (lang === "fr" ? "La connexion Google n’est pas configurée sur ce site." : lang === "ar" ? "تسجيل الدخول عبر Google غير مُعدّ على هذا الموقع." : "Google sign-in is not configured for this site.")
    : authError === "google_failed" ? (lang === "fr" ? "La connexion Google a échoué. Réessayez." : lang === "ar" ? "تعذر تسجيل الدخول عبر Google. حاول مرة أخرى." : "Google sign-in failed. Please try again.") : null);

  const benefits = lang === "fr"
    ? [
        { icon: IdCard, title: "Vérifié par CIN", detail: "Des membres identifiés pour louer en confiance." },
        { icon: BadgeDollarSign, title: "Prix clairs en dirhams", detail: "Des tarifs transparents, sans frais cachés." },
        { icon: ShieldCheck, title: "Paiement sécurisé", detail: "Des transactions protégées à chaque location." },
      ]
    : lang === "ar"
      ? [
          { icon: IdCard, title: "موثّق بالبطاقة الوطنية", detail: "أعضاء موثّقون لكراء أكثر ثقة." },
          { icon: BadgeDollarSign, title: "أسعار واضحة بالدرهم", detail: "تعرفة شفافة بلا رسوم مخفية." },
          { icon: ShieldCheck, title: "دفع آمن", detail: "معاملات محمية في كل عملية كراء." },
        ]
      : [
          { icon: IdCard, title: "Verified by national ID", detail: "Identified members for rentals you can trust." },
          { icon: BadgeDollarSign, title: "Clear prices in dirhams", detail: "Transparent rates with no hidden fees." },
          { icon: ShieldCheck, title: "Secure payment", detail: "Protected transactions on every rental." },
        ];

  const heroSubtitle = lang === "fr"
    ? "Louez du matériel de chantier et de bricolage en toute confiance."
    : lang === "ar"
      ? "اكترِ معدات الورش والبناء بكل ثقة في مختلف أنحاء المغرب."
      : "Rent construction and DIY equipment with confidence across Morocco.";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoading(false);
        if (data.code === "ACCOUNT_BANNED") {
          window.location.assign("/appeal");
          return;
        }
        setError(data.error ?? t.login.errorFallback);
        return;
      }
      if (data.language === "ar" || data.language === "en" || data.language === "fr") {
        try { localStorage.setItem("rentix_lang", data.language); } catch {}
      }
      const target = nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//") && !nextUrl.includes("\\") ? nextUrl : "/dashboard";
      window.location.assign(target);
    } catch {
      setLoading(false);
      setError(t.login.networkError);
    }
  }

  const fieldCls = inputCls + " min-h-[56px] rounded-2xl border-[#d8dcd6] bg-[#fbfbf8] ps-12 text-[15px] transition placeholder:text-stone-400 hover:border-[#b9c4ba] focus:border-[#14432f] focus:bg-white focus:ring-4 focus:ring-[#14432f]/10";

  return (
    <AuthVisualLayout lang={lang} heroTitle={t.login.heroTitle1} heroSubtitle={heroSubtitle} benefits={benefits}>
      <div className="text-center">
        <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-[#f4b444]" />
        <h1 className="text-[28px] font-black leading-tight tracking-tight text-[#14432f] sm:text-[32px]">
          {lang === "fr" ? "Se connecter" : lang === "ar" ? "تسجيل الدخول" : "Log in"}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {lang === "fr" ? "Accédez à votre compte LocalBrico" : lang === "ar" ? "ادخل إلى حسابك على LocalBrico" : "Access your LocalBrico account"}
        </p>
      </div>

      <form onSubmit={submit} autoComplete="off" className="mt-7 space-y-4">
        {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-700">{error}</div>}
        <GoogleOAuthButton next={nextUrl} />

        <div className="flex items-center gap-3 py-1 text-xs font-semibold text-stone-500">
          <span className="h-px flex-1 bg-stone-200" />
          {lang === "fr" ? "ou avec e-mail" : lang === "ar" ? "أو عبر البريد الإلكتروني" : "or with email"}
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-[#1f2521]">{t.login.email}</span>
          <span className="relative block">
            <Mail className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a8a7d]" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" dir="ltr" className={fieldCls + " text-start"} />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-[#1f2521]">{t.login.password}</span>
          <span className="relative block">
            <LockKeyhole className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a8a7d]" />
            <input type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" dir="ltr" className={fieldCls + " pe-14 text-start"} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={lang === "fr" ? "Afficher ou masquer le mot de passe" : lang === "ar" ? "إظهار أو إخفاء كلمة المرور" : "Show or hide password"} className="absolute end-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-stone-500 transition hover:bg-[#eef3ee] hover:text-[#14432f]">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </span>
        </label>

        <div className="flex items-center justify-between gap-3 pt-1 text-[13px]">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#313b34]">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-stone-400 accent-[#14432f]" />
            {lang === "fr" ? "Se souvenir de moi" : lang === "ar" ? "تذكرني" : "Remember me"}
          </label>
          <Link href="/auth/forgot-password" className="font-bold text-[#c97a25] hover:underline">{lang === "fr" ? "Mot de passe oublié ?" : lang === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?"}</Link>
        </div>

        <button disabled={loading} className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#1a523a,#103826)] px-5 text-base font-black text-white shadow-[0_16px_28px_-16px_rgba(20,67,47,.75)] transition active:scale-[.99] disabled:opacity-60">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (lang === "fr" ? "Se connecter" : lang === "ar" ? "تسجيل الدخول" : "Log in")}
        </button>
      </form>

      <p className="mt-6 rounded-2xl bg-[#f7f5ec] px-4 py-3.5 text-center text-sm text-stone-600">
        {lang === "fr" ? "Pas encore de compte ?" : lang === "ar" ? "ليس لديك حساب بعد؟" : "Don’t have an account yet?"}{" "}
        <Link href="/auth/register" className="font-black text-[#14432f] hover:text-[#d4862a] hover:underline">{lang === "fr" ? "Créer un compte" : lang === "ar" ? "أنشئ حساباً" : "Create an account"}</Link>
      </p>
    </AuthVisualLayout>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#f7f5ec]" />}><LoginForm /></Suspense>;
}