"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CalendarDays, Check, ChevronRight, Clock3, KeyRound, LogOut, Package, Pencil, Settings, Share2, ShieldCheck, Star, UserRound, UserX } from "lucide-react";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { LangToggle, useLang } from "@/components/LanguageProvider";
import { accountSettingsText } from "@/lib/ui-translations";
import { cityLabel } from "@/lib/i18n";
import { CITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { uiText } from "@/lib/ui-translations";

type ProfileUser = {
  id: string; name: string; email: string; phone: string | null; city: string | null; role: string; bio: string | null;
  avatarUrl: string | null; ratingAvg: number; rentalsCount: number; plan: string; subscriptionStatus?: string; subscriptionStartAt?: string | null; subscriptionEndAt?: string | null;
  subscriptionRequestStatus?: string | null; subscriptionRequestPlan?: string | null; subscriptionPaymentMethod?: string | null; subscriptionRequestedAt?: string | null; subscriptionRejectionReason?: string | null;
  subscriptionPriceMad?: number | null; subscriptionDurationMonths?: number | null;
  verificationStatus?: string; identityStatus?: string;
  identityRejectionReason?: string | null; identityReviewedAt?: string | null;
};

export function ProfileClient({ user, listingsCount, bookingsCount }: { user: ProfileUser; listingsCount: number; bookingsCount: number }) {
  const router = useRouter();
  const { lang } = useLang();
  const t = accountSettingsText[lang];
  const s = uiText[lang];
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? "", city: user.city ?? "", bio: user.bio ?? "", role: user.role, avatarUrl: user.avatarUrl ?? "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [saveError, setSaveError] = useState("");
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState<Array<{ id: string; name: string; avatarUrl: string | null }>>([]);
  const [blockedLoadError, setBlockedLoadError] = useState(false);
  const [unblocking, setUnblocking] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const identityStatus = user.identityStatus ?? user.verificationStatus ?? "unverified";
  const changed = useMemo(() => form.name !== user.name || form.phone !== (user.phone ?? "") || form.city !== (user.city ?? "") || form.bio !== (user.bio ?? "") || form.role !== user.role || form.avatarUrl !== (user.avatarUrl ?? ""), [form, user]);
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const field = "h-12 w-full rounded-xl border border-[#ccddd0] bg-white px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-stone-400 focus:border-[#14432f] focus:ring-2 focus:ring-[#14432f]/15";
  const label = "mb-2 block text-sm font-semibold text-[#315440]";
  const statusText = identityStatus === "verified" ? t.verified : identityStatus === "pending" ? t.pending : identityStatus === "rejected" ? t.rejected : t.unverified;
  const statusStyle = identityStatus === "verified" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : identityStatus === "pending" ? "border-amber-200 bg-amber-50 text-amber-800" : identityStatus === "rejected" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-stone-200 bg-stone-50 text-stone-600";
  const effectivePro = user.plan === "pro" &&
    user.subscriptionStatus === "active" &&
    !!user.subscriptionEndAt &&
    new Date(user.subscriptionEndAt).getTime() > new Date().getTime();

  async function save() {
    if (!changed || saving) return;
    setSaving(true); setMsg(""); setSaveError("");
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!response.ok) throw new Error("save");
      setMsg(t.saved); router.refresh();
    } catch { setSaveError(t.saveError); }
    finally { setSaving(false); }
  }

  async function logout() {
    setLogoutBusy(true);
    try { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }
    finally { setLogoutBusy(false); }
  }

  const settings = [
    { href: "/notifications", icon: Bell, title: t.notifications },
    { href: "/dashboard/profile#language", icon: UserRound, title: t.language, language: true },
    { href: "/dashboard/profile#privacy", icon: ShieldCheck, title: t.privacy },
    { href: "/dashboard/profile#blocked", icon: UserX, title: t.blocked },
    { href: "/auth/forgot-password", icon: KeyRound, title: t.password },
  ];

  useEffect(() => {
    let active = true;
    void fetch("/api/blocks").then(async (response) => {
      if (!response.ok) throw new Error("blocks");
      const data = await response.json();
      if (active) setBlockedUsers(Array.isArray(data.users) ? data.users : []);
    }).catch(() => { if (active) setBlockedLoadError(true); });
    return () => { active = false; };
  }, []);

  async function unblock(id: string) {
    setUnblocking(id);
    try {
      const response = await fetch(`/api/blocks/${id}`, { method: "DELETE" });
      if (response.ok) setBlockedUsers((rows) => rows.filter((row) => row.id !== id));
    } finally { setUnblocking(null); }
  }

  return <div className="space-y-5 text-start">
    <section className="overflow-hidden rounded-2xl border border-[#d7e5da] bg-white shadow-sm" aria-label={t.title}>
      <div className="relative h-28 overflow-hidden sm:h-40">
        <img src="/profile-workshop-cover.webp" alt="" className="h-full w-full object-cover object-center"/>
      </div>
      <div className="px-4 pb-4 sm:px-6 sm:pb-5">
      <div className="flex min-w-0 items-end gap-4">
        <div className="relative -mt-9 shrink-0 rounded-full border-4 border-white bg-white shadow-sm sm:-mt-12">
          <Avatar name={form.name || user.name} src={form.avatarUrl || null} size={88} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5"><h2 className="text-xl font-bold text-[#14432f] sm:text-2xl">{user.name}</h2>{identityStatus === "verified" && <VerifiedBadge size={24}/>}</div>
          <p className="mt-1 truncate text-[13px] text-stone-500" dir="ltr">{user.email}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-[#c9ddce] rounded-xl bg-[#e8f3eb] py-3">
        <div className="px-2 text-center"><p className="flex items-center justify-center gap-1.5 text-lg font-bold text-[#14432f]"><Package size={18}/>{listingsCount}</p><p className="mt-1 text-xs text-stone-500">{t.listings}</p></div>
        <div className="px-2 text-center"><p className="flex items-center justify-center gap-1.5 text-lg font-bold text-[#14432f]"><CalendarDays size={18}/>{bookingsCount}</p><p className="mt-1 text-xs text-stone-500">{t.bookings}</p></div>
        <div className="px-2 text-center"><p className="flex items-center justify-center gap-1.5 text-lg font-bold text-[#14432f]"><Star size={18}/>{user.ratingAvg.toFixed(1)}</p><p className="mt-1 text-xs text-stone-500">{t.rating}</p></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href="/dashboard/profile#personal" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c6e640] px-3 text-sm font-bold text-[#134a33]"><Pencil size={18}/>{lang === "fr" ? "Modifier le profil" : lang === "en" ? "Edit profile" : "تعديل الملف"}</Link>
        <button type="button" onClick={async () => {
          const url = `${window.location.origin}/users/${user.id}`;
          try {
            if (navigator.share) await navigator.share({ title: user.name, url });
            else { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2000); }
          } catch {}
        }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#134a33] px-3 text-sm font-bold text-white"><Share2 size={18}/>{lang === "fr" ? "Partager mon profil" : lang === "en" ? "Share my profile" : "شارك بروفايلي"}</button>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
        {copied ? <span role="status" className="text-xs font-medium text-[#134a33]">{lang === "fr" ? "Lien copié" : lang === "en" ? "Link copied" : "تنسخ الرابط"}</span> : <span />}
        <div className="flex items-center gap-2">
          <Link href="/dashboard/profile#settings" aria-label={t.settings} className="grid h-10 w-10 place-items-center rounded-xl border border-[#dce7df] text-[#134a33]"><Settings size={19}/></Link>
          <button onClick={() => void logout()} disabled={logoutBusy} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-zinc-900 disabled:opacity-60"><LogOut size={18}/>{t.logout}</button>
        </div>
      </div>
      </div>
    </section>

    <section id="personal" className="scroll-mt-24 rounded-2xl border border-[#d7e5da] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-emerald-50 text-[#14432f]"><ShieldCheck size={22}/></span><div><h2 className="text-lg font-bold text-[#14432f]">{t.identity}</h2><p className="mt-1 text-[13px] leading-5 text-stone-500">{t.identityDesc}</p></div></div>
        <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", statusStyle)}>{identityStatus === "verified" ? <Check size={14}/> : identityStatus === "pending" ? <Clock3 size={14}/> : null}{statusText}</span>
      </div>
      {identityStatus === "verified" ? <p className="mt-3 text-xs text-stone-500">{t.verifiedDate}{user.identityReviewedAt ? ` · ${new Date(user.identityReviewedAt).toLocaleDateString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US")}` : ""}</p> : <div className="mt-3">
        {identityStatus === "rejected" && user.identityRejectionReason && <p className="mb-3 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{user.identityRejectionReason}</p>}
        {identityStatus !== "pending" && <Link href="/verify-identity" className="inline-flex min-h-10 items-center rounded-lg bg-[#c6e640] px-4 text-sm font-bold text-[#134a33]">{identityStatus === "rejected" ? t.retryVerification : t.startVerification}</Link>}
      </div>}
    </section>

    <section className="rounded-2xl border border-[#d7e5da] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 border-b border-[#e2ece4] pb-4 text-lg font-bold text-[#14432f]">{t.personal}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={label}>{t.name}</span><input className={field} value={form.name} onChange={(event) => update("name", event.target.value)}/></label>
        <label><span className={label}>{t.email}</span><input className={field + " bg-stone-50 text-stone-500"} value={user.email} readOnly dir="ltr"/></label>
        <label><span className={label}>{t.phone}</span><div className="flex h-12 overflow-hidden rounded-xl border border-stone-300 focus-within:border-[#14432f] focus-within:ring-2 focus-within:ring-[#14432f]/15"><span className="grid place-items-center border-e border-stone-200 px-3 text-sm text-stone-500" dir="ltr">+212</span><input className="min-w-0 flex-1 px-3 text-sm outline-none" value={form.phone.replace(/^\+?212\s?/, "").replace(/^0/, "")} onChange={(event) => update("phone", event.target.value)} inputMode="tel" dir="ltr" placeholder="6 12 34 56 78"/></div></label>
        <label><span className={label}>{t.city}</span><select className={field} value={form.city} onChange={(event) => update("city", event.target.value)}><option value="">{t.chooseCity}</option>{CITIES.map((city) => <option key={city} value={city}>{cityLabel(city, lang)}</option>)}</select></label>
        <label><span className={label}>{t.role}</span><select className={field} value={form.role} onChange={(event) => update("role", event.target.value)}><option value="renter">{t.renter}</option><option value="owner">{t.owner}</option><option value="both">{t.both}</option></select></label>
        <div><label className={label} htmlFor="profile-photo-url">{t.photoUrl}</label><input id="profile-photo-url" className={field} value={form.avatarUrl} onChange={(event) => update("avatarUrl", event.target.value)} dir="ltr" placeholder="https://…"/><p className="mt-1.5 text-xs text-stone-500">{t.photoHint}</p>{form.avatarUrl && <button type="button" onClick={() => update("avatarUrl", "")} className="mt-2 text-xs font-medium text-stone-600 underline underline-offset-2">{t.removePhoto}</button>}</div>
        <label className="sm:col-span-2"><span className={label}>{t.bio}</span><textarea className={field + " h-auto min-h-24 resize-y py-3"} value={form.bio} onChange={(event) => update("bio", event.target.value)} placeholder={t.bioPlaceholder}/></label>
      </div>
      {(msg || saveError) && <p role={saveError ? "alert" : "status"} className={cn("mt-4 rounded-lg px-3 py-2 text-sm", saveError ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800")}>{saveError || msg}</p>}
      <button onClick={() => void save()} disabled={!changed || saving} className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#c6e640] px-6 text-sm font-bold text-[#134a33] transition disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500">{saving ? t.save + "…" : t.save}</button>
    </section>

    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d7e5da] bg-[#f1f7f2] px-5 py-4 shadow-sm sm:px-6">
      <div>
        <span className="text-sm font-medium text-zinc-800">{s.subscriptionPlan}</span>
        {effectivePro && user.subscriptionStartAt && user.subscriptionEndAt ? (
          <div className="mt-1 space-y-1 text-xs text-stone-500">
            <p>{lang === "ar" ? "تاريخ البدء" : lang === "fr" ? "Date de début" : "Start date"}: {new Date(user.subscriptionStartAt).toLocaleDateString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US")}</p>
            <p>{s.subscriptionExpires}: {new Date(user.subscriptionEndAt).toLocaleDateString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US")}</p>
            <p>{lang === "ar" ? "الأيام المتبقية" : lang === "fr" ? "Jours restants" : "Days remaining"}: {Math.max(0, Math.ceil((new Date(user.subscriptionEndAt).getTime() - Date.now()) / 86400000))}</p>
          </div>
        ) : null}
      </div>
      <span className={cn("rounded-full px-3 py-1 text-sm font-bold", effectivePro ? "bg-[#134a33] text-white" : "bg-stone-100 text-stone-600")}>{effectivePro ? "Pro" : t.freePlan}</span>
    </section>

    {user.subscriptionRequestStatus === "pending" && (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-bold">{lang === "ar" ? "طلب اشتراك قيد المراجعة" : lang === "fr" ? "Demande d’abonnement en attente" : "Subscription request pending"}</p>
        <p className="mt-2">{lang === "ar" ? "الخطة" : lang === "fr" ? "Forfait" : "Plan"}: {user.subscriptionRequestPlan === "pro" ? "Pro" : user.subscriptionRequestPlan} · {user.subscriptionPriceMad ?? "—"} MAD · {user.subscriptionDurationMonths ?? 1} {lang === "ar" ? "شهر" : lang === "fr" ? "mois" : "months"}</p>
        <p>{lang === "ar" ? "طريقة الدفع" : lang === "fr" ? "Paiement" : "Payment"}: {user.subscriptionPaymentMethod}</p>
        <p>{lang === "ar" ? "تاريخ الطلب" : lang === "fr" ? "Date de demande" : "Request date"}: {user.subscriptionRequestedAt ? new Date(user.subscriptionRequestedAt).toLocaleString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US") : "—"}</p>
      </section>
    )}
    {user.subscriptionRequestStatus === "rejected" && (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        <p className="font-bold">{lang === "ar" ? "تم رفض طلب الاشتراك" : lang === "fr" ? "Demande d’abonnement rejetée" : "Subscription request rejected"}</p>
        {user.subscriptionRejectionReason && <p className="mt-2">{user.subscriptionRejectionReason}</p>}
        <Link href="/pricing" className="mt-3 inline-flex min-h-10 items-center rounded-lg bg-[#c6e640] px-4 font-bold text-[#134a33]">{lang === "ar" ? "إرسال طلب جديد" : lang === "fr" ? "Envoyer une nouvelle demande" : "Submit a new request"}</Link>
      </section>
    )}
    <section className="rounded-2xl border border-[#d7e5da] bg-white px-5 shadow-sm sm:px-6">
      <a href="/api/auth/google?next=/dashboard/profile" className="flex min-h-14 items-center gap-3 text-sm font-medium text-[#14432f]">
        <KeyRound size={18}/>{lang === "ar" ? "ربط حساب Google" : lang === "fr" ? "Associer un compte Google" : "Link Google account"}
      </a>
    </section>

    <section id="settings" className="scroll-mt-24 rounded-2xl border border-[#d7e5da] bg-white px-5 shadow-sm sm:px-6">
      <h2 className="pb-2 pt-4 text-lg font-bold text-[#14432f]">{t.settings}</h2>
      {settings.map(({ href, icon: Icon, title, language }) => language ? <div key={title} id="language" className="flex min-h-14 items-center justify-between gap-3 border-t border-stone-100"><span className="flex items-center gap-3 text-sm font-medium text-zinc-800"><Icon size={18} className="text-stone-500"/>{title}</span><LangToggle compact/></div> : <Link key={title} href={href} className="flex min-h-14 items-center justify-between gap-3 border-t border-stone-100 text-sm font-semibold text-[#14432f] hover:bg-[#f1f7f2]"><span className="flex items-center gap-3"><Icon size={18} className="text-stone-500"/>{title}</span><ChevronRight size={18} className="text-stone-400 rtl:rotate-180"/></Link>)}
    </section>

    <section id="privacy" className="rounded-2xl border border-[#d7e5da] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-[#14432f]">{t.privacy}</h2>
      <p className="mt-2 text-[13px] leading-5 text-stone-600">{t.privacyInfo}</p>
    </section>

    <section id="blocked" className="rounded-2xl border border-[#d7e5da] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-[#14432f]">{t.blocked}</h2>
      {blockedLoadError ? <p role="alert" className="mt-3 text-[13px] text-stone-600">{t.blockedError}</p> : blockedUsers.length === 0 ? <p className="mt-3 text-[13px] text-stone-500">{t.blockedEmpty}</p> : <ul className="mt-3 divide-y divide-stone-100">{blockedUsers.map((person) => <li key={person.id} className="flex min-h-14 items-center gap-3 py-2"><Avatar name={person.name} src={person.avatarUrl} size={36}/><span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-800">{person.name}</span><button type="button" disabled={unblocking === person.id} onClick={() => void unblock(person.id)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 disabled:opacity-50">{unblocking === person.id ? "…" : t.unblock}</button></li>)}</ul>}
    </section>

    <section id="danger" className="rounded-2xl border border-[#d7e5da] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-[#14432f]">{t.danger}</h2>
      <button type="button" disabled title={t.deleteUnavailable} className="mt-3 text-sm font-medium text-rose-700 opacity-70">{t.deleteAccount}</button>
    </section>
  </div>;
}

