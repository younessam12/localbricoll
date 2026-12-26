"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { LangToggle, useLang } from "@/components/LanguageProvider";
import { inputCls, labelCls } from "@/components/ui";

const copy = {
  en: { title: "Forgot password", description: "Enter your email to request a six-digit code.", email: "Email address", send: "Send code", generic: "We sent a six-digit code to your email.", notFound: "This email is not registered on LocalBrico yet.", register: "Create a new account", tooMany: "Too many attempts. Please try again later.", reset: "Reset password", code: "Reset code", password: "New password", confirm: "Confirm password", save: "Save password", invalid: "Invalid or expired code, or invalid password.", mismatch: "Passwords must match.", success: "Your password has been updated.", login: "Back to login" },
  fr: { title: "Mot de passe oublié", description: "Saisissez votre adresse e-mail pour recevoir un code à six chiffres.", email: "Adresse e-mail", send: "Envoyer le code", generic: "Nous avons envoyé un code à six chiffres à votre adresse e-mail.", notFound: "Cette adresse e-mail n'est pas encore inscrite sur LocalBrico.", register: "Créer un nouveau compte", tooMany: "Trop de tentatives. Réessayez plus tard.", reset: "Réinitialiser le mot de passe", code: "Code de réinitialisation", password: "Nouveau mot de passe", confirm: "Confirmer le mot de passe", save: "Enregistrer", invalid: "Code invalide ou expiré, ou mot de passe invalide.", mismatch: "Les mots de passe doivent correspondre.", success: "Votre mot de passe a été modifié.", login: "Retour à la connexion" },
  ar: { title: "استعادة كلمة المرور", description: "أدخل بريدك الإلكتروني لطلب رمز من ستة أرقام.", email: "البريد الإلكتروني", send: "إرسال الرمز", generic: "أرسلنا رمزاً من ستة أرقام إلى بريدك الإلكتروني.", notFound: "هذا البريد الإلكتروني غير مسجل في LocalBrico بعد.", register: "إنشاء حساب جديد", tooMany: "محاولات كثيرة. حاول مرة أخرى لاحقاً.", reset: "إعادة تعيين كلمة المرور", code: "رمز الاستعادة", password: "كلمة المرور الجديدة", confirm: "تأكيد كلمة المرور", save: "حفظ كلمة المرور", invalid: "الرمز غير صالح أو منتهي الصلاحية، أو كلمة المرور غير صالحة.", mismatch: "كلمتا المرور غير متطابقتين.", success: "تم تحديث كلمة المرور.", login: "العودة لتسجيل الدخول" },
};

export function PasswordRecovery({ reset = false }: { reset?: boolean }) {
  const { lang, t } = useLang();
  const c = copy[lang] ?? copy.ar;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (reset) {
      try { setEmail(sessionStorage.getItem("resetEmail") || ""); sessionStorage.removeItem("resetEmail"); } catch {}
    }
  }, [reset]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotFound(false);
    if (reset && password !== confirm) { setError(c.mismatch); return; }
    setBusy(true);
    try {
      const res = await fetch(reset ? "/api/auth/reset-password" : "/api/auth/forgot-password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reset ? { email, code, password } : { email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (!reset && data?.error === "email_not_found") { setError(c.notFound); setNotFound(true); }
        else if (!reset && data?.error === "too_many_requests") setError(c.tooMany);
        else setError(reset ? c.invalid : t.login.networkError);
        return;
      }
      if (reset) setNotice(c.success);
      else {
        try { sessionStorage.setItem("resetEmail", email); } catch {}
        setNotice(c.generic);
      }
    } catch { setError(t.login.networkError); }
    finally { setBusy(false); }
  }
  return <div dir={t.dir} className="min-h-screen bg-white">
    <div className="border-b border-stone-200"><div className="mx-auto flex h-16 max-w-xl items-center justify-between px-4"><Link href="/"><Logo /></Link><LangToggle /></div></div>
    <main className="mx-auto max-w-md px-4 py-12">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold text-[#14432f]">{reset ? c.reset : c.title}</h1>
        {!reset && <p className="mt-2 text-sm text-stone-600">{c.description}</p>}
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        {notFound && <Link href="/auth/register" className="mt-4 block w-full rounded-xl bg-[#14432f] py-3 text-center text-sm font-semibold text-white">{c.register}</Link>}
        {notice ? <div role="status" className="mt-5 space-y-4 text-sm text-[#14432f]">
          <p>{notice}</p>
          {!reset && <button className="w-full rounded-xl bg-[#14432f] py-3 text-white" onClick={() => router.push("/auth/reset-password")}>{c.reset}</button>}
        </div> : <form className="mt-6 space-y-4" onSubmit={submit}>
          <div><label htmlFor="recovery-email" className={labelCls}>{c.email}</label><input id="recovery-email" className={inputCls} type="email" dir="ltr" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
          {reset && <>
            <div><label htmlFor="reset-code" className={labelCls}>{c.code}</label><input id="reset-code" className={inputCls} dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} /></div>
            <div><label htmlFor="new-password" className={labelCls}>{c.password}</label><input id="new-password" className={inputCls} type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={password} onChange={e => setPassword(e.target.value)} /></div>
            <div><label htmlFor="confirm-password" className={labelCls}>{c.confirm}</label><input id="confirm-password" className={inputCls} type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /></div>
          </>}
          <button disabled={busy} className="w-full rounded-xl bg-[#14432f] py-3 text-sm font-semibold text-white disabled:opacity-60">{reset ? c.save : c.send}</button>
        </form>}
        <Link href="/auth/login" className="mt-6 block text-sm text-[#14432f]">{c.login}</Link>
      </section>
    </main>
  </div>;
}