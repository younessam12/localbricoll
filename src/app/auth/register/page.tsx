"use client";

import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, CreditCard, Eye, EyeOff, HardHat, Layers, Loader2, LockKeyhole, Mail, PackageCheck, Phone, Search, ShieldCheck, User, Wrench } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { AuthVisualLayout } from "@/components/auth/AuthVisualLayout";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import { inputCls, labelCls } from "@/components/ui";
import { cn } from "@/lib/utils";
import { CITIES } from "@/lib/constants";
import { cityLabel } from "@/lib/i18n";

export default function RegisterPage() {
  const { lang, t } = useLang();
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "", password: "", role: "both" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const roles = [
    { id: "renter", icon: Search, name: t.register.roleRenter, desc: t.register.roleRenterDesc },
    { id: "owner", icon: HardHat, name: t.register.roleOwner, desc: t.register.roleOwnerDesc },
    { id: "both", icon: Layers, name: t.register.roleBoth, desc: t.register.roleBothDesc },
  ];
  const brandBenefits = lang === "fr"
    ? [{ icon: BadgeCheck, title: "Vérifié par CIN", detail: "Des membres vérifiés pour louer en confiance." }, { icon: Wrench, title: "Location de matériel", detail: "Trouvez ou proposez du matériel partout au Maroc." }, { icon: CreditCard, title: "Paiement sécurisé", detail: "Des paiements clairs et protégés." }]
    : lang === "ar"
      ? [{ icon: BadgeCheck, title: "موثّق بالبطاقة الوطنية", detail: "أعضاء موثّقون لكراء أكثر أماناً." }, { icon: Wrench, title: "كراء المعدات", detail: "اعثر على المعدات أو اعرضها للكراء في المغرب." }, { icon: CreditCard, title: "دفع آمن", detail: "مدفوعات واضحة ومحمية." }]
      : [{ icon: BadgeCheck, title: "Verified by national ID", detail: "Verified members for more confident rentals." }, { icon: Wrench, title: "Equipment rental", detail: "Find or list equipment across Morocco." }, { icon: CreditCard, title: "Secure payment", detail: "Clear and protected payments." }];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, language: lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoading(false);
        setError(data.error ?? t.register.errorFallback);
        return;
      }
      window.location.assign("/verify-identity");
    } catch {
      setLoading(false);
      setError(t.register.networkError);
    }
  }

  return (
    <AuthVisualLayout lang={lang} heroTitle={t.register.title} heroSubtitle={t.register.subtitle} benefits={brandBenefits}>
      <div className="mx-auto w-full max-w-2xl">
        {/* Stepper indicator */}
        <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl border border-stone-200 bg-white p-1.5 text-center text-[11px] font-extrabold">
          <div className="rounded-lg bg-[#14432f] px-2 py-2 text-white">{t.verify.stepAccount}</div>
          <div className="rounded-lg px-2 py-2 text-stone-500">{t.verify.stepIdentity}</div>
          <div className="rounded-lg px-2 py-2 text-stone-400">{t.verify.stepPublish}</div>
        </div>

        <div>
          <h1 className="text-2xl font-black text-zinc-900">{t.register.title}</h1>
          <p className="mt-1.5 text-sm text-stone-500">{t.register.subtitle}</p>

          <div className="mt-5 space-y-4">
            <GoogleOAuthButton next="/verify-identity" />
            <div className="flex items-center gap-3 text-xs font-medium text-stone-500"><span className="h-px flex-1 bg-stone-300" />{lang === "fr" ? "ou avec e-mail" : lang === "ar" ? "أو عبر البريد الإلكتروني" : "or with email"}<span className="h-px flex-1 bg-stone-300" /></div>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className={labelCls}>{t.register.roleLabel}</label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => set("role", r.id)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-center transition sm:p-4",
                      form.role === r.id
                        ? "border-[#18583c] bg-[#edf6f0] ring-1 ring-[#18583c]/15"
                        : "border-stone-200 hover:border-stone-300"
                    )}
                  >
                    <r.icon className="mx-auto h-6 w-6 text-[#18583c]" strokeWidth={1.7} />
                    <span className="mt-1 block text-xs font-black text-zinc-900">{r.name}</span>
                    <span className="mt-0.5 block text-[10px] leading-tight text-stone-500">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelCls}>{t.register.name}</label>
              <div className="relative">
                <User className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  required
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder={t.register.namePh}
                  className={inputCls + " ps-10"}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>{t.register.email}</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="name@mail.com"
                    dir="ltr"
                    className={inputCls + (lang === "fr" ? " ps-10" : " pe-10 text-end")}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>{t.register.phone}</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="06XXXXXXXX"
                    dir="ltr"
                    className={inputCls + (lang === "fr" ? " ps-10" : " pe-10 text-end")}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>{t.register.city}</label>
                <select value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls}>
                  <option value="">{t.register.cityPick}</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {cityLabel(c, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>{t.register.password}</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => set("password", e.target.value)}
                    placeholder={t.register.passwordPh}
                    className={inputCls + " ps-10 pe-10"}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-zinc-700"
                    aria-label="Toggle password"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-[11px] leading-5 text-zinc-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#14432f]" />
              <span>{t.register.terms}</span>
            </div>

            <button
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18583c] py-3.5 text-sm font-black text-white transition hover:bg-[#12452e] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : t.register.submit}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-stone-500">
            {t.register.hasAccount}{" "}
            <Link href="/auth/login" className="font-black text-[#14432f] hover:underline">
              {t.register.loginLink}
            </Link>
          </p>
        </div>
      </div>
    </AuthVisualLayout>
  );
}
