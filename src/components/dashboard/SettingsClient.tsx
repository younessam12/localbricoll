"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, Ban, CalendarDays, ChevronRight, Globe2, KeyRound, LockKeyhole, LogOut, Phone, ShieldCheck, UserRound, Eye } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { LangToggle } from "@/components/LanguageProvider";
import { Logo } from "@/components/Logo";
import { accountSettingsText } from "@/lib/ui-translations";

const Row = ({ href, icon: Icon, label, value }: { href: string; icon: typeof UserRound; label: string; value?: string }) => (
    <Link href={href} className="flex min-h-[56px] items-center gap-3 border-t border-[#e6ece8] px-4 first:border-t-0">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f3eb]"><Icon size={21} className="text-[#134a33]" strokeWidth={1.8} /></span>
      <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-zinc-900 sm:text-base">{label}</p>{value && <p className="mt-1 truncate text-sm text-stone-500">{value}</p>}</div>
      <ChevronRight size={20} className="shrink-0 text-stone-400 rtl:rotate-180" />
    </Link>
  );

export function SettingsClient({ user }: { user: { id: string; name: string; phone: string | null; city: string | null; identityStatus: string } }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const fr = lang === "fr";
  const en = lang === "en";
  const text = fr
    ? { title: "Paramètres", intro: "Gérez votre compte et vos préférences", account: "Mon compte", personal: "Informations personnelles", phoneCity: "Numéro et ville", verified: "Vérifié", activity: "Activité", viewed: "Qui a vu mon profil", bookings: "Mes réservations", following: "Mes abonnements", preferences: "Préférences", notifications: "Notifications", language: "Langue", privacy: "Confidentialité", security: "Sécurité", password: "Changer le mot de passe", blocked: "Comptes bloqués", logout: "Se déconnecter", delete: "Supprimer mon compte" }
    : en
      ? { title: "Settings", intro: "Manage your account and preferences", account: "My account", personal: "Personal information", phoneCity: "Phone and city", verified: "Verified", activity: "Activity", viewed: "Who viewed my profile", bookings: "My bookings", following: "My subscriptions", preferences: "Preferences", notifications: "Notifications", language: "Language", privacy: "Privacy", security: "Security", password: "Change password", blocked: "Blocked accounts", logout: "Log out", delete: "Delete my account" }
      : { title: "الإعدادات", intro: "دير حسابك والتفضيلات ديالك", account: "حسابي", personal: "المعلومات الشخصية", phoneCity: "الرقم والمدينة", verified: "موثق", activity: "النشاط", viewed: "شنو شاف بروفايلي", bookings: "الحجوزات ديالي", following: "المتابعين", preferences: "التفضيلات", notifications: "الإشعارات", language: "اللغة", privacy: "الخصوصية", security: "الأمان", password: "بدل كلمة المرور", blocked: "الحسابات المحظورة", logout: "تسجيل الخروج", delete: "حذف الحساب" };

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }



  return (
    <div className="min-h-screen bg-[#fafbf9] pb-6" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="sticky top-0 z-20 border-b border-[#dce7df] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button type="button" onClick={() => router.push("/dashboard/profile")} aria-label="Back" className="grid h-10 w-10 place-items-center text-[#134a33]"><ArrowLeft size={24}/></button>
          <Link href="/"><Logo /></Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl px-4 pb-4 pt-5 sm:px-6 sm:pt-7">
        <h1 className="text-2xl font-black sm:text-4xl text-[#134a33]">{text.title}</h1>
        <p className="mt-1 text-sm text-stone-500 sm:text-base">{text.intro}</p>

        <section className="mt-5 sm:mt-8"><h2 className="mb-2 text-sm font-bold sm:text-lg text-stone-500">{text.account}</h2><div className="overflow-hidden rounded-2xl border border-[#dce7df]">
          <Row href="/dashboard/profile/edit" icon={UserRound} label={text.personal} value={user.name} />
          <Row href="/dashboard/profile/edit" icon={Phone} label={text.phoneCity} value={`${user.phone ? user.phone : "—"} · ${user.city ? user.city : "—"}`} />
          <Row href="/verify-identity" icon={ShieldCheck} label={fr ? "Vérification d’identité" : en ? "Identity verification" : "توثيق الهوية"} value={user.identityStatus === "verified" ? text.verified : undefined} />
        </div></section>

        <section className="mt-5 sm:mt-8"><h2 className="mb-2 text-sm font-bold sm:text-lg text-stone-500">{text.activity}</h2><div className="overflow-hidden rounded-2xl border border-[#dce7df]">
          <details className="border-b border-[#e6ece8] px-4"><summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f3eb] text-[#134a33]"><Eye size={21}/></span><span className="flex-1 font-semibold">{text.viewed}</span><ChevronRight size={20} className="text-stone-400"/></summary><p className="pb-4 text-sm text-stone-500">{fr ? "L’historique des visites n’est pas disponible pour le moment." : en ? "Profile visit history is not available yet." : "سجل زيارات البروفايل ما متوفرش دابا."}</p></details>
          <Row href="/dashboard/bookings" icon={CalendarDays} label={text.bookings} />
          <Row href={`/users/${user.id}/network?type=followers`} icon={UserRound} label={fr ? "Mes abonnés" : en ? "My followers" : "المتابعون ديالي"} />
        </div></section>

        <section className="mt-5 sm:mt-8"><h2 className="mb-2 text-sm font-bold sm:text-lg text-stone-500">{text.preferences}</h2><div className="overflow-hidden rounded-2xl border border-[#dce7df]">
          <Row href="/notifications" icon={Bell} label={text.notifications} />
          <div className="flex min-h-[56px] items-center gap-3 border-t border-[#e6ece8] px-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f3eb] text-[#134a33]"><Globe2 size={21}/></span><span className="flex-1 font-semibold">{text.language}</span><LangToggle compact /></div>
          <details className="border-t border-[#e6ece8] px-4"><summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f3eb] text-[#134a33]"><LockKeyhole size={21}/></span><span className="flex-1 font-semibold">{text.privacy}</span><ChevronRight size={20} className="text-stone-400"/></summary><p className="pb-4 text-sm text-stone-500">{accountSettingsText[lang].privacyInfo}</p></details>
        </div></section>

        <section className="mt-5 sm:mt-8"><h2 className="mb-2 text-sm font-bold sm:text-lg text-stone-500">{text.security}</h2><div className="overflow-hidden rounded-2xl border border-[#dce7df]">
          <Row href="/auth/forgot-password" icon={KeyRound} label={text.password} />
          <Row href="/dashboard/profile/edit#blocked" icon={Ban} label={text.blocked} />
        </div></section>

        <button type="button" onClick={() => void logout()} className="mt-8 flex min-h-11 w-full items-center justify-center gap-3 rounded-xl border-2 border-[#134a33] text-base font-bold text-[#134a33]"><LogOut size={20}/>{text.logout}</button>
        <button type="button" disabled className="mt-5 block w-full text-center text-base font-bold text-red-600 disabled:opacity-100">{text.delete}</button>
      </main>
    </div>
  );
}
