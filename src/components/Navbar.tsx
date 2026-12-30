"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BadgeCheck,
  CalendarCheck,
  Clock3,
  Heart,
  Search,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  User,
  X,
  ArrowRight,
} from "lucide-react";
import { Avatar } from "./Media";
import { VerifiedBadge } from "./VerifiedBadge";
import { LangToggle, LanguageOptions, useLang } from "./LanguageProvider";
import { useSiteConfig } from "./SiteConfigProvider";
import type { SiteConfigData } from "@/lib/site-config-shared";

function AnnouncementBar({ config, lang }: { config: SiteConfigData; lang: "fr" | "ar" | "en" }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const initial = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => { window.clearTimeout(initial); window.clearInterval(timer); };
  }, []);
  const text = config.announcementTranslations[lang] || config.announcementText;
  const end = config.announcementEndsAt ? new Date(config.announcementEndsAt).getTime() : 0;
  const remaining = end && now !== null ? Math.max(0, Math.floor((end - now) / 1000)) : 0;
  if (!config.announcementEnabled || !text || (end > 0 && remaining <= 0)) return null;
  const countdown = `${String(Math.floor(remaining / 3600)).padStart(2, "0")}:${String(Math.floor((remaining % 3600) / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  return (
    <div className="bg-[#103826] px-3 py-2 text-center text-[11px] font-bold text-white sm:text-xs">
      <Link href={config.announcementLink || "/equipment"} className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 hover:text-orange-200">
        <span>{text}</span>
        {end > 0 && <span className="inline-flex items-center gap-1.5 text-emerald-100">{lang === "fr" ? "· se termine dans" : lang === "ar" ? "· ينتهي خلال" : "· ends in"}<span className="font-mono tracking-wider text-orange-200">{countdown}</span></span>}
        <span className="underline underline-offset-2">{lang === "fr" ? "Voir" : lang === "ar" ? "شاهد" : "View"}</span>
        <ArrowRight className="h-3 w-3 rtl:rotate-180" />
      </Link>
    </div>
  );
}

type NavUser = {
  id: string;
  name: string;
  avatarUrl?: string | null;
  role: string;
  isAdmin: boolean;
  verificationStatus?: string;
  identityStatus?: string;
} | null;

export function Navbar({ user, unread, notificationUnread = 0 }: { user: NavUser; unread: number; notificationUnread?: number }) {
  const pathname = usePathname();
  const { lang, t } = useLang();
  const siteConfig = useSiteConfig();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const links = [
    { href: "/#category-banners", label: lang === "fr" ? "Offres de la semaine" : lang === "ar" ? "عروض الأسبوع" : "Weekly deals" },
    { href: "/#new-arrivals", label: lang === "fr" ? "Nouveautés" : lang === "ar" ? "وصل حديثاً" : "New arrivals" },
    { href: "/#categories", label: t.nav.categories },
    { href: "/#featured", label: lang === "fr" ? "Meilleures locations" : lang === "ar" ? "أفضل المعدات للكراء" : "Top rentals" },
    { href: "/pricing", label: t.nav.pricing },
    { href: user ? "/dashboard/equipment/new" : "/auth/register", label: t.nav.addEquipment },
  ];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  return (
    <>
      <AnnouncementBar config={siteConfig} lang={lang} />
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-[64px] max-w-7xl items-center gap-1 px-2 sm:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label={lang === "fr" ? "Ouvrir le menu" : "فتح القائمة"} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-zinc-700 hover:bg-stone-100"><Menu className="h-5 w-5"/></button>
        <Link href="/" aria-label="LocalBrico" className="flex min-w-0 flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png?v=2" alt={siteConfig.siteName || "LocalBrico"} className="h-11 w-auto max-w-[min(43vw,174px)] object-contain"/>
        </Link>
        <Link href={`/dashboard/messages?from=${encodeURIComponent(pathname || "/")}`} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl text-zinc-700 hover:bg-stone-100" aria-label={t.nav.messages}><MessageCircle className="h-5 w-5"/>{unread>0&&<span className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">{unread}</span>}</Link>
        <Link href={`/notifications?from=${encodeURIComponent(pathname || "/")}`} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl text-zinc-700 hover:bg-stone-100" aria-label="الإشعارات"><Bell className="h-5 w-5"/>{notificationUnread>0&&<span className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">{notificationUnread}</span>}</Link>
        {user&&<Link href="/dashboard/profile" aria-label={user.name} className="grid h-10 w-10 shrink-0 place-items-center rounded-full"> <Avatar name={user.name} src={user.avatarUrl} size={36}/></Link>}
        {!user&&<Link href="/auth/login" aria-label={t.nav.login} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-zinc-700"><User className="h-5 w-5"/></Link>}
      </div>
      <div className="relative mx-auto hidden h-[72px] max-w-7xl items-center justify-between px-3 sm:flex sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-700 hover:bg-stone-100"
          aria-label={lang === "fr" ? "Ouvrir le menu" : lang === "ar" ? "فتح القائمة" : "Open menu"}
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/#search" className="ms-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-700 transition hover:bg-stone-100" aria-label={lang === "fr" ? "Rechercher" : lang === "ar" ? "بحث" : "Search"}>
          <Search className="h-5 w-5" />
        </Link>

        <Link
          href="/"
          aria-label="LocalBrico"
          className="absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png?v=2"
            alt={siteConfig.siteName || "LocalBrico"}
            className="h-[40px] w-auto max-w-[25vw] object-contain sm:h-[48px] sm:max-w-[23vw]"
          />
        </Link>

        <div className="ms-auto flex shrink-0 items-center gap-1 sm:gap-2 xl:ms-3">
          <LangToggle className="hidden xl:block" />

          {user ? (
            <>
              <Link href={`/notifications?from=${encodeURIComponent(pathname || "/")}`} className="relative flex rounded-xl p-2 text-zinc-600 transition hover:bg-stone-100" aria-label="الإشعارات">
                <Bell className="h-5 w-5" />
                {notificationUnread > 0 && <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">{notificationUnread}</span>}
              </Link>
              <Link href={`/dashboard/messages?from=${encodeURIComponent(pathname || "/")}`} className="relative flex rounded-xl p-2 text-zinc-600 transition hover:bg-stone-100" aria-label={t.nav.messages}>
                <MessageCircle className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link href="/dashboard/favorites" className="flex rounded-xl p-2 text-zinc-600 transition hover:bg-stone-100" aria-label={t.nav.favorites}>
                <Heart className="h-5 w-5" />
              </Link>
              <div className="relative hidden lg:block">
                <button
                  onClick={() => setMenu((v) => !v)}
                  aria-expanded={menu}
                  aria-label={user.name}
                  className="relative flex min-h-11 items-center gap-2 rounded-full border border-stone-200 p-1 pe-3 transition hover:bg-stone-50"
                >
                  <Avatar name={user.name} src={user.avatarUrl} size={34} />
                  <span className="max-w-28 truncate text-sm font-bold text-zinc-700">{user.name.trim().split(/\s+/)[0]}</span>
                  {user.identityStatus === "verified" && <VerifiedBadge size={14} />}
                </button>
                {menu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                    <div className="absolute end-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl border border-stone-200 bg-white py-1.5 shadow-xl animate-scale-in">
                      <div className="border-b border-stone-100 px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-extrabold text-zinc-900">{user.name}</p>
                          {user.identityStatus === "verified" && <VerifiedBadge size={15} />}
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-stone-500">
                          {user.identityStatus === "verified"
                            ? null
                            : user.verificationStatus === "pending"
                              ? <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {t.common.pending}</span>
                              : t.common.unverified}
                        </p>
                      </div>
                      <MenuLink href="/dashboard/profile" icon={<User className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.nav.profile}
                      </MenuLink>
                      <MenuLink href="/dashboard/equipment" icon={<Package className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.nav.myEquipment}
                      </MenuLink>
                      <MenuLink href="/dashboard/bookings" icon={<CalendarCheck className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.nav.myBookings}
                      </MenuLink>
                      <MenuLink href="/dashboard/messages" icon={<MessageCircle className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.nav.messages}
                      </MenuLink>
                      <MenuLink href="/dashboard/profile" icon={<Settings className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.nav.settings}
                      </MenuLink>
                      {user.verificationStatus !== "verified" && (
                        <MenuLink href="/verify-identity" icon={<ShieldCheck className="h-4 w-4 text-orange-600" />} onClick={() => setMenu(false)}>
                          <span className="text-orange-700">{t.nav.verifyIdentity}</span>
                        </MenuLink>
                      )}
                      <MenuLink href="/dashboard/favorites" icon={<Heart className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.nav.favorites}
                      </MenuLink>
                      <MenuLink href="/dashboard" icon={<LayoutDashboard className="h-4 w-4" />} onClick={() => setMenu(false)}>
                        {t.common.dashboard}
                      </MenuLink>
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" /> {t.nav.logout}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login" aria-label={t.nav.login} className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 transition hover:bg-stone-100">
                <User className="h-5 w-5" />
              </Link>
              <Link href="/dashboard/favorites" aria-label={t.nav.favorites} className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 transition hover:bg-stone-100">
                <Heart className="h-5 w-5" />
              </Link>
              <Link href="/auth/login?next=%2Fnotifications" aria-label="الإشعارات" className="relative flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 transition hover:bg-stone-100"><Bell className="h-5 w-5" /></Link>
              <Link href="/auth/login?next=%2Fdashboard%2Fmessages" aria-label={t.nav.messages} className="relative flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 transition hover:bg-stone-100"><MessageCircle className="h-5 w-5" /></Link>
            </>
          )}
          {user ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white p-1 lg:hidden"
              aria-label={user.name}
            >
              <Avatar name={user.name} src={user.avatarUrl} size={34} />
              {user.identityStatus === "verified" && (
                <span className="absolute -bottom-0.5 -end-0.5 rounded-full bg-white p-0.5 shadow-xs">
                  <VerifiedBadge size={13} />
                </span>
              )}
            </button>
          ) : null}
        </div>
      </div>

      <nav className="border-t border-[#edf1ee] bg-[#FFFFFF]" aria-label={lang === "ar" ? "التنقل الرئيسي" : lang === "fr" ? "Navigation principale" : "Main navigation"}>
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3 py-2 no-scrollbar sm:px-6 lg:px-8">
          {links.map((l, index) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                index === links.length - 1
                  ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ef7b22] px-4 py-2 text-[11px] font-black text-white shadow-[0_8px_18px_-12px_rgba(239,123,34,.9)] transition hover:bg-[#d96a18] sm:text-xs"
                  : "inline-flex shrink-0 items-center rounded-full border border-transparent px-3 py-2 text-[11px] font-bold text-[#5f6d66] transition hover:border-[#e2ebe5] hover:bg-[#f3f7f4] hover:text-[#14432f] sm:px-4 sm:text-xs"
              }
            >
              {index === links.length - 1 && <Plus className="h-3.5 w-3.5" />}
              {l.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[70]">
          <button type="button" className="absolute inset-0 bg-zinc-950/45" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 end-0 flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl animate-fade-in">
            <div className="flex min-h-16 items-center justify-between border-b border-stone-200 p-4">
              <Link href="/" aria-label="LocalBrico home" onClick={() => setOpen(false)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png?v=2" alt={siteConfig.siteName || "LocalBrico"} className="h-[65px] w-auto max-w-[65vw] object-contain" />
              </Link>
              <button onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100" aria-label="Close menu">
                  <X className="h-5 w-5" />
              </button>
            </div>
            {user ? (
              <nav className="grid gap-1 border-b border-stone-100 p-3">
                <p className="flex items-center gap-1.5 truncate px-3 pb-1 text-sm font-extrabold text-zinc-900">{user.name}{user.identityStatus==="verified"&&<VerifiedBadge size={14}/>}</p>
                <MobileMenuLink href="/dashboard/profile" icon={<User className="h-5 w-5" />} onClick={() => setOpen(false)}>{t.nav.profile}</MobileMenuLink>
                <MobileMenuLink href="/dashboard/equipment" icon={<Package className="h-5 w-5" />} onClick={() => setOpen(false)}>{t.nav.myEquipment}</MobileMenuLink>
                <MobileMenuLink href="/dashboard/bookings" icon={<CalendarCheck className="h-5 w-5" />} onClick={() => setOpen(false)}>{t.nav.myBookings}</MobileMenuLink>
                <MobileMenuLink href="/dashboard/messages" icon={<MessageCircle className="h-5 w-5" />} onClick={() => setOpen(false)}>{t.nav.messages}</MobileMenuLink>
                <MobileMenuLink href="/dashboard/profile" icon={<Settings className="h-5 w-5" />} onClick={() => setOpen(false)}>{t.nav.settings}</MobileMenuLink>
                <button onClick={logout} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-start text-sm font-bold text-rose-600 hover:bg-rose-50">
                  <LogOut className="h-5 w-5" /> {t.nav.logout}
                </button>
              </nav>
            ) : (
              <div className="grid grid-cols-2 gap-2 border-b border-stone-100 p-4">
                <Link href="/auth/register" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center rounded-xl bg-[#18583c] px-3 text-center text-sm font-extrabold text-white">
                  {t.nav.register}
                </Link>
                <Link href="/auth/login" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center rounded-xl border border-stone-300 px-3 text-center text-sm font-bold text-zinc-800">
                  {t.nav.login}
                </Link>
              </div>
            )}
            <nav className="flex flex-col gap-1 px-3">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-xl px-4 py-3 text-base font-bold text-zinc-700 hover:bg-stone-100"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 border-t border-stone-100 pt-4">
                <p className="px-4 pb-2 text-xs font-bold uppercase text-stone-400">{t.nav.language ?? "Language"}</p>
                <LanguageOptions vertical onSelect={() => setOpen(false)} />
              </div>
              {user && (
                <Link
                  href="/dashboard/equipment/new"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-xl bg-orange-50 px-4 py-3 text-sm font-extrabold text-orange-700"
                >
                  + {t.nav.addEquipment}
                </Link>
              )}
            </nav>
            <div className="mt-auto grid gap-2 border-t border-stone-200 p-4">
              {user ? (
                <>
                  {user.verificationStatus !== "verified" && (
                    <Link
                      href="/verify-identity"
                      onClick={() => setOpen(false)}
                      className="rounded-xl bg-[#14432f] py-2.5 text-center text-sm font-bold text-white"
                    >
                      {t.nav.verifyIdentity}
                    </Link>
                  )}
                  <Link href="/dashboard/favorites" onClick={() => setOpen(false)} className="min-h-11 rounded-xl border border-stone-300 py-2.5 text-center text-sm font-bold text-zinc-800">
                    {t.nav.favorites}
                  </Link>
                  <Link href="/dashboard" onClick={() => setOpen(false)} className="min-h-11 rounded-xl border border-stone-300 py-2.5 text-center text-sm font-bold text-zinc-800">
                    {t.common.dashboard}
                  </Link>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </header>
    </>
  );
}

function MobileMenuLink({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-zinc-700 hover:bg-stone-100">
      {icon}
      {children}
    </Link>
  );
}

function MenuLink({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-zinc-700 transition hover:bg-stone-50"
    >
      {icon}
      {children}
    </Link>
  );
}
