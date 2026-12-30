"use client";

import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { Avatar, SmartImage } from "./Media";
import { VerifiedBadge } from "./VerifiedBadge";
import { FavoriteButton } from "./FavoriteButton";
import { useLang } from "./LanguageProvider";
import { cityLabel } from "@/lib/i18n";

export type CardListing = {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  city: string;
  priceDay: number;
  priceWeek: number;
  priceMonth: number;
  images: string[];
  featured: boolean;
  status?: string;
  views?: number;
  createdAt?: Date | string;
  ratingAvg: number;
  reviewCount: number;
  owner: {
    id: string;
    name: string;
    avatarUrl?: string | null;
    plan?: string;
    subscriptionStatus?: string;
    subscriptionEndAt?: Date | string | null;
    verificationStatus?: string;
    identityStatus?: string;
  };
};

export function EquipmentCard({ item, favorite = false }: { item: CardListing; favorite?: boolean }) {
  const { lang } = useLang();
  return (
    <article className="equipment-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="relative">
        <Link href={`/equipment/${item.id}`} aria-label={item.title} className="block aspect-[1.7] overflow-hidden bg-stone-100">
          <SmartImage src={item.images[0]} alt={item.title} gradient="from-stone-200 to-stone-300" className="h-full w-full" imgClassName="transition duration-500 group-hover:scale-[1.03]" />
        </Link>
        <div className="absolute start-1 top-1 sm:start-2 sm:top-2">
          <FavoriteButton equipmentId={item.id} initial={favorite} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-2 pb-2 pt-2 sm:gap-3 sm:px-4 sm:pb-4 sm:pt-3">
        <Link href={`/equipment/${item.id}`} className="min-w-0">
          <h3 className="line-clamp-2 text-xs font-extrabold leading-snug text-[#1a1a1a] sm:text-base">{item.title}</h3>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5">
          <span className="flex min-w-0 items-center gap-0.5 text-[9px] text-stone-600 sm:text-xs"><MapPin className="h-3 w-3 shrink-0 text-stone-400"/><span className="truncate">{cityLabel(item.city, lang)}</span></span>
          <span className="text-xs font-black text-[#1a1a1a] sm:text-lg">{item.priceDay.toLocaleString(lang === "fr" ? "fr-MA" : lang === "ar" ? "ar-MA" : "en-US")} <span className="text-[10px] font-semibold sm:text-xs">{lang === "ar" ? "MAD / نهار" : lang === "fr" ? "MAD / jour" : "MAD / day"}</span></span>
        </div>
        <div className="flex min-w-0 items-center gap-1">
          <Avatar name={item.owner.name} src={item.owner.avatarUrl} size={28}/>
          <span className="min-w-0 truncate text-[10px] font-bold text-zinc-800 sm:text-xs">{item.owner.name}</span>
          {item.owner.identityStatus === "verified" && <VerifiedBadge size={12}/>}
          {item.reviewCount > 0 && <span className="ms-auto inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-zinc-800"><Star className="h-3 w-3 fill-amber-400 text-amber-400"/>{item.ratingAvg.toFixed(1)}</span>}
        </div>
        <Link href={`/equipment/${item.id}`} className="action-primary mt-auto flex min-h-9 items-center justify-center rounded-xl px-1 text-xs font-bold text-white sm:min-h-11 sm:text-sm">
          {lang === "ar" ? "احجز دابا" : lang === "fr" ? "Réserver" : "Book now"}
        </Link>
      </div>
    </article>
  );
}
