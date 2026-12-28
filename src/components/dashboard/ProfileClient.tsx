"use client";

import Link from "next/link";
import { useState } from "react";
import { Pencil, Settings, Share2, Star } from "lucide-react";
import { Avatar } from "@/components/Media";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { useLang } from "@/components/LanguageProvider";

type Listing = { id: string; title: string; city: string; image: string | null; price: number };

export function ProfileClient({
  user,
  listings,
  followers,
  following,
  reviews,
  favorites,
}: {
  user: { id: string; name: string; avatarUrl: string | null; ratingAvg: number; identityStatus: string };
  listings: Listing[];
  followers: number;
  following: number;
  reviews: Array<{ id: string; name: string; rating: number; comment: string }>;
  favorites: Listing[];
}) {
  const { lang } = useLang();
  const [tab, setTab] = useState<"listings" | "reviews" | "favorites">("listings");
  const [copied, setCopied] = useState(false);
  const copy = lang === "fr"
    ? { listings: "Mes annonces", reviews: "Avis", favorites: "Favoris", followers: "Abonnés", following: "Abonnements", edit: "Modifier le profil", share: "Partager", empty: "Aucune annonce pour le moment.", rating: "Évaluation", noReviews: "Aucun avis pour le moment.", noFavorites: "Aucun favori pour le moment.", settings: "Paramètres" }
    : lang === "en"
      ? { listings: "My listings", reviews: "Reviews", favorites: "Favorites", followers: "Followers", following: "Following", edit: "Edit profile", share: "Share", empty: "No listings yet.", rating: "Rating", noReviews: "No reviews yet.", noFavorites: "No favorites yet.", settings: "Settings" }
      : { listings: "إعلاناتي", reviews: "التقييمات", favorites: "المفضلة", followers: "المتابعون", following: "يتابع", edit: "تعديل الملف", share: "شارك", empty: "لا توجد إعلانات بعد.", rating: "التقييم", noReviews: "لا توجد تقييمات بعد.", noFavorites: "لا توجد عناصر مفضلة بعد.", settings: "الإعدادات" };

  async function shareProfile() {
    const url = `${window.location.origin}/users/${user.id}`;
    try {
      if (navigator.share) await navigator.share({ title: user.name, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    } catch {}
  }

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <section className="overflow-hidden rounded-b-2xl bg-white sm:rounded-2xl sm:border sm:border-[#dce7df]">
        <div className="h-32 overflow-hidden sm:h-44">
          <img src="/profile-workshop-cover.webp" alt="" className="h-full w-full object-cover object-center" />
        </div>
        <div className="px-4 pb-4">
          <div className="-mt-12 flex items-end gap-3 sm:-mt-14">
            <div className="shrink-0 rounded-full border-4 border-white bg-white">
              <Avatar name={user.name} src={user.avatarUrl} size={104} className="sm:!h-28 sm:!w-28" />
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-xl font-black text-[#134a33] sm:text-2xl">{user.name}</h1>
                {user.identityStatus === "verified" && <VerifiedBadge size={20} />}
              </div>
              {reviews.length > 0 && <p className="mt-1 flex items-center gap-1 text-sm font-bold text-[#134a33]">
                <Star size={16} className="fill-[#ffb000] text-[#ffb000]" />
                {user.ratingAvg.toFixed(1)} <span className="font-medium text-stone-500">{copy.rating}</span>
              </p>}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 divide-x divide-[#dce7df] rounded-xl border border-[#dce7df] py-3 text-center rtl:divide-x-reverse">
            <div><p className="text-lg font-black text-[#134a33]">{listings.length}</p><p className="mt-1 text-xs text-stone-500">{copy.listings}</p></div>
            <div><p className="text-lg font-black text-[#134a33]">{followers}</p><p className="mt-1 text-xs text-stone-500">{copy.followers}</p></div>
            <div><p className="text-lg font-black text-[#134a33]">{following}</p><p className="mt-1 text-xs text-stone-500">{copy.following}</p></div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/dashboard/profile/edit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#a6bd24] px-3 text-sm font-extrabold text-white">
              <Pencil size={18} />{copy.edit}
            </Link>
            <button type="button" onClick={() => void shareProfile()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#134a33] px-3 text-sm font-extrabold text-white">
              <Share2 size={18} />{copy.share}
            </button>
          </div>
          {copied && <p role="status" className="mt-2 text-center text-xs font-bold text-[#134a33]">{lang === "fr" ? "Lien copié" : lang === "en" ? "Link copied" : "تم نسخ الرابط"}</p>}
          <div className="mt-3 flex justify-end">
            <Link href="/dashboard/settings" aria-label={copy.settings} className="grid h-11 w-11 place-items-center rounded-xl border border-[#dce7df] text-[#134a33]">
              <Settings size={20} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-5">
        <div className="grid grid-cols-3 border-b border-[#dce7df]">
          {([
            ["listings", copy.listings],
            ["reviews", copy.reviews],
            ["favorites", copy.favorites],
          ] as const).map(([value, label]) => (
            <button key={value} type="button" onClick={() => setTab(value)} className={`min-h-12 text-sm font-extrabold ${tab === value ? "border-b-2 border-[#134a33] text-[#134a33]" : "text-stone-500"}`}>{label}</button>
          ))}
        </div>
        {tab === "listings" && (
          listings.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{listings.map((listing) => (
            <Link key={listing.id} href={`/equipment/${listing.id}`} className="flex gap-3 rounded-2xl border border-[#dce7df] bg-white p-3">
              {listing.image && <img src={listing.image} alt="" className="h-24 w-24 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1"><h2 className="font-extrabold text-[#134a33]">{listing.title}</h2><p className="mt-1 text-xs text-stone-500">{listing.city}</p><p className="mt-3 text-lg font-black text-[#134a33]">{listing.price} MAD</p></div>
            </Link>
          ))}</div> : <div className="mt-5 text-center text-sm text-stone-500">{copy.empty}</div>
        )}
        {tab === "reviews" && (reviews.length ? <div className="mt-4 space-y-3">{reviews.map((review) => (
          <article key={review.id} className="rounded-2xl border border-[#dce7df] bg-white p-4">
            <div className="flex flex-wrap items-center gap-2"><strong className="text-[#134a33]">{review.name}</strong>
              <span className="flex text-[#ffb000]">{Array.from({ length: Math.max(0, Math.min(5, review.rating)) }, (_, i) => <Star key={i} size={15} fill="currentColor"/>)}</span></div>
            <p className="mt-2 text-sm text-stone-700">{review.comment}</p>
          </article>
        ))}</div> : <p className="mt-5 text-center text-sm text-stone-500">{copy.noReviews}</p>)}
        {tab === "favorites" && (favorites.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{favorites.map((listing) => (
          <Link key={listing.id} href={`/equipment/${listing.id}`} className="flex gap-3 rounded-2xl border border-[#dce7df] bg-white p-3">
            {listing.image && <img src={listing.image} alt="" className="h-24 w-24 rounded-xl object-cover"/>}
            <div className="min-w-0"><h2 className="font-extrabold text-[#134a33]">{listing.title}</h2><p className="mt-1 text-xs text-stone-500">{listing.city}</p><p className="mt-3 font-bold text-[#134a33]">{listing.price} MAD</p></div>
          </Link>
        ))}</div> : <p className="mt-5 text-center text-sm text-stone-500">{copy.noFavorites}</p>)}
      </section>
    </div>
  );
}
