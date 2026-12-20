"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Loader2, Mail } from "lucide-react";
import { Logo } from "@/components/Logo";
import { LangToggle, useLang } from "@/components/LanguageProvider";
import { inputCls, labelCls } from "@/components/ui";

export default function ForgotPasswordPage() {
  const { lang, t } = useLang();
  const isFr = lang === "fr";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ message: string; resetUrl?: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      setLoading(false);
      if (!res.ok) {
        setError(data.error ?? (isFr ? "Erreur serveur" : "حدث خطأ"));
        return;
      }
      setResult({ message: data.message, resetUrl: data.resetUrl });
    } catch {
      setLoading(false);
      setError(t.login.networkError);
    }
  }

  const BackIcon = isFr ? ArrowLeft : ArrowRight;

  return (
    <div dir={t.dir} className="min-h-screen bg-white animate-page-enter">
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-16 max-w-xl items-center justify-between px-4">
          <Link href="/"><Logo /></Link>
          <LangToggle />
        </div>
      </div>

      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 animate-fade-up">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-[#14432f]">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900">
            {isFr ? "Mot de passe oublié" : "استعادة كلمة المرور"}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-stone-500">
            {isFr
              ? "Entrez votre adresse e-mail pour recevoir un lien sécurisé de réinitialisation."
              : "أدخل بريدك الإلكتروني لإنشاء رابط آمن لإعادة تعيين كلمة المرور."}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          )}

          {result ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 animate-fade-up">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <p className="text-sm font-bold text-emerald-950">{result.message}</p>
              </div>
              {result.resetUrl && (
                <div className="rounded-xl border border-emerald-200 bg-white p-4">
                  <p className="mb-2 text-xs font-bold text-stone-500">
                    {isFr
                      ? "Lien de réinitialisation généré :"
                      : "رابط استعادة كلمة المرور:"}
                  </p>
                  <Link
                    href={result.resetUrl}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-[#14432f] px-4 py-2.5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#0d2e1f]"
                  >
                    {isFr ? "Réinitialiser mon mot de passe" : "تغيير كلمة المرور الآن"}
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className={labelCls}>{t.login.email}</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                    dir="ltr"
                    className={inputCls + (isFr ? " ps-10" : " pe-10 text-end")}
                  />
                </div>
              </div>
              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-black text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-700 active:scale-[0.98] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" width={18} height={18} />
                ) : isFr ? (
                  "Envoyer le lien de réinitialisation"
                ) : (
                  "إرسال رابط الاستعادة"
                )}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-stone-100 pt-4 text-center">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-stone-600 transition hover:text-[#14432f]"
            >
              <BackIcon className="h-3.5 w-3.5" />
              {isFr ? "Retour à la connexion" : "العودة لتسجيل الدخول"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
