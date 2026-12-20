"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/Logo";
import { LangToggle, useLang } from "@/components/LanguageProvider";
import { inputCls, labelCls } from "@/components/ui";

function ResetPasswordForm() {
  const { lang, t } = useLang();
  const isFr = lang === "fr";
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError(isFr ? "6 caractères minimum" : "كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    if (password !== confirm) {
      setError(isFr ? "Les mots de passe ne correspondent pas" : "كلمتا المرور غير متطابقتين");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      setLoading(false);
      if (!res.ok) {
        setError(data.error ?? (isFr ? "Erreur" : "فشل التحديث"));
        return;
      }
      setDone(data.message);
    } catch {
      setLoading(false);
      setError(t.login.networkError);
    }
  }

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
          <h1 className="text-2xl font-black text-zinc-900">
            {isFr ? "Nouveau mot de passe" : "تعيين كلمة مرور جديدة"}
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            {isFr
              ? "Choisissez un nouveau mot de passe sécurisé pour votre compte."
              : "اختر كلمة مرور جديدة قوية لحسابك على LocalBrico."}
          </p>

          {!token && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
              {isFr ? "Lien invalide ou incomplet." : "الرابط غير صالح أو ناقص."}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          )}

          {done ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <p className="text-sm font-bold text-emerald-950">{done}</p>
              </div>
              <Link
                href="/auth/login"
                className="block w-full rounded-xl bg-[#14432f] py-3 text-center text-sm font-black text-white transition hover:bg-[#0d2e1f]"
              >
                {t.login.submit}
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className={labelCls}>{isFr ? "Nouveau mot de passe" : "كلمة المرور الجديدة"}</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className={inputCls + " ps-10 pe-10"}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-zinc-700"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>{isFr ? "Confirmer le mot de passe" : "تأكيد كلمة المرور"}</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="••••••"
                    className={inputCls + " ps-10"}
                  />
                </div>
              </div>

              <button
                disabled={loading || !token}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-black text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-700 active:scale-[0.98] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" width={18} height={18} />
                ) : isFr ? (
                  "Mettre à jour le mot de passe"
                ) : (
                  "حفظ كلمة المرور الجديدة"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
