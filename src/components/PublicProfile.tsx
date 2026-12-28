"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Check, Clock3, MapPin, MessageCircle, Pencil, Settings, ShieldCheck, Share2, Star } from "lucide-react";
import { Avatar } from "./Media";
import { FollowButton, FollowerCount } from "./FollowButton";
import { useLang } from "./LanguageProvider";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel, cityLabel } from "@/lib/i18n";

type Listing = { id: string; title: string; city: string; category: string; image: string | null; price: number };
type Review = { id: string; rating: number; comment: string; date: string; name: string; avatar: string | null };
type Props = {
  person: { id: string; name: string; avatar: string | null; city: string | null; bio: string | null; joined: string; verified: boolean; pro: boolean };
  visitorId: string | null; following: boolean; followers: number; followingCount: number; completed: number; average: number | null;
  listings: Listing[]; days: Array<{ date: string; full: boolean; busyIds: string[] }>; reviews: Review[];
};

const copy = {
  fr: { verified: "Identité vérifiée", pro: "Pro Owner", available: "Disponible maintenant", joined: "Membre depuis", follow: "Suivre", message: "Message", edit: "Modifier le profil", shareProfile: "Partager mon profil", trust: "Confiance", rating: "Note", completed: "Locations terminées", followers: "Abonnés", following: "Abonnements", equipment: "Matériel à louer", reserve: "Réserver", today: "Disponible aujourd’hui", calendar: "Disponibilités cette semaine", free: "Dispo", full: "Complet", about: "À propos", reviews: "Avis récents", checked: "Location vérifiée", all: "Tout voir", empty: "Aucun matériel disponible pour le moment.", copied: "Lien copié", profile: "Profil vérifié par LocalBrico" },
  ar: { verified: "هوية موثقة", pro: "مالك محترف", available: "متاح الآن", joined: "عضو منذ", follow: "متابعة", message: "رسالة", edit: "بدّل البروفايل", shareProfile: "شارك بروفايلي", trust: "الثقة", rating: "التقييم", completed: "كراءات مكتملة", followers: "المتابعون", following: "يتابع", equipment: "المعدات للكراء", reserve: "احجز", today: "متاح اليوم", calendar: "التوفر هذا الأسبوع", free: "متاح", full: "مكتمل", about: "نبذة", reviews: "آخر التقييمات", checked: "كراء موثق", all: "شوف الكل", empty: "ما كايناش معدات متاحة دابا.", copied: "تنسخ الرابط", profile: "بروفايل موثق من LocalBrico" },
  en: { verified: "Verified ID", pro: "Pro Owner", available: "Available now", joined: "Member since", follow: "Follow", message: "Message", edit: "Edit profile", shareProfile: "Share my profile", trust: "Trust", rating: "Rating", completed: "Completed rentals", followers: "Followers", following: "Following", equipment: "Equipment for rent", reserve: "Reserve", today: "Available today", calendar: "Availability this week", free: "Available", full: "Full", about: "About", reviews: "Recent reviews", checked: "Verified rental", all: "View all", empty: "No equipment available yet.", copied: "Link copied", profile: "Profile verified by LocalBrico" },
};

