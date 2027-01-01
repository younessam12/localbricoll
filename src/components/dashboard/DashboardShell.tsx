"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BadgeCheck,
  BarChart3,
  Bell,
  ClipboardList,
  Crown,
  FolderKanban,
  Gavel,
  Heart,
  LayoutDashboard,
  Menu,
  MessagesSquare,
  MessageCircle,
  PackagePlus,
  ReceiptText,
  ShieldCheck,
  Store,
  UserCheck,
  UserCog,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { LangToggle, useLang } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";

type ShellUser = {
  id: string;
  name: string;
  avatarUrl?: string | null;
  role: string;
  plan: string;
  subscriptionStatus?: string;
  subscriptionEndAt?: string | null;
  isAdmin: boolean;
  verificationStatus: string;
  identityStatus: string;
  identityRejectionReason: string | null;
  identityReviewedAt: string | null;
  identityNoticeSeenAt: string | null;
};
type AccountNotice = { id: string; title: string; message: string };

export function DashboardShell({
  user,
  unread,
  notificationUnread = 0,
  pendingVerifications = 0,
  moderationNotifications = [],
  children,
}: {
  user: ShellUser;
  unread: number;
  notificationUnread?: number;
  pendingVerifications?: number;
  moderationNotifications?: AccountNotice[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { lang, t } = useLang();
  const isFr = lang === "fr";
  const [open, setOpen] = useState(false);
  const [identityNoticeVisible, setIdentityNoticeVisible] = useState(Boolean(user.identityReviewedAt && !user.identityNoticeSeenAt && (user.identityStatus === "verified" || user.identityStatus === "rejected")));
  const [notices, setNotices] = useState(moderationNotifications);
  async function dismissIdentityNotice() {
    setIdentityNoticeVisible(false);
    await fetch("/api/verify-identity/notice-seen", { method: "POST" });
  }
  async function dismissNotice(id: string) { setNotices((all) => all.filter((notice) => notice.id !== id)); await fetch(`/api/account-notifications/${id}/read`, { method: "POST" }); }
  const isOwner = user.role === "owner" || user.role === "both";
  const isRenter = user.role === "renter" || user.role === "both";
  const effectivePro = user.plan === "pro" &&
    user.subscriptionStatus === "active" &&
    !!user.subscriptionEndAt &&
    new Date(user.subscriptionEndAt).getTime() > new Date().getTime();

  const groups: Array<{
    label: string;
    items: Array<{ href: string; label: string; icon: React.ElementType; badge?: number; dot?: string }>;
  }> = [
    {
      label: isFr ? "Menu principal" : "القائمة الرئيسية",
      items: [
        { href: "/dashboard", label: isFr ? "Vue d'ensemble" : "نظرة عامة", icon: LayoutDashboard },
        {
          href: "/dashboard/bookings",
          label: isFr ? (isOwner ? "Réservations & demandes" : "Mes réservations") : isOwner ? "الحجوزات والطلبات" : "حجوزاتي",
          icon: ClipboardList,
        },
        { href: "/dashboard/messages", label: t.nav.messages, icon: MessagesSquare, badge: unread },
        {
          href: "/verify-identity",
          label: t.nav.verifyIdentity,
          icon: user.verificationStatus === "verified" ? BadgeCheck : ShieldCheck,
          dot:
            user.verificationStatus === "verified"
              ? "bg-emerald-500"
              : user.verificationStatus === "pending"
                ? "bg-amber-500"
                : "bg-orange-600",
        },
      ],
    },
    {
      label: isFr ? "Espace Propriétaire" : "قسم المالك",
      items: [
        { href: "/dashboard/equipment", label: isFr ? "Mes équipements" : "معداتي", icon: Store },
        { href: "/dashboard/equipment/new", label: isFr ? "Ajouter un équipement" : "قائمة المعدات", icon: PackagePlus },
        { href: "/dashboard/payments", label: isFr ? "Revenus & paiements" : "الأرباح والمدفوعات", icon: Wallet },
      ],
    },
    {
      label: isFr ? "Espace Locataire" : "قسم المستأجر",
      items: [
        { href: "/dashboard/favorites", label: t.nav.favorites, icon: Heart },
        { href: "/dashboard/invoices", label: isFr ? "Factures" : "الفواتير", icon: ReceiptText },
      ],
    },
  ];

  const adminItems = [
    { href: "/dashboard/admin", label: isFr ? "Utilisateurs" : "المستخدمون", icon: UserCog },
    { href: "/admin/verifications", label: "طلبات تأكيد الهوية", icon: ShieldCheck, badge: pendingVerifications },
    {
      href: "/dashboard/admin/verifications",
      label: isFr ? "Vérifications ID" : "التحقق من الهوية",
      icon: UserCheck,
      badge: pendingVerifications,
    },
    { href: "/dashboard/admin/equipment", label: isFr ? "Modération annonces" : "مراجعة الإعلانات", icon: FolderKanban },
    { href: "/admin/subscriptions", label: isFr ? "Demandes d'abonnement" : "طلبات الاشتراكات", icon: Crown },
    { href: "/dashboard/admin/disputes", label: isFr ? "Litiges" : "النزاعات", icon: Gavel },
    { href: "/dashboard/admin/reports", label: isFr ? "Rapports financiers" : "التقارير المالية", icon: BarChart3 },
  ];

  const SidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/"><Logo /></Link>
        <button className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 lg:hidden" onClick={() => setOpen(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        {groups.map((g, gi) => {
          const visible = gi === 1 ? isOwner : gi === 2 ? isRenter : true;
          if (!visible) return null;
          return (
            <div key={g.label}>
              <p className="px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-stone-400">{g.label}</p>
              <div className="space-y-1">
                {g.items.map((it) => {
                  const active = it.href === "/dashboard" ? pathname === it.href : pathname.startsWith(it.href);
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition",
                        active ? "dashboard-nav-active" : "text-zinc-600 hover:bg-stone-100"
                      )}
                    >
                      <it.icon className="h-4.5 w-4.5" width={18} height={18} />
                      <span className="flex-1">{it.label}</span>
                      {it.dot && !active && <span className={cn("h-2 w-2 rounded-full", it.dot)} />}
                      {!!it.badge && it.badge > 0 && (
                        <span
                          className={cn(
                            "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-black",
                            active ? "bg-white text-[#14432f]" : "bg-orange-600 text-white"
                          )}
                        >
                          {it.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="dashboard-plan-card m-3 rounded-2xl border border-stone-200 bg-white p-4 text-[#1a1a1a]">
        <div className="flex items-center gap-2 text-sm font-black">
          <Crown className="h-4 w-4 text-amber-400" />
          {isFr ? "Offre" : "خطة"} {effectivePro ? "Pro" : (isFr ? "Gratuite" : "المجانية")}
        </div>
        <p className="mt-1.5 text-xs leading-5 text-stone-600">
          {!effectivePro
            ? isFr
              ? "Passez à Pro pour des annonces illimitées et commission réduite."
              : "ارتقِ إلى Pro لإعلانات غير محدودة وعمولة مخفّضة."
            : isFr
              ? "Merci pour votre abonnement LocalBrico Pro."
              : "شكراً لاشتراكك الاحترافي في LocalBrico."}
        </p>
        {!effectivePro && (
          <Link
            href="/pricing"
            className="mt-3 block rounded-lg bg-orange-600 py-2 text-center text-xs font-black text-white transition hover:bg-orange-700"
          >
            {isFr ? "Voir les tarifs" : "ترقية الاشتراك"}
          </Link>
        )}
      </div>
      <Link href="/dashboard/profile" className="dashboard-sidebar-account">
        <Avatar name={user.name} src={user.avatarUrl} size={38} />
        <span>
          <strong>{user.name}</strong>
          <small>LocalBrico</small>
        </span>
      </Link>
    </div>
  );

  if (["/dashboard/profile", "/dashboard/profile/edit", "/dashboard/settings"].includes(pathname)) {
    return <div dir={t.dir} className="min-h-screen bg-white">
      {pathname === "/dashboard/profile" && <header className="flex h-16 items-center border-b border-[#dce7df] bg-white px-4 sm:px-8"><Link href="/"><Logo /></Link></header>}
      <div>{children}</div>
    </div>;
  }

  return (
    <div dir={t.dir} className="dashboard-shell min-h-screen bg-white">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "dashboard-sidebar fixed inset-y-0 z-40 hidden w-[284px] border-stone-200 bg-white lg:block",
          isFr ? "left-0 border-r" : "right-0 border-l"
        )}
      >
        {SidebarBody}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-zinc-950/50" onClick={() => setOpen(false)} />
          <aside className={cn("dashboard-sidebar absolute inset-y-0 w-[min(18rem,calc(100vw-1.25rem))] bg-white shadow-2xl animate-fade-in", isFr ? "left-0" : "right-0")}>
            {SidebarBody}
          </aside>
        </div>
      )}

      <div className={cn("dashboard-main-shell", isFr ? "lg:pl-[284px]" : "lg:pr-[284px]")}>
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-stone-200 bg-white px-3 sm:gap-3 sm:px-7">
          <button
            onClick={() => setOpen(true)}
            className="rounded-xl p-2 text-zinc-600 hover:bg-stone-100 lg:hidden"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-black text-zinc-900">
              <span>{isFr ? `Bonjour, ${user.name.split(" ")[0]}` : `مرحباً، ${user.name.split(" ")[0]}`}</span>
              {user.identityStatus === "verified" && <VerifiedBadge size={16} />}
            </p>
            <p className="hidden text-[11px] text-stone-400 sm:block">
              {new Intl.DateTimeFormat(isFr ? "fr-MA" : "ar-MA", { dateStyle: "full" }).format(new Date())}
            </p>
          </div>
          <div className="sm:hidden"><LangToggle compact /></div>
          <div className="hidden sm:block"><LangToggle /></div>
          <Link href={`/notifications?from=${encodeURIComponent(pathname || "/")}`} className="relative grid h-10 w-10 place-items-center rounded-xl text-stone-500 hover:bg-stone-100" aria-label="الإشعارات">
            <Bell className="h-5 w-5" />
            {notificationUnread > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-black text-white">
                {notificationUnread}
              </span>
            )}
          </Link>
          <Link href={`/dashboard/messages?from=${encodeURIComponent(pathname || "/")}`} className="relative grid h-10 w-10 place-items-center rounded-xl text-stone-500 hover:bg-stone-100" aria-label="الرسائل">
            <MessageCircle className="h-5 w-5" />
            {unread > 0 && <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">{unread}</span>}
          </Link>
          <Link href="/dashboard/profile">
            <Avatar name={user.name} src={user.avatarUrl} size={36} />
          </Link>
        </header>

        <main className={cn("dashboard-content", pathname === "/dashboard/messages" ? "h-[calc(100dvh-64px)] overflow-hidden p-0" : "p-4 sm:p-7")}>
          {notices.map((notice) => <section key={notice.id} className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#d9e5dc] bg-[#f1f7f2] p-4"><div><p className="text-sm font-black text-[#14432f]">{notice.title}</p><p className="mt-1 text-sm leading-6 text-stone-700">{notice.message}</p></div><button onClick={() => void dismissNotice(notice.id)} className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700">فهمت</button></section>)}
          {identityNoticeVisible && <section className={cn("mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4", user.identityStatus === "verified" ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50")}><div><p className="text-sm font-black text-zinc-900">{user.identityStatus === "verified" ? "تأكدات الهوية ديالك" : "خاصك تعاود تأكيد الهوية"}</p><p className="mt-1 text-sm leading-6 text-stone-700">{user.identityStatus === "verified" ? "طلب التأكيد تقبل. شكراً على تعاونك." : user.identityRejectionReason || "الطلب ما تقبلش بهاد المرة. راجع السبب وعاود صيفط التصاور."}</p>{user.identityStatus === "rejected" && <Link href="/verify-identity" className="mt-2 inline-block text-sm font-black text-[#14432f]">عاود التأكيد</Link>}</div><button onClick={() => void dismissIdentityNotice()} className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700">فهمت</button></section>}
          {children}
        </main>
      </div>
    </div>
  );
}
