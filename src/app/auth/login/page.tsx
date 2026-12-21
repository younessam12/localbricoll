"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeDollarSign, Eye, EyeOff, IdCard, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { AuthVisualLayout } from "@/components/auth/AuthVisualLayout";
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
  const [error, setError] = useState<string | null>(authError === "google_unavailable"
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
      const target = nextUrl && nextUrl.startsWith("/") ? nextUrl : "/dashboard";
      window.location.assign(target);
    } catch {
      setLoading(false);
      setError(t.login.networkError);
    }
  }

  return (
    <AuthVisualLayout
      lang={lang}
      heroTitle={t.login.heroTitle1}
      heroSubtitle={heroSubtitle}
      benefits={benefits}
    >
      <h1 className="text-center text-2xl font-black tracking-tight text-[#14432f] sm:text-[30px]">
        {lang === "fr" ? "Se connecter" : lang === "ar" ? "تسجيل الدخول" : "Log in"}
      </h1>
      <p className="mt-1.5 text-center text-sm text-stone-600">
        {lang === "fr" ? "Accédez à votre compte LocalBrico" : lang === "ar" ? "ادخل إلى حسابك على LocalBrico" : "Access your LocalBrico account"}
      </p>

      <form onSubmit={submit} autoComplete="off" className="mt-6 space-y-4">
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</div>}
        <button type="button" onClick={() => { window.location.assign("/api/auth/google"); }} className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-[#d7d9d7] bg-white px-4 text-sm font-bold text-[#1d2521] shadow-sm transition hover:border-stone-400 hover:shadow-md">
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.1 47 31.9 47 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.2a23.9 23.9 0 0 0 0 21.58l7.98-6.2Z" transform="translate(0 2)"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.2C6.51 42.62 14.62 48 24 48Z"/></svg>
          {lang === "fr" ? "Continuer avec Google" : lang === "ar" ? "المتابعة باستخدام Google" : "Continue with Google"}
        </button>

        <div className="flex items-center gap-3 text-xs font-medium text-stone-500"><span className="h-px flex-1 bg-stone-300" />{lang === "fr" ? "ou avec e-mail" : lang === "ar" ? "أو عبر البريد الإلكتروني" : "or with email"}<span className="h-px flex-1 bg-stone-300" /></div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#1f2521]">{t.login.email}</span>
          <span className="relative block">
            <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" dir="ltr" className={inputCls + " min-h-[52px] rounded-xl border-[#cfd3d0] bg-white ps-11 text-start placeholder:text-stone-500 focus:border-[#14432f] focus:ring-[#14432f]/15"} />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#1f2521]">{t.login.password}</span>
          <span className="relative block">
            <LockKeyhole className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" />
            <input type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" className={inputCls + " min-h-[52px] rounded-xl border-[#cfd3d0] bg-white ps-11 pe-11 text-start placeholder:text-stone-400 focus:border-[#14432f] focus:ring-[#14432f]/15"} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={lang === "fr" ? "Afficher ou masquer le mot de passe" : lang === "ar" ? "إظهار أو إخفاء كلمة المرور" : "Show or hide password"} className="absolute end-3.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-[#14432f]">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
          </span>
        </label>

        <div className="flex items-center justify-between gap-3 text-[13px]">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[#313b34]"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-stone-400 accent-[#14432f]" />{lang === "fr" ? "Se souvenir de moi" : lang === "ar" ? "تذكرني" : "Remember me"}</label>
          <Link href="/auth/forgot-password" className="font-semibold text-[#c97a25] hover:underline">{lang === "fr" ? "Mot de passe oublié ?" : lang === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?"}</Link>
        </div>

        <button disabled={loading} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#14432f] px-5 text-base font-bold text-white shadow-sm transition hover:bg-[#103826] hover:shadow-md active:scale-[.99] disabled:opacity-60">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (lang === "fr" ? "Se connecter" : lang === "ar" ? "تسجيل الدخول" : "Log in")}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-600">
        {lang === "fr" ? "Pas encore de compte ?" : lang === "ar" ? "ليس لديك حساب بعد؟" : "Don’t have an account yet?"}{" "}
        <Link href="/auth/register" className="font-bold text-[#14432f] hover:text-[#d4862a] hover:underline">{lang === "fr" ? "Créer un compte" : lang === "ar" ? "أنشئ حساباً" : "Create an account"}</Link>
      </p>
    </AuthVisualLayout>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#f7f5ec]" />}><LoginForm /></Suspense>;
}
