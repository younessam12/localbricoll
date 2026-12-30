"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Menu, MessageCircle, Plus, Search } from "lucide-react";
import { Logo } from "./Logo";
import { Avatar } from "./Media";
import { useLang } from "./LanguageProvider";

export function PublicProfileNavbar({ user, unread, notificationUnread }: {
  user: { id: string; name: string; avatarUrl: string | null } | null; unread: number; notificationUnread: number;
}) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const words = {
    fr: ["Accueil", "Explorer", "Catégories", "Comment ça marche", "Publier une annonce", "Rechercher un outil"],
    ar: ["الرئيسية", "اكتشف", "الفئات", "كيفاش كيخدم", "زيد إعلانك", "قلب على معدة"],
    en: ["Home", "Explore", "Categories", "How it works", "Post a listing", "Search equipment"],
  }[lang];
  const links = [["/", words[0]], ["/equipment", words[1]], ["/#categories", words[2]], ["/#how", words[3]], ["/pricing", lang === "fr" ? "Abonnements" : lang === "ar" ? "الاشتراكات" : "Subscriptions"]];
  return <header className="sticky top-0 z-40 border-b border-[#dce7df] bg-white" dir="ltr">
    <div className="mx-auto flex min-h-[68px] max-w-[1800px] items-center gap-4 px-4 lg:px-8">
      <Link href="/"><Logo/></Link>
      <nav className="hidden items-center gap-5 xl:flex">{links.map(([href, label]) => <Link key={href} href={href} className="whitespace-nowrap text-sm font-semibold text-zinc-800 hover:text-[#14432f]">{label}</Link>)}</nav>
      <form action="/equipment" className="hidden min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#dce7df] px-3 py-2 lg:flex">
        <Search size={18} className="text-[#14432f]"/><input name="q" placeholder={words[5]} className="min-w-0 flex-1 text-sm outline-none"/>
        <button aria-label={words[5]} className="rounded-lg bg-[#c6e640] p-2 text-[#14432f]"><Search size={17}/></button>
      </form>
      <div className="ms-auto flex items-center gap-2 sm:gap-4">
        <Link href={user ? "/dashboard/equipment/new" : "/auth/register"} className="hidden items-center gap-2 whitespace-nowrap rounded-xl bg-[#c6e640] px-4 py-3 text-sm font-bold text-[#14432f] lg:flex"><Plus size={18}/>{words[4]}</Link>
        <Link href="/dashboard/messages" aria-label="Messages" className="relative grid h-9 w-9 place-items-center text-[#14432f]"><MessageCircle size={21}/>{unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#c6e640]"/>}</Link>
        <Link href="/notifications" aria-label="Notifications" className="relative grid h-9 w-9 place-items-center text-[#14432f]"><Bell size={21}/>{notificationUnread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#c6e640]"/>}</Link>
        {user && <Link href="/dashboard/profile" className="hidden sm:block"><Avatar name={user.name} src={user.avatarUrl} size={38}/></Link>}
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-9 w-9 place-items-center text-[#14432f] xl:hidden"><Menu size={22}/></button>
      </div>
    </div>
    {open && <nav className="border-t border-[#dce7df] bg-white p-4 xl:hidden">{links.map(([href,label]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="block py-2 text-sm font-bold text-[#14432f]">{label}</Link>)}<Link href="/dashboard/equipment/new" className="mt-2 block rounded-xl bg-[#c6e640] p-3 text-sm font-bold text-[#14432f]">{words[4]}</Link></nav>}
  </header>;
}