export function PublicProfile({ person, visitorId, following, followers, followingCount, completed, average, listings, days, reviews }: Props) {
  const { lang } = useLang();
  const t = copy[lang];
  const locale = lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US";
  const [category, setCategory] = useState("");
  const [copied, setCopied] = useState(false);
  const categories = [...new Set(listings.map(l => l.category))];
  const filtered = category ? listings.filter(l => l.category === category) : listings;
  const joined = new Date(person.joined).getUTCFullYear();
  const card = "rounded-2xl border border-[#dce7df] bg-white shadow-sm";
  return <div dir={lang === "ar" ? "rtl" : "ltr"} className="bg-[#fafbf9] pb-10 text-[#182c20]">
    <div className="h-32 overflow-hidden rounded-b-2xl sm:h-44 lg:h-52">
      <img src="/profile-workshop-cover.webp" alt="" className="h-full w-full object-cover object-center"/>
    </div>
    <div className="mx-auto max-w-[1700px] px-4 sm:px-7 xl:px-12">
      <section className="relative mb-5 flex flex-wrap items-end gap-x-5 gap-y-3 lg:flex-nowrap">
        <div className="relative -mt-12 rounded-full border-[5px] border-white bg-white shadow-md sm:-mt-16">
          <Avatar name={person.name} src={person.avatar} size={112} className="sm:!h-36 sm:!w-36"/>
        </div>
        <div className="min-w-0 flex-1 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black text-[#14432f] sm:text-3xl">{person.name}</h1>
            {person.verified && <span className="inline-flex items-center gap-1 rounded-full bg-[#e1f2e5] px-2.5 py-1 text-xs font-bold text-[#146c3c]"><ShieldCheck size={14}/>{t.verified}</span>}
            {person.pro && <span className="rounded-full bg-[#ff6800] px-2.5 py-1 text-xs font-bold text-white">{t.pro}</span>}
          </div>
          {days[0] && !days[0].full && listings.length > 0 && <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#e1f2e5] px-2.5 py-1 text-xs font-bold text-[#146c3c]"><span className="h-2 w-2 rounded-full bg-[#219653]"/>{t.available}</span>}
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-stone-600"><MapPin size={15} className="text-[#26834e]"/>{person.city && cityLabel(person.city, lang)}{person.city && " · "}{t.joined} {joined}</p>
        </div>
        <div className="w-full sm:w-auto sm:pb-1">
          <div className="mb-2 flex justify-end gap-2">
            <button type="button" aria-label="Share" onClick={async () => {
              try { if (navigator.share) await navigator.share({ title: person.name, url: location.href });
                else { await navigator.clipboard.writeText(location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } } catch { }
            }} className="grid h-11 w-11 place-items-center rounded-xl border border-[#dce7df] bg-white text-[#134a33]"><Share2 size={18}/></button>
            {visitorId === person.id && <Link href="/dashboard/profile#settings" aria-label="Settings" className="grid h-11 w-11 place-items-center rounded-xl border border-[#dce7df] bg-white text-[#134a33]"><Settings size={20}/></Link>}
          </div>
          {visitorId === person.id ? (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/dashboard/profile" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c6e640] px-3 text-sm font-bold text-[#134a33]"><Pencil size={18}/>{t.edit}</Link>
              <button type="button" onClick={async () => {
                try { if (navigator.share) await navigator.share({ title: person.name, url: location.href });
                  else { await navigator.clipboard.writeText(location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } } catch { }
              }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#134a33] px-3 text-sm font-bold text-white"><Share2 size={18}/>{t.shareProfile}</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div className="[&>div>button]:w-full [&>div>button]:px-3"><FollowButton userId={person.id} initialFollowing={following} initialFollowerCount={followers} profileStyle/></div>
              <Link href={`/dashboard/messages?with=${person.id}&from=${encodeURIComponent("/users/" + person.id)}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#134a33] px-3 text-sm font-bold text-white"><MessageCircle size={18}/>{t.message}</Link>
            </div>
          )}
          {copied && <span role="status" className="mt-1 block text-end text-xs">{t.copied}</span>}
        </div>
      </section>
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,2.15fr)_minmax(280px,1fr)] lg:items-start">
        <div className="contents lg:block lg:space-y-5">
          <section className="order-1 grid grid-cols-2 gap-y-4 rounded-2xl border border-[#d8e9dd] bg-[#e8f3eb] p-4 sm:grid-cols-4">
            {average !== null && <div className="text-center"><p className="flex items-center justify-center gap-1 text-2xl font-black text-[#14432f]"><Star size={18} className="fill-orange-400 text-orange-400"/>{average.toFixed(1)}</p><p className="text-xs text-stone-600">{t.rating}</p></div>}
            <div className="text-center"><p className="flex items-center justify-center gap-1 text-2xl font-black text-[#14432f]"><ShieldCheck size={19}/>{completed}</p><p className="text-xs text-stone-600">{t.completed}</p></div>
            <Link href={`/users/${person.id}/network?type=followers`} className="text-center"><p className="text-2xl font-black text-[#14432f]"><FollowerCount userId={person.id} initialCount={followers}/></p><p className="text-xs text-stone-600">{t.followers}</p></Link>
            <Link href={`/users/${person.id}/network?type=following`} className="text-center"><p className="text-2xl font-black text-[#14432f]">{followingCount}</p><p className="text-xs text-stone-600">{t.following}</p></Link>
          </section>
          {categories.length > 0 && <div className="order-2 flex flex-wrap gap-2">{categories.map(c => {
            const cat = CATEGORIES.find(x => x.slug === c);
            return <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(category === c ? "" : c)}
              className={`rounded-full border px-4 py-2 text-sm font-bold ${category === c ? "border-[#14432f] bg-[#14432f] text-white" : "border-[#bcd7c5] bg-[#e8f3eb] text-[#14432f]"}`}>{cat ? categoryLabel(cat, lang) : c}</button>;
          })}</div>}
          <section className="order-3">
            <h2 className="mb-3 text-xl font-black text-[#14432f]">{t.equipment}</h2>
            {filtered.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(l => <article key={l.id} className={card + " overflow-hidden p-3"}>
              <Link href={"/equipment/" + l.id} className="flex gap-3">
                {l.image && <img src={l.image} alt={l.title} className="h-24 w-24 shrink-0 rounded-xl object-cover"/>}
                <div className="min-w-0"><h3 className="font-bold">{l.title}</h3><p className="mt-1 flex items-center gap-1 text-xs text-stone-600"><MapPin size={13}/>{cityLabel(l.city, lang)}</p>
                  {days[0] && !days[0].busyIds.includes(l.id) && <p className="mt-2 inline-block rounded-full bg-[#e1f2e5] px-2 py-1 text-xs font-semibold text-[#26834e]">{t.today}</p>}
                  <p className="mt-2 text-lg font-black text-[#14432f]">{l.price} <span className="text-xs font-medium">MAD / {lang === "fr" ? "jour" : lang === "ar" ? "نهار" : "day"}</span></p>
                </div>
              </Link>
              <Link href={"/equipment/" + l.id} className="mt-3 flex min-h-9 items-center justify-center rounded-lg border border-[#14432f] text-sm font-bold text-[#14432f] hover:bg-[#e8f3eb]">{t.reserve}</Link>
            </article>)}</div> : <p className={card + " p-5 text-sm text-stone-500"}>{t.empty}</p>}
          </section>
          {reviews.length > 0 && <section className="order-5"><h2 className="mb-3 text-xl font-black text-[#14432f]">{t.reviews}</h2><div className="space-y-3">
            {reviews.map(r => <article key={r.id} className={card + " flex gap-3 p-4"}>
              <Avatar name={r.name} src={r.avatar} size={42}/>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><strong>{r.name}</strong><span className="inline-flex text-orange-400">{Array.from({ length: r.rating }, (_, i) => <Star key={i} size={14} fill="currentColor"/>)}</span></div>
                <p className="mt-1 text-sm text-stone-700">{r.comment}</p><p className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#26834e]"><ShieldCheck size={14}/>{t.checked}</p>
              </div>
            </article>)}
          </div></section>}
        </div>
        <aside className="order-4 space-y-4">
          {listings.length > 0 && <section className={card + " p-4"}>
            <h2 className="mb-3 flex items-center gap-2 font-black text-[#14432f]"><CalendarDays size={19}/>{t.calendar}</h2>
            <div className="grid grid-cols-7 gap-1">{days.map(d => <div key={d.date} className={`rounded-lg px-0.5 py-2 text-center text-xs ${d.full ? "bg-orange-50 text-stone-600" : "bg-[#e1f2e5] text-[#14432f]"}`}>
              <p>{new Date(d.date + "T12:00:00Z").toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" })}</p>
              <p className="my-1 text-lg font-black">{d.date.slice(-2)}</p><p>{d.full ? t.full : <Check size={14} className="mx-auto"/>}</p>
            </div>)}</div>
          </section>}
          {person.bio && <section className={card + " p-5"}><h2 className="font-black text-[#14432f]">{t.about}</h2><p className="mt-2 text-sm leading-6 text-stone-700">{person.bio}</p>
            {person.city && <p className="mt-3 flex items-center gap-2 text-sm text-[#14432f]"><MapPin size={16}/>{cityLabel(person.city, lang)}</p>}
            <p className="mt-2 flex items-center gap-2 text-sm text-[#14432f]"><CalendarDays size={16}/>{t.joined} {joined}</p>
          </section>}
        </aside>
      </div>
      {person.verified && <p className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-[#14432f]"><ShieldCheck size={18}/>{t.profile}</p>}
    </div>
  </div>;
}
